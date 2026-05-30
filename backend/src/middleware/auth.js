const jwt = require('jsonwebtoken');
const prisma = require('../utils/db');

const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'consciousness-journal-secret-key-xyz-123');

    const admin = await prisma.adminUser.findUnique({
      where: { id: decoded.userId }
    });

    if (!admin) {
      return res.status(401).json({ success: false, error: 'Admin user not found or unauthorized' });
    }

    req.user = admin;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, error: 'Invalid authentication token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Authentication token expired' });
    }
    return res.status(500).json({ success: false, error: 'Internal authentication error' });
  }
};

module.exports = {
  authenticateAdmin
};
