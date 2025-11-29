const { Server } = require('socket.io');

let ioInstance;

const initSocket = (server) => {
  ioInstance = new Server(server, {
    cors: {
      origin: process.env.SOCKET_ALLOWED_ORIGINS?.split(',') ?? ['*'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join_order_room', (orderId) => {
      if (orderId) {
        socket.join(`order_${orderId}`);
      }
    });
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.io not initialized');
  }
  return ioInstance;
};

module.exports = { initSocket, getIO };

