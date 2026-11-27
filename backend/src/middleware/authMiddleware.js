const jwt = require('jsonwebtoken');

// User Authentication (Existing default export)
const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'No token, authorization denied',
    });
  }

  const token = authHeader.split(' ')[1];

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not configured');
    return res.status(500).json({
      message: 'Server configuration error',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: 'Token is not valid',
    });
  }
};

// Admin Role Verification
const verifyAdmin = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({
        message: 'Forbidden: Admin access only',
      });
    }
    next();
  });
};

authMiddleware.verifyToken = authMiddleware;
authMiddleware.verifyAdmin = verifyAdmin;

module.exports = authMiddleware;