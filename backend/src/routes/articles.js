const express = require('express');
const router = express.Router();
const prisma = require('../utils/db');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { articleSchema } = require('../utils/validationSchemas');

// --- Public Endpoints ---

router.get('/', async (req, res) => {
  try {
    const { featured, category, limit = 50, offset = 0 } = req.query;
    const where = {};

    where.publishedAt = {
      lte: new Date()
    };

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (category) {
      where.category = {
        equals: category.toLowerCase(),
        mode: 'insensitive'
      };
    }

    const articles = await prisma.article.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset)
    });

    const total = await prisma.article.count({ where });

    return res.status(200).json({
      success: true,
      data: {
        articles,
        total
      }
    });
  } catch (error) {
    console.error('Fetch articles error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching articles.'
    });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const article = await prisma.article.findUnique({
      where: { slug }
    });

    if (!article || (article.publishedAt && article.publishedAt > new Date())) {
      return res.status(404).json({
        success: false,
        error: 'Article not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Fetch article error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching the article.'
    });
  }
});

// --- Admin Endpoints ---

router.post('/', authenticateAdmin, validate(articleSchema), async (req, res) => {
  try {
    const { title, slug, summary, body, readTimeMinutes, isFeatured, category, publishedAt } = req.body;

    const existing = await prisma.article.findUnique({
      where: { slug }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'An article with this slug already exists.'
      });
    }

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        summary,
        body,
        readTimeMinutes,
        isFeatured,
        category: category ? category.toLowerCase() : null,
        publishedAt: publishedAt ? new Date(publishedAt) : new Date()
      }
    });

    return res.status(201).json({
      success: true,
      data: article,
      message: 'Article created successfully!'
    });
  } catch (error) {
    console.error('Create article error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while creating the article.'
    });
  }
});

router.put('/:id', authenticateAdmin, validate(articleSchema), async (req, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const { title, slug, summary, body, readTimeMinutes, isFeatured, category, publishedAt } = req.body;

    const existing = await prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Article not found.'
      });
    }

    if (slug !== existing.slug) {
      const slugConflict = await prisma.article.findUnique({
        where: { slug }
      });
      if (slugConflict) {
        return res.status(409).json({
          success: false,
          error: 'An article with this slug already exists.'
        });
      }
    }

    const updated = await prisma.article.update({
      where: { id: articleId },
      data: {
        title,
        slug,
        summary,
        body,
        readTimeMinutes,
        isFeatured,
        category: category ? category.toLowerCase() : null,
        publishedAt: publishedAt ? new Date(publishedAt) : existing.publishedAt
      }
    });

    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Article updated successfully!'
    });
  } catch (error) {
    console.error('Update article error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while updating the article.'
    });
  }
});

router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id);

    const existing = await prisma.article.findUnique({
      where: { id: articleId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Article not found.'
      });
    }

    await prisma.article.delete({
      where: { id: articleId }
    });

    return res.status(200).json({
      success: true,
      message: 'Article deleted successfully.'
    });
  } catch (error) {
    console.error('Delete article error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while deleting the article.'
    });
  }
});

module.exports = router;
