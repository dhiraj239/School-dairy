/**
 * @file Audit Routes
 * @module @school-diary/backend/modules/audit/routes
 */

import { Router } from 'express';
import { auditController } from './controller.js';

const router = Router();

router.get('/', auditController.getLogs);
router.get('/export', auditController.exportLogs);
router.get('/:id', auditController.getLogById);

export const auditRoutes = router;
