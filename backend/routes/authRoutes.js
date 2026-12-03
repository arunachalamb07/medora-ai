import { Router } from 'express';
import { register, login, forgotPassword, getProfile, updateProfile, getAuditLogs } from '../controllers/authController.js';
import { protect, authorizeRoles, logAccess } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/profile', protect, logAccess('VIEW_OWN_PROFILE', '/api/auth/profile'), getProfile);
router.put('/profile', protect, updateProfile);
router.get('/audit-logs', protect, authorizeRoles('admin', 'doctor', 'patient'), getAuditLogs);

export default router;
