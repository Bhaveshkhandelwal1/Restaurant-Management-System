const { verifyToken } = require('../utils/jwt');

const authMiddleware = (roles = []) => (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: 'Missing authorization header' });
  }

  const token = header.replace('Bearer ', '');

  try {
    const decoded = verifyToken(token);
    if (roles.length && !roles.includes(decoded.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;

