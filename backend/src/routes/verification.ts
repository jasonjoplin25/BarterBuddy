import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { uploadDocuments, handleDocumentUploadErrors } from '../middleware/documentUpload';
import { VerificationController } from '../controllers/verificationController';

const router = Router();

// All verification routes require authentication
router.use(authenticateToken);

// Submit verification request with document uploads
router.post(
  '/', 
  uploadDocuments, 
  handleDocumentUploadErrors,
  VerificationController.createVerificationRequest
);

// Get current user's verification request
router.get('/my-request', VerificationController.getMyVerificationRequest);

// Get all verification requests (for admin review)
router.get('/requests', VerificationController.getVerificationRequests);

// Update verification request status (admin only in real implementation)
router.put('/requests/:requestId', VerificationController.updateVerificationRequest);

// Delete verification request (user can delete their own pending request)
router.delete('/requests/:requestId', VerificationController.deleteVerificationRequest);

// Generate phone verification code
router.post('/phone/generate-code', VerificationController.generatePhoneVerificationCode);

// Verify phone code
router.post('/phone/verify', VerificationController.verifyPhoneCode);

export default router;