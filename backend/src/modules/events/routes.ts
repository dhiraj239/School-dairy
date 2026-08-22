/**
 * @file Events Route Definitions
 * @module @school-diary/backend/modules/events/routes
 * @description API router mounting all school event and registration endpoints (PRD Section 33, 46).
 */

import { Router } from 'express';
import { eventController } from './controller.js';
import { optionalAuth } from '../../middleware/auth.js';

const router = Router();

// Apply optional auth across all event endpoints to seamlessly attach user context when available
router.use(optionalAuth);

// ==========================================
// User Registration Endpoints (Must be before /:id)
// ==========================================

/**
 * @route   GET /api/v1/events/my/registrations
 * @desc    Retrieve all event registrations for current user
 * @access  Authenticated
 */
router.get('/my/registrations', eventController.getUserRegistrations.bind(eventController));

/**
 * @route   DELETE /api/v1/events/registrations/:id
 * @desc    Cancel an event registration
 * @access  Authenticated (User / Admin)
 */
router.delete('/registrations/:id', eventController.cancelRegistration.bind(eventController));

/**
 * @route   PATCH /api/v1/events/registrations/:id/status
 * @desc    Update registration status (attended, confirmed, cancelled)
 * @access  Authenticated (Staff / Admin)
 */
router.patch('/registrations/:id/status', eventController.updateRegistrationStatus.bind(eventController));

// ==========================================
// Event Core Endpoints
// ==========================================

/**
 * @route   GET /api/v1/events
 * @desc    Retrieve events with search, category/date filtering, pagination, and stats
 * @access  Authenticated
 */
router.get('/', eventController.getEvents.bind(eventController));

/**
 * @route   GET /api/v1/events/:id
 * @desc    Get single event details with user registration status
 * @access  Authenticated
 */
router.get('/:id', eventController.getEventById.bind(eventController));

/**
 * @route   POST /api/v1/events
 * @desc    Create a new school event
 * @access  Authenticated (Staff / Admin)
 */
router.post('/', eventController.createEvent.bind(eventController));

/**
 * @route   PUT /api/v1/events/:id
 * @desc    Update an existing event
 * @access  Authenticated (Organizer / Admin)
 */
router.put('/:id', eventController.updateEvent.bind(eventController));

/**
 * @route   POST /api/v1/events/:id/cancel
 * @desc    Cancel an event and broadcast alerts
 * @access  Authenticated (Organizer / Admin)
 */
router.post('/:id/cancel', eventController.cancelEvent.bind(eventController));

/**
 * @route   DELETE /api/v1/events/:id
 * @desc    Soft delete an event
 * @access  Authenticated (Organizer / Admin)
 */
router.delete('/:id', eventController.deleteEvent.bind(eventController));

/**
 * @route   POST /api/v1/events/:id/register
 * @desc    Register for an event
 * @access  Authenticated
 */
router.post('/:id/register', eventController.registerForEvent.bind(eventController));

/**
 * @route   GET /api/v1/events/:id/registrations
 * @desc    Get all attendees registered for an event
 * @access  Authenticated (Organizer / Admin)
 */
router.get('/:id/registrations', eventController.getEventRegistrations.bind(eventController));

export const eventRoutes = router;
