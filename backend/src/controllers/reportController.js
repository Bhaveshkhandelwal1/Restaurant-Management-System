const { executeQuery, sql } = require('../utils/db');

const summary = async (req, res) => {
  const { from, to } = req.query;
  try {
    const result = await executeQuery(
      `SELECT
        COUNT(*) AS TotalOrders,
        SUM(TotalCents) AS GrossSalesCents,
        AVG(DATEDIFF(MINUTE, CreatedAt, UpdatedAt)) AS AvgMinutesToUpdate
       FROM Orders
       WHERE (@from IS NULL OR CreatedAt >= @from)
         AND (@to IS NULL OR CreatedAt <= @to)`,
      {
        from: from ? { value: from, type: sql.DateTime2 } : null,
        to: to ? { value: to, type: sql.DateTime2 } : null,
      }
    );

    const topItems = await executeQuery(
      `SELECT TOP 5 mi.Name, SUM(oi.Quantity) AS TotalSold
       FROM OrderItems oi
       INNER JOIN MenuItems mi ON mi.Id = oi.MenuItemId
       INNER JOIN Orders o ON o.Id = oi.OrderId
       WHERE (@from IS NULL OR o.CreatedAt >= @from)
         AND (@to IS NULL OR o.CreatedAt <= @to)
       GROUP BY mi.Name
       ORDER BY TotalSold DESC`,
      {
        from: from ? { value: from, type: sql.DateTime2 } : null,
        to: to ? { value: to, type: sql.DateTime2 } : null,
      }
    );

    return res.json({
      totals: result.recordset[0],
      topItems: topItems.recordset,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load reports' });
  }
};

module.exports = {
  summary,
};

