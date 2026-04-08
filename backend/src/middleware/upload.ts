import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthenticatedRequest } from './auth';

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../../uploads');
const imageDir = path.join(uploadDir, 'images');
const videoDir = path.join(uploadDir, 'videos');

[uploadDir, imageDir, videoDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure storage
const storage = multer.diskStorage({
  destination: (req: AuthenticatedRequest, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, imageDir);
    } else if (file.mimetype.startsWith('video/')) {
      cb(null, videoDir);
    } else {
      cb(new Error('Invalid file type'), '');
    }
  },
  filename: (req: AuthenticatedRequest, file, cb) => {
    // Create unique filename: timestamp_userId_originalname
    const userId = req.user?.id || 'anonymous';
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    const basename = path.basename(file.originalname, extension);
    const sanitizedBasename = basename.replace(/[^a-zA-Z0-9-_]/g, '_');
    
    const filename = `${timestamp}_${userId}_${sanitizedBasename}${extension}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req: AuthenticatedRequest, file: any, cb: any) => {
  // Check if file and mimetype exist
  if (!file || !file.mimetype) {
    return cb(new Error('Invalid file'), false);
  }

  // Allow images
  if (file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }
  
  // Allow mp4 videos only
  if (file.mimetype === 'video/mp4') {
    return cb(null, true);
  }
  
  cb(new Error('Only images (JPG, PNG, GIF, WebP) and MP4 videos are allowed'), false);
};

// Configure multer
export const uploadFiles = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
    files: 16 // Max 15 images + 1 video
  }
}).array('files', 16);

// Middleware to handle upload errors
export const handleUploadErrors = (error: any, req: AuthenticatedRequest, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 100MB per file.',
        error: 'FILE_TOO_LARGE'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 15 images and 1 video.',
        error: 'TOO_MANY_FILES'
      });
    }
  }
  
  if (error.message) {
    return res.status(400).json({
      success: false,
      message: error.message,
      error: 'UPLOAD_ERROR'
    });
  }
  
  next(error);
};