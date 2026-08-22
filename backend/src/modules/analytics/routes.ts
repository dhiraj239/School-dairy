/**
 * @file Analytics Routes
 * @module @school-diary/backend/modules/analytics/routes
 */

import { Router } from 'express';
import { analyticsController } from './controller.js';

const router = Router();

router.get('/', analyticsController.getMetrics);

export const analyticsRoutes = router;
