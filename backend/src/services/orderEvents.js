const { getIO } = require('../config/socket');

const emitOrderUpdate = (order) => {
  try {
    const io = getIO();
    io.to(`order_${order.id}`).emit('order_status_update', order);
    io.of('/').emit('admin_order_update', order);
  } catch (error) {
    console.error('Socket emit failed', error);
  }
};

module.exports = {
  emitOrderUpdate,
};

