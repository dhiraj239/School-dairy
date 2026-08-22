/**
 * @file Classroom Notes API Routes
 */
import { Router } from 'express';
import { createNote, updateNote, deleteNote, getNotes } from './controller.js';
import { validateCreateNote, validateUpdateNote } from './validator.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// List notes (handled by controller based on user role)
router.get('/', getNotes);

// Create note (teachers only)
router.post('/', validateCreateNote, createNote);

// Update note (teachers only)
router.put('/:id', validateUpdateNote, updateNote);

// Delete note (teachers only)
router.delete('/:id', deleteNote);

export { router as notesRoutes };
