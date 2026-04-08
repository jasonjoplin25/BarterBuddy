import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { RatingController } from '../controllers/ratingController';

const router = Router();

// All rating routes require authentication
router.use(authenticateToken);

// Create a new rating
router.post('/', RatingController.createRating);

// Get ratings for a specific user
router.get('/user/:userId', RatingController.getUserRatings);

// Get ratings given by the current user
router.get('/my-ratings', RatingController.getMyRatingsGiven);

// Check if current user can rate another user
router.get('/can-rate', RatingController.checkCanRate);

// Delete a rating (only the rater can delete their own rating)
router.delete('/:ratingId', RatingController.deleteRating);

export default router;