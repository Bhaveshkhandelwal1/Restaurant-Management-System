const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post(
  '/',
  [
    body('tableCode').notEmpty(),
    body('items').isArray({ min: 1 }),
    body('items.*.menuItemId').isInt(),
    body('items.*.quantity').isInt({ min: 1 }),
    body('paymentPreference').isIn(['PAY_ONLINE', 'PAY_AT_COUNTER']),
  ],
  createOrder
);

router.get('/:id', getOrder);

router.get('/', authMiddleware(['Manager', 'Kitchen', 'Waitstaff']), listOrders);

router.patch(
  '/:id/status',
  authMiddleware(['Manager', 'Kitchen']),
  [body('status').isIn(['PENDING', 'PREPARING', 'READY', 'DELIVERED'])],
  updateOrderStatus
);

module.exports = router;

