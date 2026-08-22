/**
 * @file Classroom Notes Validators
 */
import { Request, Response, NextFunction } from 'express';

export const validateCreateNote = (req: Request, res: Response, next: NextFunction) => {
  const { title, classId, subjectId, date } = req.body;
  const errors: { field: string; message: string }[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Note title is required' });
  }
  if (!classId) errors.push({ field: 'classId', message: 'Class selection is required' });
  if (!subjectId) errors.push({ field: 'subjectId', message: 'Subject selection is required' });
  if (!date || isNaN(Date.parse(date))) {
    errors.push({ field: 'date', message: 'Valid date is required' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }

  next();
};

export const validateUpdateNote = (req: Request, res: Response, next: NextFunction) => {
  const { title, date } = req.body;
  const errors: { field: string; message: string }[] = [];

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    errors.push({ field: 'title', message: 'Note title cannot be empty' });
  }
  if (date !== undefined && isNaN(Date.parse(date))) {
    errors.push({ field: 'date', message: 'Valid date is required' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }

  next();
};
