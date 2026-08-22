/**
 * @file Search Routes
 * @module @school-diary/backend/modules/search/routes
 */

import { Router } from 'express';
import { searchController } from './controller.js';

const router = Router();

router.get('/', searchController.searchEntities);

export const searchRoutes = router;
