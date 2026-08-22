/**
 * @file Production Deployment & Go-Live Routes (Stage 25)
 * @module @school-diary/backend/modules/deployment/routes
 */

import { Router } from 'express';
import { deploymentController } from './controller.js';
import { cacheMiddleware } from '../../middleware/cache.js';

const router = Router();

router.get('/status', cacheMiddleware(30), deploymentController.getDeploymentStatus);

export const deploymentRoutes = router;
