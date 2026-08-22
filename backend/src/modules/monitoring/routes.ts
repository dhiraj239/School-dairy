/**
 * @file Monitoring Routes (Stage 24)
 * @module @school-diary/backend/modules/monitoring/routes
 */

import { Router } from 'express';
import { monitoringController } from './controller.js';
import { healthCheckHandler } from '../../middleware/healthCheck.js';

const router = Router();

router.get('/health', healthCheckHandler);
router.get('/dashboard', monitoringController.getDashboardData);

export const monitoringRoutes = router;
