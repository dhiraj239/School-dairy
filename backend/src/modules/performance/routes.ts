/**
 * @file Performance Routes (Stage 22)
 * @module @school-diary/backend/modules/performance/routes
 */

import { Router } from 'express';
import { performanceController } from './controller.js';
import { cacheMiddleware } from '../../middleware/cache.js';

const router = Router();

router.get('/benchmarks', cacheMiddleware(30), performanceController.runBenchmarks);

export const performanceRoutes = router;
