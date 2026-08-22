/**
 * @file Assignments Controller
 */
import { Request, Response, NextFunction } from 'express';
import { assignmentsService } from './service.js';

export const createAssignment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const assignment = await assignmentsService.createAssignment(req.body, user);
    res.status(201).json({ data: assignment });
  } catch (err) {
    next(err);
  }
};

export const getAssignments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const query = req.query;
    let assignments = [];
    
    if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER' || user.roleCode === 'TEACHER') {
      assignments = await assignmentsService.getTeacherAssignments(user.userId, query);
    } else if (user.roleCode === 'STUDENT') {
      const { StructureRepository } = await import('../structure/repository.js');
      const struct = (StructureRepository as any).getInstance();
      const student = (await struct.getStudentByUserId(user.userId)) || (await struct.getStudentById(user.userId));
      if (!student) return res.status(404).json({ error: { message: 'Student profile not found' } });
      assignments = await assignmentsService.getStudentAssignments(student.id, query);
    } else if (user.roleCode === 'PARENT') {
      const { StructureRepository } = await import('../structure/repository.js');
      const struct = (StructureRepository as any).getInstance();
      const parent = (await struct.getParentByUserId(user.userId)) || (await struct.getParentById(user.userId));
      if (!parent) return res.status(404).json({ error: { message: 'Parent profile not found' } });
      assignments = await assignmentsService.getParentAssignments(parent.id, query);
    } else {
      // Admins get all
      assignments = await assignmentsService.getTeacherAssignments('', query);
    }
    
    res.json({ data: assignments, meta: { total: assignments.length } });
  } catch (err) {
    next(err);
  }
};

export const getAssignmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // For now, return without extra authorization checks
    const asg = await assignmentsService.getAssignmentById(req.params.id);
    res.json({ data: asg });
  } catch (err) {
    next(err);
  }
};

export const getSubmissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const subs = await assignmentsService.getAssignmentSubmissions(req.params.id, user);
    res.json({ data: subs, meta: { total: subs.length } });
  } catch (err) {
    next(err);
  }
};

export const submitAssignment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (user.roleCode !== 'STUDENT') {
      return res.status(403).json({ error: { message: 'Only students can submit assignments' } });
    }
    
    const { StructureRepository } = await import('../structure/repository.js');
    const struct = (StructureRepository as any).getInstance();
    const student = (await struct.getStudentByUserId(user.userId)) || (await struct.getStudentById(user.userId));
    if (!student) return res.status(404).json({ error: { message: 'Student profile not found' } });
    
    const submission = await assignmentsService.submitAssignment(req.params.id, student.id, req.body);
    res.status(201).json({ data: submission });
  } catch (err) {
    next(err);
  }
};

export const evaluateSubmission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const evaluated = await assignmentsService.evaluateSubmission(req.params.subId, user, req.body);
    res.json({ data: evaluated });
  } catch (err) {
    next(err);
  }
};
