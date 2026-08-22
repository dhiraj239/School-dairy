import { Request, Response, NextFunction } from 'express';
import { timetableService } from './service.js';

export const getTimetable = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entries = await timetableService.getTimetable(req.query, (req as any).user);
    res.json({ data: entries, meta: { total: entries.length } });
  } catch (err) {
    next(err);
  }
};

export const createTimetableEntry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entry = await timetableService.createTimetableEntry(req.body, (req as any).user);
    res.status(201).json({ data: entry });
  } catch (err) {
    next(err);
  }
};

export const updateTimetableEntry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entry = await timetableService.updateTimetableEntry(req.params.id, req.body, (req as any).user);
    res.json({ data: entry });
  } catch (err) {
    next(err);
  }
};

export const deleteTimetableEntry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await timetableService.deleteTimetableEntry(req.params.id, (req as any).user);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
