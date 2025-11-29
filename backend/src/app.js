const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();

app.use(cors({ origin: process.env.SOCKET_ALLOWED_ORIGINS?.split(',') ?? '*' }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 4000
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ 
    status: 'ok',
    api: 'online',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected error' });
});

module.exports = app;

