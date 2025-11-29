const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const { login, createStaff, listRoles } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().isLength({ min: 6 })],
  login
);

router.post(
  '/staff',
  authMiddleware(['Manager']),
  [
    body('name').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('roleId').isInt(),
  ],
  createStaff
);

router.get('/roles', authMiddleware(['Manager']), listRoles);

module.exports = router;

