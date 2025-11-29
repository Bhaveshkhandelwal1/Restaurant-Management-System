const { validationResult } = require('express-validator');
const { v4: uuid } = require('uuid');
const { poolPromise, sql } = require('../config/db');
const { executeQuery } = require('../utils/db');
const { emitOrderUpdate } = require('../services/orderEvents');

const serializeOrder = (order, items = []) => ({
  id: order.Id,
  orderCode: order.OrderCode,
  tableId: order.TableId,
  tableLabel: order.TableLabel,
  status: order.Status,
  paymentPreference: order.PaymentPreference,
  paymentStatus: order.PaymentStatus,
  totalCents: order.TotalCents,
  notes: order.Notes,
  createdAt: order.CreatedAt,
  updatedAt: order.UpdatedAt,
  items: items.map((item) => ({
    id: item.Id,
    menuItemId: item.MenuItemId,
    name: item.Name,
    quantity: item.Quantity,
    priceCents: item.PriceCents,
  })),
});

const fetchOrderWithItems = async (orderId) => {
  const orderResult = await executeQuery(
    `SELECT o.*, t.Label as TableLabel
     FROM Orders o
     INNER JOIN Tables t ON t.Id = o.TableId
     WHERE o.Id = @id`,
    { id: { value: orderId, type: sql.Int } }
  );

  if (!orderResult.recordset.length) {
    return null;
  }

  const itemsResult = await executeQuery(
    `SELECT oi.Id, oi.MenuItemId, oi.Quantity, oi.PriceCents, mi.Name
     FROM OrderItems oi
     INNER JOIN MenuItems mi ON mi.Id = oi.MenuItemId
     WHERE oi.OrderId = @id`,
    { id: { value: orderId, type: sql.Int } }
  );

  return serializeOrder(orderResult.recordset[0], itemsResult.recordset);
};

const createOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { tableCode, items, paymentPreference, notes } = req.body;

  try {
    let tableResult = await executeQuery(
      'SELECT TOP 1 Id, Label FROM Tables WHERE Code = @tableCode',
      { tableCode }
    );

    let table;
    // If table doesn't exist and TEST_MODE is enabled, create it automatically
    if (!tableResult.recordset.length) {
      if (process.env.TEST_MODE === 'true') {
        console.log(`[TEST MODE] Creating test table with code: ${tableCode}`);
        await executeQuery(
          'INSERT INTO Tables (Label, Location, Code) VALUES (@label, @location, @code)',
          {
            label: `Test Table ${tableCode}`,
            location: 'Test Location',
            code: tableCode,
          }
        );
        // Fetch the newly created table
        tableResult = await executeQuery(
          'SELECT TOP 1 Id, Label FROM Tables WHERE Code = @tableCode',
          { tableCode }
        );
        table = tableResult.recordset[0];
      } else {
        return res.status(404).json({ message: 'Invalid table QR code' });
      }
    } else {
      table = tableResult.recordset[0];
    }
    const pool = await poolPromise();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const orderCode = uuid().split('-')[0].toUpperCase();
      const request = new sql.Request(transaction);
      request.input('tableId', sql.Int, table.Id);
      request.input('orderCode', sql.NVarChar(32), orderCode);
      request.input('paymentPreference', sql.NVarChar(32), paymentPreference);
      request.input('notes', sql.NVarChar(sql.MAX), notes ?? null);

      const orderInsert = await request.query(
        `INSERT INTO Orders (TableId, Status, PaymentPreference, OrderCode, Notes)
         OUTPUT INSERTED.*
         VALUES (@tableId, 'PENDING', @paymentPreference, @orderCode, @notes)`
      );

      const order = orderInsert.recordset[0];
      let totalCents = 0;
      for (const cartItem of items) {
        const priceRequest = new sql.Request(transaction);
        const priceResult = await priceRequest
          .input('menuItemId', sql.Int, cartItem.menuItemId)
          .query('SELECT Id, PriceCents, Name FROM MenuItems WHERE Id = @menuItemId');

        if (!priceResult.recordset.length) {
          throw new Error(`Menu item ${cartItem.menuItemId} not found`);
        }

        const menuItem = priceResult.recordset[0];
        totalCents += menuItem.PriceCents * cartItem.quantity;
        await new sql.Request(transaction)
          .input('orderId', sql.Int, order.Id)
          .input('menuItemId', sql.Int, menuItem.Id)
          .input('quantity', sql.Int, cartItem.quantity)
          .input('priceCents', sql.Int, menuItem.PriceCents)
          .query(
            `INSERT INTO OrderItems (OrderId, MenuItemId, Quantity, PriceCents)
             VALUES (@orderId, @menuItemId, @quantity, @priceCents)`
          );
      }

      await new sql.Request(transaction)
        .input('orderId', sql.Int, order.Id)
          .input('totalCents', sql.Int, totalCents)
          .query('UPDATE Orders SET TotalCents = @totalCents WHERE Id = @orderId');

      await transaction.commit();

      const fullOrder = await fetchOrderWithItems(order.Id);

      emitOrderUpdate(fullOrder);

      return res.status(201).json(fullOrder);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to create order' });
  }
};

const listOrders = async (req, res) => {
  const { status } = req.query;
  try {
    const result = await executeQuery(
      `SELECT o.Id, o.OrderCode, o.TableId, t.Label as TableLabel, o.Status, o.TotalCents,
              o.PaymentPreference, o.PaymentStatus, o.CreatedAt, o.UpdatedAt
       FROM Orders o
       INNER JOIN Tables t ON t.Id = o.TableId
       ${status ? 'WHERE o.Status = @status' : ''}
       ORDER BY o.CreatedAt DESC`,
      status ? { status } : {}
    );
    return res.json(result.recordset);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load orders' });
  }
};

const getOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.json(order);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load order' });
  }
};

const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  try {
    await executeQuery(
      `UPDATE Orders
       SET Status = @status, UpdatedAt = SYSDATETIME()
       WHERE Id = @id`,
      {
        id: { value: id, type: sql.Int },
        status,
      }
    );

    const order = await fetchOrderWithItems(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    emitOrderUpdate(order);
    return res.json({ message: 'Order status updated' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update status' });
  }
};

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
};

