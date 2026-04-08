import express from 'express';
import { UserController } from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';
import { uploadProfilePicture, handleProfileUploadErrors } from '../middleware/profileUpload';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// User settings routes (must come before /:id route)
router.get('/settings', UserController.getUserSettings);
router.put('/settings', UserController.updateUserSettings);

// Profile picture upload route
router.post('/profile-picture', uploadProfilePicture, handleProfileUploadErrors, UserController.uploadProfilePicture);

// User profile routes
router.put('/profile', UserController.updateProfile);
router.get('/:id', UserController.getUserProfile);

export default router;