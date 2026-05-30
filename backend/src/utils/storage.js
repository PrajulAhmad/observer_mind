const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Initialize Supabase Client if env is set
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
}

// Multer disk storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter based on field names
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'pdfFile') {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  } else if (file.fieldname === 'audioFile') {
    if (file.mimetype.startsWith('audio/') || file.originalname.endsWith('.mp3')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed!'), false);
    }
  } else if (file.fieldname === 'coverImage') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed!'), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024 // Max 200MB for audio files
  }
});

// Main upload helper (local fallback or Supabase Storage)
const handleUpload = async (file) => {
  if (!file) return null;

  if (supabase) {
    try {
      const fileBuffer = fs.readFileSync(file.path);
      const bucket = process.env.SUPABASE_BUCKET || 'consciousness-assets';
      
      const uniqueName = `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(uniqueName, fileBuffer, {
          contentType: file.mimetype,
          upsert: true
        });

      if (error) {
        throw error;
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(uniqueName);

      // Clean up local temp file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return publicUrl;
    } catch (err) {
      console.error('Supabase upload error:', err);
      // Local fallback on error
      return `/uploads/${file.filename}`;
    }
  }

  // Local fallback when Supabase is not configured
  return `/uploads/${file.filename}`;
};

// Helper to get public URL of file
const getFileUrl = (req, filename) => {
  if (!filename) return null;
  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename;
  }
  const host = req.get('host');
  const protocol = req.protocol;
  const cleanFilename = filename.startsWith('/uploads/') ? filename : `/uploads/${filename}`;
  return `${protocol}://${host}${cleanFilename}`;
};

module.exports = {
  upload,
  handleUpload,
  getFileUrl
};
