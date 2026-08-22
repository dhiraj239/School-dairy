/**
 * @file Examinations API Routes
 * @module @school-diary/backend/modules/examinations/routes
 * @description Express route definitions for Examination Management (PRD Section 34, 46).
 */

import { Router } from 'express';
import { examinationController } from './controller.js';
import { optionalAuth } from '../../middleware/auth.js';

const router = Router();

// Apply optional auth across all examination endpoints
router.use(optionalAuth);

// ==========================================
// Specific endpoints (Must be before /:id)
// ==========================================
router.get('/stats', examinationController.getStats);
router.get('/:id/hall-ticket', examinationController.getHallTicket);
router.patch('/:id/status', examinationController.updateStatus);

// ==========================================
// Standard CRUD endpoints
// ==========================================
router.get('/', examinationController.getExaminations);
router.get('/:id', examinationController.getExaminationById);
router.post('/', examinationController.createExamination);
router.put('/:id', examinationController.updateExamination);
router.delete('/:id', examinationController.deleteExamination);

export const examinationRoutes = router;
