import { Router } from 'express';
import { getProfile, updateProfile, getUserById, uploadResume, toggleSaveInternship, getCompanyProfile, getResumeReview } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/company/:id', getCompanyProfile); // Public route

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.post('/resume', authenticate, uploadResume);
router.get('/resume-review', authenticate, getResumeReview);
router.post('/save-internship', authenticate, toggleSaveInternship);
router.get('/:id', authenticate, getUserById);

export default router;
