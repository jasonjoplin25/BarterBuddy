import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthenticatedRequest } from './auth';

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads');
const imageDir = path.join(uploadDir, 'images');

[uploadDir, imageDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure storage for profile pictures
const storage = multer.diskStorage({
  destination: (req: AuthenticatedRequest, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, imageDir);
    } else {
      cb(new Error('Invalid file type'), '');
    }
  },
  filename: (req: AuthenticatedRequest, file, cb) => {
    // Create unique filename: timestamp_userId_profile.ext
    const userId = req.user?.id || 'anonymous';
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    
    const filename = `${timestamp}_${userId}_profile${extension}`;
    cb(null, filename);
  }
});

// File filter for profile pictures
const fileFilter = (req: AuthenticatedRequest, file: any, cb: any) => {
  // Only allow images
  if (file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }
  
  cb(new Error('Only image files (JPG, PNG, GIF, WebP) are allowed for profile pictures'), false);
};

// Configure multer for profile picture upload
export const uploadProfilePicture = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size for profile pictures
    files: 1 // Only 1 file allowed
  }
}).single('profilePicture');

// Middleware to handle upload errors
export const handleProfileUploadErrors = (error: any, req: AuthenticatedRequest, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Profile picture too large. Maximum size is 5MB.',
        error: 'FILE_TOO_LARGE'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Only one profile picture is allowed.',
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