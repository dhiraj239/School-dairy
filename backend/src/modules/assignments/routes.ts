/**
 * @file Assignments Routes
 */
import { Router } from 'express';
import { 
  createAssignment, 
  getAssignments, 
  getAssignmentById, 
  getSubmissions, 
  submitAssignment, 
  evaluateSubmission 
} from './controller.js';
import { validateCreateAssignment, validateEvaluateSubmission } from './validator.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

router.post('/', validateCreateAssignment, createAssignment);
router.get('/', getAssignments);
router.get('/:id', getAssignmentById);

router.get('/:id/submissions', getSubmissions);
router.post('/:id/submit', submitAssignment);
router.post('/:id/submissions/:subId/evaluate', validateEvaluateSubmission, evaluateSubmission);

export { router as assignmentsRoutes };
