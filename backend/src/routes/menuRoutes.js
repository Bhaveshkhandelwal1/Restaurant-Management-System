const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const {
  getMenu,
  upsertMenuItem,
  deleteMenuItem,
  upsertCategory,
  deleteCategory,
} = require('../controllers/menuController');

const router = express.Router();

router.get('/', getMenu);

router.post(
  '/items',
  authMiddleware(['Manager']),
  [
    body('name').notEmpty(),
    body('priceCents').isInt({ min: 0 }),
    body('categoryId').isInt(),
  ],
  upsertMenuItem
);

router.put(
  '/items/:id',
  authMiddleware(['Manager']),
  [
    body('name').optional().notEmpty(),
    body('priceCents').optional().isInt({ min: 0 }),
    body('categoryId').optional().isInt(),
  ],
  upsertMenuItem
);

router.delete('/items/:id', authMiddleware(['Manager']), deleteMenuItem);

router.post(
  '/categories',
  authMiddleware(['Manager']),
  [body('name').notEmpty()],
  upsertCategory
);

router.put(
  '/categories/:id',
  authMiddleware(['Manager']),
  [body('name').notEmpty()],
  upsertCategory
);

router.delete('/categories/:id', authMiddleware(['Manager']), deleteCategory);

module.exports = router;

