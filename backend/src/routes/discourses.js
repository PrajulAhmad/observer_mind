const express = require('express');
const router = express.Router();
const prisma = require('../utils/db');
const { authenticateAdmin } = require('../middleware/auth');
const { upload, handleUpload, getFileUrl } = require('../utils/storage');
const validate = require('../middleware/validate');
const { discourseMetadataSchema } = require('../utils/validationSchemas');

// --- Public Endpoints ---

router.get('/', async (req, res) => {
  try {
    const discourses = await prisma.discourse.findMany({
      orderBy: { sortOrder: 'asc' }
    });

    const formatted = discourses.map(d => ({
      ...d,
      audioFileUrl: getFileUrl(req, d.audioFileUrl)
    }));

    return res.status(200).json({
      success: true,
      data: formatted
    });
  } catch (error) {
    console.error('Fetch discourses error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching discourses.'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const discourseId = parseInt(req.params.id);

    const discourse = await prisma.discourse.findUnique({
      where: { id: discourseId }
    });

    if (!discourse) {
      return res.status(404).json({
        success: false,
        error: 'Discourse not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...discourse,
        audioFileUrl: getFileUrl(req, discourse.audioFileUrl)
      }
    });
  } catch (error) {
    console.error('Fetch discourse error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching the discourse.'
    });
  }
});

// --- Admin Endpoints ---

router.post(
  '/',
  authenticateAdmin,
  upload.fields([{ name: 'audioFile', maxCount: 1 }]),
  (req, res, next) => {
    if (req.body.durationMinutes) req.body.durationMinutes = parseInt(req.body.durationMinutes);
    if (req.body.sortOrder) req.body.sortOrder = parseInt(req.body.sortOrder);
    next();
  },
  validate(discourseMetadataSchema),
  async (req, res) => {
    try {
      const { title, category, durationMinutes, sortOrder } = req.body;

      if (!req.files || !req.files['audioFile']) {
        return res.status(400).json({
          success: false,
          error: 'Audio file (MP3) is required.'
        });
      }

      const audioFileUrl = await handleUpload(req.files['audioFile'][0]);

      const discourse = await prisma.discourse.create({
        data: {
          title,
          category,
          durationMinutes,
          sortOrder,
          audioFileUrl,
          publishedAt: new Date()
        }
      });

      return res.status(201).json({
        success: true,
        data: {
          ...discourse,
          audioFileUrl: getFileUrl(req, audioFileUrl)
        },
        message: 'Discourse uploaded successfully!'
      });
    } catch (error) {
      console.error('Upload discourse error:', error);
      return res.status(500).json({
        success: false,
        error: 'An error occurred while uploading the discourse.'
      });
    }
  }
);

router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const discourseId = parseInt(req.params.id);

    const existing = await prisma.discourse.findUnique({
      where: { id: discourseId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Discourse not found.'
      });
    }

    await prisma.discourse.delete({
      where: { id: discourseId }
    });

    return res.status(200).json({
      success: true,
      message: 'Discourse deleted successfully.'
    });
  } catch (error) {
    console.error('Delete discourse error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while deleting the discourse.'
    });
  }
});

module.exports = router;
