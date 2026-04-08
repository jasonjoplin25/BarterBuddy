import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthenticatedRequest } from './auth';

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads');
const documentsDir = path.join(uploadDir, 'documents');

[uploadDir, documentsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure storage
const storage = multer.diskStorage({
  destination: (req: AuthenticatedRequest, file, cb) => {
    cb(null, documentsDir);
  },
  filename: (req: AuthenticatedRequest, file, cb) => {
    // Create unique filename: timestamp_userId_fieldname_originalname
    const userId = req.user?.id || 'anonymous';
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    const basename = path.basename(file.originalname, extension);
    const sanitizedBasename = basename.replace(/[^a-zA-Z0-9-_]/g, '_');
    
    const filename = `${timestamp}_${userId}_${file.fieldname}_${sanitizedBasename}${extension}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req: AuthenticatedRequest, file: any, cb: any) => {
  // Check if file and mimetype exist
  if (!file || !file.mimetype) {
    return cb(new Error('Invalid file'), false);
  }

  // Allow images and PDFs for documents
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    return cb(null, true);
  }
  
  cb(new Error('Only images (JPG, PNG, GIF, WebP) and PDF files are allowed for documents'), false);
};

// Configure multer for document uploads
export const uploadDocuments = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
    files: 2 // Max 2 files (ID document + address document)
  }
}).fields([
  { name: 'id_document', maxCount: 1 },
  { name: 'address_document', maxCount: 1 }
]);

// Middleware to handle upload errors
export const handleDocumentUploadErrors = (error: any, req: AuthenticatedRequest, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB per file.',
        error: 'FILE_TOO_LARGE'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 2 files (ID and address documents).',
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