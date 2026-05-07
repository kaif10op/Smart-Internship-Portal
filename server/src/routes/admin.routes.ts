import { Router } from 'express';
import {
  getAllUsers, toggleUserStatus, deleteUser,
  getAllInternships, approveInternship, getReports,
} from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/internships', getAllInternships);
router.put('/internships/:id/approve', approveInternship);

router.get('/reports', getReports);

export default router;
