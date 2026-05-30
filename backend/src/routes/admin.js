const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const prisma = require('../utils/db');
const validate = require('../middleware/validate');
const { adminLoginSchema } = require('../utils/validationSchemas');
const { authenticateAdmin } = require('../middleware/auth');

router.post('/login', validate(adminLoginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.adminUser.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'consciousness-journal-secret-key-xyz-123',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      },
      message: 'Login successful!'
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred during login.'
    });
  }
});

router.get('/me', authenticateAdmin, async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  });
});

router.get('/subscribers', authenticateAdmin, async (req, res) => {
  try {
    const { active, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (active === 'true') {
      where.isActive = true;
    } else if (active === 'false') {
      where.isActive = false;
    }

    const subscribers = await prisma.newsletter.findMany({
      where,
      orderBy: { subscribedAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset)
    });

    const total = await prisma.newsletter.count({ where });

    return res.status(200).json({
      success: true,
      data: {
        subscribers,
        total
      }
    });
  } catch (error) {
    console.error('Fetch subscribers error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching subscribers.'
    });
  }
});

module.exports = router;
