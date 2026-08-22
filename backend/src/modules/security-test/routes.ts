/**
 * @file Security Test Routes
 * @module @school-diary/backend/modules/security-test/routes
 */

import { Router } from 'express';
import { securityTestController } from './controller.js';

const router = Router();

router.get('/run', securityTestController.runTests);

export const securityTestRoutes = router;
