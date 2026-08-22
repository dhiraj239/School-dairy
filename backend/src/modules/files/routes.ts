/**
 * @file Files API Routes
 */
import { Router } from 'express';
import { handleUpload } from './uploadHandler.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Mock upload route
router.post('/upload', handleUpload);

export { router as filesRoutes };
