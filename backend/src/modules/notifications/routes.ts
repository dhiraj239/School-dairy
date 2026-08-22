/**
 * @file Notifications Routes
 */
import { Router } from 'express';
import { notificationController } from './controller.js';
import { authenticateToken } from '../../middleware/auth.js';

export const notificationRoutes = Router();

notificationRoutes.use(authenticateToken);

notificationRoutes.get('/', notificationController.getNotifications.bind(notificationController));
notificationRoutes.get('/unread-count', notificationController.getUnreadCount.bind(notificationController));
notificationRoutes.post('/mark-all-read', notificationController.markAllAsRead.bind(notificationController));
notificationRoutes.post('/:id/read', notificationController.markAsRead.bind(notificationController));

notificationRoutes.get('/preferences', notificationController.getPreferences.bind(notificationController));
notificationRoutes.put('/preferences', notificationController.updatePreferences.bind(notificationController));
