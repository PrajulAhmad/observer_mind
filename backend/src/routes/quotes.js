const express = require('express');
const router = express.Router();
const prisma = require('../utils/db');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { quoteSchema } = require('../utils/validationSchemas');

// --- Public Endpoints ---

router.get('/', async (req, res) => {
  try {
    const { featured } = req.query;
    const where = {};

    if (featured === 'true') {
      where.isFeatured = true;
    }

    const quotes = await prisma.quote.findMany({
      where,
      orderBy: { id: 'desc' }
    });

    return res.status(200).json({
      success: true,
      data: quotes
    });
  } catch (error) {
    console.error('Fetch quotes error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching quotes.'
    });
  }
});

// --- Admin Endpoints ---

router.post('/', authenticateAdmin, validate(quoteSchema), async (req, res) => {
  try {
    const { text, author, isFeatured } = req.body;

    const quote = await prisma.quote.create({
      data: {
        text,
        author,
        isFeatured
      }
    });

    return res.status(201).json({
      success: true,
      data: quote,
      message: 'Quote created successfully!'
    });
  } catch (error) {
    console.error('Create quote error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while creating the quote.'
    });
  }
});

router.put('/:id', authenticateAdmin, validate(quoteSchema), async (req, res) => {
  try {
    const quoteId = parseInt(req.params.id);
    const { text, author, isFeatured } = req.body;

    const existing = await prisma.quote.findUnique({
      where: { id: quoteId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Quote not found.'
      });
    }

    const updated = await prisma.quote.update({
      where: { id: quoteId },
      data: {
        text,
        author,
        isFeatured
      }
    });

    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Quote updated successfully!'
    });
  } catch (error) {
    console.error('Update quote error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while updating the quote.'
    });
  }
});

router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const quoteId = parseInt(req.params.id);

    const existing = await prisma.quote.findUnique({
      where: { id: quoteId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Quote not found.'
      });
    }

    await prisma.quote.delete({
      where: { id: quoteId }
    });

    return res.status(200).json({
      success: true,
      message: 'Quote deleted successfully.'
    });
  } catch (error) {
    console.error('Delete quote error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while deleting the quote.'
    });
  }
});

module.exports = router;
