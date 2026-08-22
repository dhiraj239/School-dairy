/**
 * @file Resource-Level Access & Scope Boundary Middleware
 * @module @school-diary/backend/middleware/resourceAccess
 * @description Enforces contextual resource-level access boundaries (PRD Section 13 & Section 88 Business Rules 1, 2, 3, 4).
 */

import { Request, Response, NextFunction } from 'express';
import { rbacRepository } from '../modules/rbac/repository.js';
import { rbacService } from '../modules/rbac/service.js';

/**
 * Middleware: Enforces Section 88 Rule 3 (Parent Ward Isolation) & Rule 4 (Student Self Isolation)
 * Validates that requested studentId in params/body belongs to parent's linked wards,
 * or equals the student's own ID if authenticated as a student.
 */
export function enforceStudentOrWardScope(paramName = 'studentId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
        meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    // Super Admin & School Admin have global access across all students
    if (roleCode === 'SUPER_ADMIN' || roleCode === 'SCHOOL_ADMIN') {
      return next();
    }

    // Resolve target student ID from req.params, req.body, or req.query
    const targetStudentId = req.params[paramName] || req.body[paramName] || (req.query[paramName] as string);

    if (!targetStudentId) {
      // If no explicit studentId provided in query/param, proceed or let handler filter by user context
      return next();
    }

    // 1. Parent checking ward
    if (roleCode === 'PARENT') {
      const isLinked = rbacRepository.isParentLinkedToWard(userId, targetStudentId);
      if (!isLinked) {
        rbacService.logDenial({
          userId,
          userEmail: email,
          roleCode,
          ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
          userAgent: req.headers['user-agent'] || 'Unknown',
          attemptedUrl: req.originalUrl || req.url,
          httpMethod: req.method,
          resourceType: 'STUDENT_WARD',
          resourceId: targetStudentId,
          denialReason: `Parent [${userId}] is not linked as guardian for student [${targetStudentId}]`,
          businessRule: 'Section 88 Rule 3: Parents can only access records of their linked children.',
        });

        res.status(403).json({
          success: false,
          statusCode: 403,
          error: {
            code: 'FORBIDDEN_RESOURCE_SCOPE',
            message: 'Access Denied: You are not authorized to view or modify records for this student.',
          },
          meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
        });
        return;
      }
      return next();
    }

    // 2. Student checking own record
    if (roleCode === 'STUDENT') {
      if (targetStudentId !== userId) {
        rbacService.logDenial({
          userId,
          userEmail: email,
          roleCode,
          ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
          userAgent: req.headers['user-agent'] || 'Unknown',
          attemptedUrl: req.originalUrl || req.url,
          httpMethod: req.method,
          resourceType: 'STUDENT_SELF',
          resourceId: targetStudentId,
          denialReason: `Student [${userId}] attempted to access other student data [${targetStudentId}]`,
          businessRule: 'Section 88 Rule 4: Students can only view their own personal academic records.',
        });

        res.status(403).json({
          success: false,
          statusCode: 403,
          error: {
            code: 'FORBIDDEN_RESOURCE_SCOPE',
            message: 'Access Denied: Students are strictly restricted to their own academic records.',
          },
          meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
        });
        return;
      }
      return next();
    }

    // 3. Teachers & Others
    next();
  };
}

/**
 * Middleware: Enforces Section 88 Rule 1 (Class Teacher Scope)
 * Verifies that the Class Teacher is specifically designated as coordinator for the sectionId.
 */
export function enforceClassTeacherSectionScope(paramName = 'sectionId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
        meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    // Super Admin & School Admin have global authority
    if (roleCode === 'SUPER_ADMIN' || roleCode === 'SCHOOL_ADMIN') {
      return next();
    }

    if (roleCode === 'CLASS_TEACHER') {
      const sectionId = req.params[paramName] || req.body[paramName] || (req.query[paramName] as string);
      if (sectionId) {
        const isAssigned = rbacRepository.isClassTeacherForSection(userId, sectionId);
        if (!isAssigned) {
          rbacService.logDenial({
            userId,
            userEmail: email,
            roleCode,
            ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
            userAgent: req.headers['user-agent'] || 'Unknown',
            attemptedUrl: req.originalUrl || req.url,
            httpMethod: req.method,
            resourceType: 'SECTION_COORDINATION',
            resourceId: sectionId,
            denialReason: `Class Teacher [${userId}] is not the designated coordinator for section [${sectionId}]`,
            businessRule: 'Section 88 Rule 1: Class teachers can only manage designated classes/sections.',
          });

          res.status(403).json({
            success: false,
            statusCode: 403,
            error: {
              code: 'FORBIDDEN_RESOURCE_SCOPE',
              message: 'Access Denied: You are not assigned as the Class Teacher for this section.',
            },
            meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
          });
          return;
        }
      }
    }

    next();
  };
}

/**
 * Middleware: Enforces Section 88 Rule 2 (Subject Teacher Scope)
 * Verifies that the Subject Teacher is assigned to teach the course in the given section.
 */
export function enforceSubjectTeacherScope(sectionParam = 'sectionId', subjectParam = 'subjectId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        statusCode: 401,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
        meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
      });
      return;
    }

    const { roleCode, userId, email } = req.user;

    // Super Admin & School Admin have global authority
    if (roleCode === 'SUPER_ADMIN' || roleCode === 'SCHOOL_ADMIN') {
      return next();
    }

    if (roleCode === 'SUBJECT_TEACHER') {
      const sectionId = req.params[sectionParam] || req.body[sectionParam] || (req.query[sectionParam] as string);
      const subjectId = req.params[subjectParam] || req.body[subjectParam] || (req.query[subjectParam] as string);

      if (sectionId) {
        const isAssigned = rbacRepository.isSubjectTeacherForSection(userId, sectionId, subjectId);
        if (!isAssigned) {
          rbacService.logDenial({
            userId,
            userEmail: email,
            roleCode,
            ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
            userAgent: req.headers['user-agent'] || 'Unknown',
            attemptedUrl: req.originalUrl || req.url,
            httpMethod: req.method,
            resourceType: 'SUBJECT_TEACHER_ASSIGNMENT',
            resourceId: `${sectionId}:${subjectId || 'any'}`,
            denialReason: `Subject Teacher [${userId}] is not assigned to course [${subjectId || 'all'}] in section [${sectionId}]`,
            businessRule: 'Section 88 Rule 2: Subject teachers can only post diary/homework for assigned classes.',
          });

          res.status(403).json({
            success: false,
            statusCode: 403,
            error: {
              code: 'FORBIDDEN_RESOURCE_SCOPE',
              message: 'Access Denied: You are not assigned to teach this subject in this section.',
            },
            meta: { timestamp: new Date().toISOString(), requestId: `req-${Math.random().toString(36).substring(2, 9)}` },
          });
          return;
        }
      }
    }

    next();
  };
}
