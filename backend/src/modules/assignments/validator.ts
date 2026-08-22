/**
 * @file Assignments Validators
 */
import { Request, Response, NextFunction } from 'express';

export const validateCreateAssignment = (req: Request, res: Response, next: NextFunction) => {
  const { title, classId, subjectId, dueDate } = req.body;
  const errors = [];
  if (!title) errors.push({ field: 'title', message: 'Title is required' });
  if (!classId) errors.push({ field: 'classId', message: 'Class is required' });
  if (!subjectId) errors.push({ field: 'subjectId', message: 'Subject is required' });
  if (!dueDate || isNaN(Date.parse(dueDate))) errors.push({ field: 'dueDate', message: 'Valid due date is required' });
  
  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }
  next();
};

export const validateEvaluateSubmission = (req: Request, res: Response, next: NextFunction) => {
  const { marks, grade } = req.body;
  if (marks === undefined && !grade) {
    return res.status(400).json({ error: { message: 'Marks or grade must be provided for evaluation' } });
  }
  next();
};
