/**
 * @file Accessibility Routes (Stage 23)
 * @module @school-diary/backend/modules/accessibility/routes
 */

import { Router } from 'express';
import { accessibilityController } from './controller.js';
import { cacheMiddleware } from '../../middleware/cache.js';

const router = Router();

router.get('/audit', cacheMiddleware(30), accessibilityController.getAuditReport);

export const accessibilityRoutes = router;
