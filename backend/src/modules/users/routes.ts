/**
 * @file User Management Express Routing Configuration
 * @module @school-diary/backend/modules/users/routes
 * @description Defines API routes for User CRUD, Role Management, Soft Deletes, Historical Record Safeguards, and Activity Auditing (PRD Section 15).
 */

import { Router } from 'express';
import { UserController } from './controller.js';
import { authenticateToken } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/authorization.js';

const router = Router();

// Enforce authentication on all user management routes
router.use(authenticateToken);

// Aggregate stats for dashboard (Admins only)
router.get('/stats', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.getUserStats);

// Registered schools metadata
router.get('/schools', UserController.getSchools);

// Automated Stage 5 Test Suite Runner
router.post('/test-suite', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.runTestSuite);

// List users with search, multi-criteria filtering, pagination, and sorting
router.get('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.listUsers);

// Create new user with role assignment and optional auto-generated credentials
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.createUser);

// Get single user by ID with historical breakdown, accessible wards, and activity stream
router.get('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.getUserById);

// Update user details
router.put('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.updateUser);

// Activate / Deactivate user (Soft Delete pattern - PRD Section 72)
router.patch('/:id/status', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.updateUserStatus);

// Admin-initiated password reset
router.post('/:id/reset-password', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.adminResetPassword);

// Reassign user role
router.patch('/:id/role', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.changeUserRole);

// Get specific user's activity stream & audit trail (PRD Section 51)
router.get('/:id/activity', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.getUserActivity);

// Delete user (Blocked if historical records exist - PRD Section 45 & 72)
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), UserController.deleteUser);

export const userRoutes = router;
