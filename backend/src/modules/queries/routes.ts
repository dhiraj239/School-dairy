/**
 * @file General Queries Route Definitions
 * @module @school-diary/backend/modules/queries/routes
 * @description API router mounting all queries and response endpoints (PRD Section 37, 46).
 */

import { Router } from 'express';
import { queryController } from './controller.js';
import { optionalAuth } from '../../middleware/auth.js';

const router = Router();

// Apply optional JWT authentication across query endpoints
router.use(optionalAuth);

// ==========================================
// Query Endpoints
// ==========================================

/**
 * @route   GET /api/v1/queries
 * @desc    Retrieve queries with authorization filtering, search, pagination, and stats
 * @access  Authenticated (User / Staff)
 */
router.get('/', queryController.getQueries.bind(queryController));

/**
 * @route   GET /api/v1/queries/staff-list
 * @desc    Get assignable staff list (teachers, admins)
 * @access  Authenticated (Staff / Admin)
 */
router.get('/staff-list', queryController.getAssignableStaff.bind(queryController));

/**
 * @route   GET /api/v1/queries/:id
 * @desc    Get query details and response thread by query ID
 * @access  Authenticated (Submitter, Assignee, Admin)
 */
router.get('/:id', queryController.getQueryById.bind(queryController));

/**
 * @route   POST /api/v1/queries
 * @desc    Create / submit a new query
 * @access  Authenticated
 */
router.post('/', queryController.createQuery.bind(queryController));

/**
 * @route   POST /api/v1/queries/:id/assign
 * @desc    Assign query to a specific staff member
 * @access  Authenticated (School Admin, Super Admin)
 */
router.post('/:id/assign', queryController.assignQuery.bind(queryController));

/**
 * @route   POST /api/v1/queries/:id/responses
 * @desc    Post response or reply to a query
 * @access  Authenticated (Submitter, Assignee, Admin)
 */
router.post('/:id/responses', queryController.respondToQuery.bind(queryController));

/**
 * @route   PATCH /api/v1/queries/:id/status
 * @desc    Update query status (Resolve / Close / Reopen)
 * @access  Authenticated (Submitter, Assignee, Admin)
 */
router.patch('/:id/status', queryController.updateStatus.bind(queryController));

/**
 * @route   DELETE /api/v1/queries/:id
 * @desc    Delete query record
 * @access  Authenticated (Admin only)
 */
router.delete('/:id', queryController.deleteQuery.bind(queryController));

export const queryRoutes = router;
