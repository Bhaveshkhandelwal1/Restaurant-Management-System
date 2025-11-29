const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const {
  listTables,
  createTable,
  regenerateCode,
  getTableByCode,
} = require('../controllers/tableController');

const router = express.Router();

router.get('/code/:code', getTableByCode);

router.get('/', authMiddleware(['Manager']), listTables);

router.post(
  '/',
  authMiddleware(['Manager']),
  [body('label').notEmpty(), body('location').notEmpty()],
  createTable
);

router.post('/:id/refresh-code', authMiddleware(['Manager']), regenerateCode);

module.exports = router;

