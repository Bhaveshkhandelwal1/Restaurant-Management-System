const express = require('express');
const authMiddleware = require('../middleware/auth');
const { summary } = require('../controllers/reportController');

const router = express.Router();

router.get('/summary', authMiddleware(['Manager']), summary);

module.exports = router;

