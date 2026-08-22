import { Router } from 'express';
import { messagingController } from './controller.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/groups', messagingController.getGroups);
router.post('/groups', messagingController.createGroup);
router.get('/groups/:id', messagingController.getGroupDetails);

router.post('/groups/:id/members', messagingController.addMember);
router.delete('/groups/:id/members/:userId', messagingController.removeMember);

router.get('/groups/:id/messages', messagingController.getMessages);
router.post('/groups/:id/messages', messagingController.sendMessage);
router.post('/groups/:id/messages/:messageId/read', messagingController.markMessageAsRead);

export const messagingRoutes = router;
