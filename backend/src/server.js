require('dotenv').config({ path: process.env.ENV_PATH || '../config/.env' });
const http = require('http');
const app = require('./app');
const { initSocket } = require('./config/socket');

const port = process.env.PORT || 4000;
const server = http.createServer(app);
initSocket(server);

server.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

