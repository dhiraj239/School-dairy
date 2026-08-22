/**
 * @file Classroom Notes Controller
 */
import { Request, Response, NextFunction } from 'express';
import { notesService } from './service.js';

const isTeacherOrAdmin = (role: string) => {
  return ['CLASS_TEACHER', 'SUBJECT_TEACHER', 'SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(role);
};

export const createNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!isTeacherOrAdmin(user.roleCode)) {
      return res.status(403).json({ error: { message: 'Only teachers can create notes.' } });
    }

    const note = await notesService.createNote(req.body, user);
    res.status(201).json({ data: note });
  } catch (err) {
    next(err);
  }
};

export const updateNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const note = await notesService.updateNote(req.params.id, req.body, user);
    res.json({ data: note });
  } catch (err) {
    next(err);
  }
};

export const deleteNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    await notesService.deleteNote(req.params.id, user);
    res.json({ data: { success: true } });
  } catch (err) {
    next(err);
  }
};

export const getNotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const query = req.query as any;
    let notes = [];

    if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') {
      notes = await notesService.getTeacherNotes(user.userId, query);
    } else if (user.roleCode === 'STUDENT') {
      // Find student profile by user ID
      // For now, assuming student userId maps directly or can be used
      const { StructureRepository } = await import('../structure/repository.js');
      const student = await (StructureRepository as any).getInstance().getStudentByUserId(user.userId);
      if (!student) {
        return res.status(404).json({ error: { message: 'Student profile not found' } });
      }
      notes = await notesService.getStudentNotes(student.id, query);
    } else if (user.roleCode === 'PARENT') {
      const { StructureRepository } = await import('../structure/repository.js');
      const parent = await (StructureRepository as any).getInstance().getParentByUserId(user.userId);
      if (!parent) {
        return res.status(404).json({ error: { message: 'Parent profile not found' } });
      }
      notes = await notesService.getParentNotes(parent.id, query);
    } else if (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'SCHOOL_ADMIN') {
      // Admin sees all
      notes = await notesService.getTeacherNotes('', query); // Hack to get all notes or just use repository
      const { notesRepository } = await import('./repository.js');
      notes = await notesRepository.listNotes(query);
    }

    res.json({ data: notes, meta: { total: notes.length } });
  } catch (err) {
    next(err);
  }
};
