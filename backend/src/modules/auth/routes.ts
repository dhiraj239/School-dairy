/**
 * @file Authentication Route Definitions
 * @module @school-diary/backend/modules/auth/routes
 * @description API router mounting all authentication and session endpoints (PRD Section 14, 46).
 */

import { Router } from 'express';
import { authController } from './controller.js';
import { authenticateToken, requireRoles } from '../../middleware/auth.js';
import { authRateLimiter, strictAuthLimiter } from '../../middleware/rateLimit.js';

const router = Router();

// ==========================================
// Public Auth Endpoints (Rate-limited)
// ==========================================

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user account with role assignment
 * @access  Public (Rate-limited)
 */
router.post('/register', authRateLimiter, authController.register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate credentials, issue JWT access + refresh tokens and session
 * @access  Public (Rate-limited)
 */
router.post('/login', authRateLimiter, authController.login);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Exchange refresh token for a fresh access token
 * @access  Public
 */
router.post('/refresh', authController.refresh);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request secure password reset token
 * @access  Public (Strict Rate-limited)
 */
router.post('/forgot-password', strictAuthLimiter, authController.forgotPassword);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Execute password reset using token and revoke active sessions
 * @access  Public (Strict Rate-limited)
 */
router.post('/reset-password', strictAuthLimiter, authController.resetPassword);

/**
 * @route   GET /api/v1/auth/test-accounts
 * @desc    Get preconfigured test accounts for all 6 roles
 * @access  Public (Development / Testing)
 */
router.get('/test-accounts', authController.getTestAccounts);

// ==========================================
// Protected Auth Endpoints (JWT Authenticated)
// ==========================================

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Invalidate current token/session
 * @access  Authenticated
 */
router.post('/logout', authenticateToken, authController.logout);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Fetch authenticated user profile with roles, accessible wards, and assigned classes
 * @access  Authenticated
 */
router.get('/me', authenticateToken, authController.getMe);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password with current password verification
 * @access  Authenticated
 */
router.post('/change-password', authenticateToken, authController.changePassword);

/**
 * @route   GET /api/v1/auth/sessions
 * @desc    List all active sessions for current user
 * @access  Authenticated
 */
router.get('/sessions', authenticateToken, authController.getActiveSessions);

/**
 * @route   DELETE /api/v1/auth/sessions/:sessionId
 * @desc    Revoke specific user session
 * @access  Authenticated
 */
router.delete('/sessions/:sessionId', authenticateToken, authController.revokeSession);

/**
 * @route   GET /api/v1/auth/audit-logs
 * @desc    Retrieve authentication security audit logs
 * @access  Authenticated (Super Admin, School Admin)
 */
router.get('/audit-logs', authenticateToken, authController.getAuditLogs);

/**
 * @route   PATCH /api/v1/auth/users/:id/status
 * @desc    Activate or deactivate user account
 * @access  Authenticated (Super Admin, School Admin)
 */
router.patch('/users/:id/status', authenticateToken, requireRoles('SUPER_ADMIN', 'SCHOOL_ADMIN'), authController.setAccountStatus);

export const authRoutes = router;
