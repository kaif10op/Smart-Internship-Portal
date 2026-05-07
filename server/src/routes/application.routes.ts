import { Router } from 'express';
import {
  applyForInternship, getMyApplications, getApplicantsForInternship,
  updateApplicationStatus, getApplicationById,
} from '../controllers/application.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

// Student
router.post('/', authenticate, authorize('student'), applyForInternship);
router.get('/', authenticate, authorize('student'), getMyApplications);

// Company
router.get('/internship/:internshipId', authenticate, authorize('company'), getApplicantsForInternship);
router.put('/:id/status', authenticate, authorize('company'), updateApplicationStatus);

// Shared
router.get('/:id', authenticate, getApplicationById);

export default router;
