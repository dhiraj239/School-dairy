/**
 * @file Results Management API Routes
 * @module @school-diary/backend/modules/results/routes
 * @description Express routes for Results, Marks Entry, Workflow Validation, and Marksheets (PRD Section 35, 46).
 */

import { Router } from 'express';
import { ResultController } from './controller.js';
import { optionalAuth } from '../../middleware/auth.js';

const router = Router();

// Apply optional auth across all result endpoints
router.use(optionalAuth);

// ==========================================
// Specific endpoints (Must be before /:id)
// ==========================================
router.get('/stats', ResultController.getStats);
router.post('/marks', ResultController.enterMarks);
router.get('/students/:studentId/report-card', ResultController.getStudentReportCard);
router.get('/students/:studentId/history', ResultController.getStudentResultsHistory);

// ==========================================
// Workflow transitions
// ==========================================
router.post('/:id/validate', ResultController.validateResult);
router.post('/:id/approve', ResultController.approveResult);
router.post('/:id/publish', ResultController.publishResult);

// ==========================================
// Standard listing & retrieval
// ==========================================
router.get('/', ResultController.getResults);
router.get('/:id', ResultController.getResultById);

export const resultRoutes = router;
