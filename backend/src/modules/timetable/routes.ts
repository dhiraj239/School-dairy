import { Router } from 'express';
import { getTimetable, createTimetableEntry, updateTimetableEntry, deleteTimetableEntry } from './controller.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

router.get('/', getTimetable);
router.post('/', createTimetableEntry);
router.put('/:id', updateTimetableEntry);
router.delete('/:id', deleteTimetableEntry);

export { router as timetableRoutes };
