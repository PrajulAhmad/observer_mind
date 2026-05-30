const express = require('express');
const router = express.Router();
const prisma = require('../utils/db');
const { authenticateAdmin } = require('../middleware/auth');
const { upload, handleUpload, getFileUrl } = require('../utils/storage');
const validate = require('../middleware/validate');
const { ebookMetadataSchema } = require('../utils/validationSchemas');

// --- Public Endpoints ---

router.get('/', async (req, res) => {
  try {
    const ebooks = await prisma.ebook.findMany({
      orderBy: { createdAt: 'desc' }
    });

    const formattedEbooks = ebooks.map(ebook => ({
      ...ebook,
      coverImageUrl: ebook.coverImageUrl ? getFileUrl(req, ebook.coverImageUrl) : null,
      pdfFileUrl: getFileUrl(req, ebook.pdfFileUrl)
    }));

    return res.status(200).json({
      success: true,
      data: formattedEbooks
    });
  } catch (error) {
    console.error('Fetch ebooks error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while fetching ebooks.'
    });
  }
});

router.get('/:id/download', async (req, res) => {
  try {
    const ebookId = parseInt(req.params.id);

    const ebook = await prisma.ebook.findUnique({
      where: { id: ebookId }
    });

    if (!ebook) {
      return res.status(404).json({
        success: false,
        error: 'E-book not found.'
      });
    }

    const downloadUrl = getFileUrl(req, ebook.pdfFileUrl);

    return res.status(200).json({
      success: true,
      data: {
        downloadUrl
      }
    });
  } catch (error) {
    console.error('Ebook download error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred during download URL generation.'
    });
  }
});

// --- Admin Endpoints ---

router.post(
  '/',
  authenticateAdmin,
  upload.fields([
    { name: 'pdfFile', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
  ]),
  validate(ebookMetadataSchema),
  async (req, res) => {
    try {
      const { title, subtitle, description } = req.body;

      if (!req.files || !req.files['pdfFile']) {
        return res.status(400).json({
          success: false,
          error: 'PDF file is required.'
        });
      }

      const pdfFileUrl = await handleUpload(req.files['pdfFile'][0]);
      let coverImageUrl = null;

      if (req.files['coverImage']) {
        coverImageUrl = await handleUpload(req.files['coverImage'][0]);
      }

      const ebook = await prisma.ebook.create({
        data: {
          title,
          subtitle,
          description,
          pdfFileUrl,
          coverImageUrl
        }
      });

      return res.status(201).json({
        success: true,
        data: {
          ...ebook,
          pdfFileUrl: getFileUrl(req, pdfFileUrl),
          coverImageUrl: coverImageUrl ? getFileUrl(req, coverImageUrl) : null
        },
        message: 'E-book uploaded successfully!'
      });
    } catch (error) {
      console.error('Upload ebook error:', error);
      return res.status(500).json({
        success: false,
        error: 'An error occurred while uploading the e-book.'
      });
    }
  }
);

router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const ebookId = parseInt(req.params.id);

    const existing = await prisma.ebook.findUnique({
      where: { id: ebookId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'E-book not found.'
      });
    }

    await prisma.ebook.delete({
      where: { id: ebookId }
    });

    return res.status(200).json({
      success: true,
      message: 'E-book deleted successfully.'
    });
  } catch (error) {
    console.error('Delete ebook error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while deleting the e-book.'
    });
  }
});

module.exports = router;
