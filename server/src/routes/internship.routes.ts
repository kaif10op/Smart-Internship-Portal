import { Router } from 'express';
import {
  createInternship, getInternships, getInternshipById,
  updateInternship, deleteInternship, getRecommendedInternships, getCompanyInternships,
} from '../controllers/internship.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

// Public
router.get('/', getInternships);
router.get('/recommendations', authenticate, authorize('student'), getRecommendedInternships);
router.get('/company', authenticate, authorize('company'), getCompanyInternships);
router.get('/:id', getInternshipById);

// Company only
router.post('/', authenticate, authorize('company'), createInternship);
router.put('/:id', authenticate, authorize('company'), updateInternship);
router.delete('/:id', authenticate, authorize('company'), deleteInternship);

export default router;
