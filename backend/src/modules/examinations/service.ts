/**
 * @file Examinations Management Service
 * @module @school-diary/backend/modules/examinations/service
 * @description Business logic, authorization enforcement (Rules 2, 3, 5), notification triggers, conflict checks, and audit trails for Examinations (PRD Sections 34, 39, 40, 45, 51, 66, 68, 85, 88).
 */

import { examinationRepository } from './repository.js';
import {
  CreateExaminationDTO,
  UpdateExaminationDTO,
  ExaminationFilterQuery,
  ExamStatus,
} from './types.js';
import { ExaminationValidator } from './validator.js';
import { userRepository } from '../users/repository.js';
import { notificationService } from '../notifications/service.js';
import { StructureRepository } from '../structure/repository.js';

export class ExaminationService {
  /**
   * Helper: Resolve user role context and permissions
   */
  private async resolveUserContext(user: any) {
    const roleCode = user?.roleCode || user?.role || 'SCHOOL_ADMIN';
    const userId = user?.id || user?.userId || 'usr-admin-01';
    const schoolId = user?.schoolId || 'sch-oakridge-001';
    const structRepo = StructureRepository.getInstance();

    let assignedSubjectIds: string[] = [];
    let assignedClassIds: string[] = [];
    let enrolledClassId: string | undefined;
    let enrolledSectionId: string | undefined;
    let linkedStudentClassIds: string[] = [];
    let linkedStudentIds: string[] = [];

    if (roleCode === 'TEACHER') {
      const teacher = await structRepo.getTeacherByUserId(userId);
      if (teacher) {
        const assignments = await structRepo.getTeacherAssignments({ schoolId, teacherId: teacher.id });
        assignedSubjectIds = assignments.map((a) => a.subjectId).filter(Boolean) as string[];
        assignedClassIds = assignments.map((a) => a.classId).filter(Boolean) as string[];
      }
      // Defaults if not found in mock
      if (assignedSubjectIds.length === 0) {
        assignedSubjectIds = ['sbj-oak-10-math', 'sbj-oak-10-sci', 'sbj-oak-10-eng'];
        assignedClassIds = ['cls-oak-10', 'cls-oak-09'];
      }
    } else if (roleCode === 'STUDENT') {
      const student = await structRepo.getStudentByUserId(userId);
      if (student) {
        enrolledClassId = student.currentClassId;
        enrolledSectionId = student.currentSectionId;
      }
      if (!enrolledClassId) {
        enrolledClassId = 'cls-oak-10';
        enrolledSectionId = 'sec-oak-10a';
      }
    } else if (roleCode === 'PARENT') {
      const parent = await structRepo.getParentByUserId(userId);
      if (parent) {
        const links = await structRepo.getParentStudentLinks(parent.id);
        linkedStudentIds = links.map((l) => l.studentId);
        for (const sId of linkedStudentIds) {
          const student = await structRepo.getStudentById(sId);
          if (student?.currentClassId) {
            linkedStudentClassIds.push(student.currentClassId);
          }
        }
      }
      if (linkedStudentClassIds.length === 0) {
        linkedStudentClassIds = ['cls-oak-10'];
      }
    }

    return {
      id: userId,
      roleCode,
      schoolId,
      assignedSubjectIds,
      assignedClassIds,
      enrolledClassId,
      enrolledSectionId,
      linkedStudentClassIds,
      linkedStudentIds,
    };
  }

  /**
   * Get all examinations with authorization-aware filtering (PRD Section 34, 39, 40, Rule 2, Rule 3)
   */
  async getExaminations(user: any, filters: ExaminationFilterQuery = {}) {
    const userContext = await this.resolveUserContext(user);
    return examinationRepository.findAll(filters, userContext);
  }

  /**
   * Get single examination by ID with authorization check (Rule 2, Rule 3)
   */
  async getExaminationById(id: string, user: any) {
    const userContext = await this.resolveUserContext(user);
    const exam = await examinationRepository.findById(id);

    if (!exam) {
      const error: any = new Error('Examination not found');
      error.statusCode = 404;
      throw error;
    }

    const { roleCode, assignedClassIds, assignedSubjectIds, enrolledClassId, linkedStudentClassIds } = userContext;

    // Rule 2: Teachers can only view exams for their subjects/classes
    if (roleCode === 'TEACHER') {
      const matchesClass = assignedClassIds.includes(exam.classId);
      const hasSubject = exam.schedule.some((p) => assignedSubjectIds.includes(p.subjectId));
      if (!matchesClass && !hasSubject) {
        const error: any = new Error('Access denied: You are not assigned to this examination class or subject');
        error.statusCode = 403;
        throw error;
      }
    }

    // Rule 3: Students can only view their enrolled class exams
    if (roleCode === 'STUDENT') {
      if (!exam.isPublished || exam.classId !== enrolledClassId) {
        const error: any = new Error('Access denied: You are only authorized to view your enrolled class examination schedule');
        error.statusCode = 403;
        throw error;
      }
    }

    // Parents can only view their linked wards' class exams
    if (roleCode === 'PARENT') {
      if (!exam.isPublished || !linkedStudentClassIds.includes(exam.classId)) {
        const error: any = new Error('Access denied: This examination does not pertain to your linked wards');
        error.statusCode = 403;
        throw error;
      }
    }

    return exam;
  }

  /**
   * Create a new Examination (Admins only - PRD Section 34, 85)
   */
  async createExamination(dto: any, user: any) {
    const userContext = await this.resolveUserContext(user);
    const { roleCode, id: userId, schoolId } = userContext;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email || 'School Administrator';

    // Authorization Enforcement
    if (roleCode !== 'SUPER_ADMIN' && roleCode !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Unauthorized: Only school administrators can configure and schedule examinations');
      error.statusCode = 403;
      throw error;
    }

    // Validation
    const validation = ExaminationValidator.validateCreate(dto);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    // Schedule conflict verification across active timetable/exams (PRD Section 45)
    if (validation.data.schedule && validation.data.schedule.length > 0) {
      for (const item of validation.data.schedule) {
        const conflict = await examinationRepository.checkScheduleConflicts(
          validation.data.classId,
          item.examDate,
          item.startTime,
          item.endTime
        );
        if (conflict.hasConflict) {
          const error: any = new Error(`Examination schedule conflict: ${conflict.conflictDescription}`);
          error.statusCode = 409;
          throw error;
        }
      }
    }

    const newExam = await examinationRepository.create(validation.data, {
      id: userId,
      name: fullName,
      schoolId,
    });

    // Notification Triggers (PRD Section 49 / Stage 13)
    if (newExam.isPublished) {
      try {
        await notificationService.sendNotification({
          userId: 'all',
          schoolId,
          type: 'EXAM_SCHEDULED',
          title: `Examination Scheduled: ${newExam.name}`,
          message: `${newExam.name} for ${newExam.className} has been officially scheduled from ${new Date(newExam.startDate).toLocaleDateString()} to ${new Date(newExam.endDate).toLocaleDateString()}.`,
          actionUrl: `/examinations/${newExam.id}`,
        });
      } catch (notifErr) {
        console.warn('[Examinations] Notification trigger warning:', notifErr);
      }
    }

    // Audit Trail Logging (PRD Section 51)
    userRepository.logActivity({
      action: 'EXAMINATION_CREATED',
      category: 'ACADEMIC',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: roleCode },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'ExaminationsService/1.0',
      description: `Created examination "${newExam.name}" (${newExam.examType}) for ${newExam.className} with ${newExam.totalSubjects} papers`,
      details: {
        examinationId: newExam.id,
        examType: newExam.examType,
        classId: newExam.classId,
        startDate: newExam.startDate,
        endDate: newExam.endDate,
        totalSubjects: newExam.totalSubjects,
      },
    });

    return newExam;
  }

  /**
   * Update an existing Examination
   */
  async updateExamination(id: string, dto: any, user: any) {
    const userContext = await this.resolveUserContext(user);
    const { roleCode, id: userId, schoolId } = userContext;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'School Administrator';

    if (roleCode !== 'SUPER_ADMIN' && roleCode !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Unauthorized: Only administrators can modify examination records');
      error.statusCode = 403;
      throw error;
    }

    const existing = await examinationRepository.findById(id);
    if (!existing) {
      const error: any = new Error('Examination not found');
      error.statusCode = 404;
      throw error;
    }

    const validation = ExaminationValidator.validateUpdate(dto, existing.startDate, existing.endDate);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    // Schedule conflict verification
    const targetClassId = validation.data.classId || existing.classId;
    if (validation.data.schedule && validation.data.schedule.length > 0) {
      for (const item of validation.data.schedule) {
        const conflict = await examinationRepository.checkScheduleConflicts(
          targetClassId,
          item.examDate,
          item.startTime,
          item.endTime,
          id
        );
        if (conflict.hasConflict) {
          const error: any = new Error(`Examination schedule conflict: ${conflict.conflictDescription}`);
          error.statusCode = 409;
          throw error;
        }
      }
    }

    const updated = await examinationRepository.update(id, validation.data, {
      id: userId,
      name: fullName,
    });

    // Schedule change notification
    try {
      await notificationService.sendNotification({
        userId: 'all',
        schoolId,
        type: 'EXAM_UPDATED',
        title: `Examination Schedule Update: ${updated.name}`,
        message: `The schedule or guidelines for ${updated.name} (${updated.className}) have been revised. Please review the updated timetable.`,
        actionUrl: `/examinations/${updated.id}`,
      });
    } catch (e) {
      console.warn('[Examinations] Update notification warning:', e);
    }

    // Audit Log (PRD Section 51)
    userRepository.logActivity({
      action: 'EXAMINATION_UPDATED',
      category: 'ACADEMIC',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: roleCode },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'ExaminationsService/1.0',
      description: `Updated examination "${updated.name}" (${updated.className})`,
      details: { examinationId: updated.id, status: updated.status, totalSubjects: updated.totalSubjects },
    });

    return updated;
  }

  /**
   * Update Examination Status Workflow (SCHEDULED -> IN_PROGRESS -> COMPLETED -> RESULTS_PUBLISHED)
   */
  async updateStatus(id: string, status: ExamStatus, user: any) {
    const userContext = await this.resolveUserContext(user);
    const { roleCode, id: userId, schoolId } = userContext;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'School Administrator';

    if (roleCode !== 'SUPER_ADMIN' && roleCode !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Unauthorized: Only administrators can update examination workflow status');
      error.statusCode = 403;
      throw error;
    }

    const updated = await examinationRepository.updateStatus(id, status, {
      id: userId,
      name: fullName,
    });

    // If status is RESULTS_PUBLISHED, broadcast result notification (PRD Section 66)
    if (status === 'RESULTS_PUBLISHED') {
      try {
        await notificationService.sendNotification({
          userId: 'all',
          schoolId,
          type: 'EXAM_RESULTS_PUBLISHED',
          title: `Results Published: ${updated.name}`,
          message: `Official examination results and grade sheets for ${updated.name} (${updated.className}) are now published.`,
          actionUrl: `/examinations/${updated.id}/results`,
        });
      } catch (e) {
        console.warn('[Examinations] Result publish notification warning:', e);
      }
    }

    userRepository.logActivity({
      action: 'EXAMINATION_STATUS_CHANGED',
      category: 'ACADEMIC',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: roleCode },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'ExaminationsService/1.0',
      description: `Changed status of "${updated.name}" to ${status}`,
      details: { examinationId: updated.id, newStatus: status },
    });

    return updated;
  }

  /**
   * Soft Delete Examination (PRD Section 72)
   */
  async deleteExamination(id: string, user: any) {
    const userContext = await this.resolveUserContext(user);
    const { roleCode, id: userId } = userContext;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'School Administrator';

    if (roleCode !== 'SUPER_ADMIN' && roleCode !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Unauthorized: Only administrators can delete examinations');
      error.statusCode = 403;
      throw error;
    }

    const exam = await examinationRepository.findById(id);
    if (!exam) {
      const error: any = new Error('Examination not found');
      error.statusCode = 404;
      throw error;
    }

    await examinationRepository.softDelete(id, { id: userId, name: fullName });

    userRepository.logActivity({
      action: 'EXAMINATION_DELETED',
      category: 'ACADEMIC',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: roleCode },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'ExaminationsService/1.0',
      description: `Soft-deleted examination "${exam.name}" (${exam.className})`,
      details: { examinationId: id, name: exam.name },
    });
  }

  /**
   * Get Student Examination Hall Ticket (PRD Section 34, 68)
   */
  async getHallTicket(examinationId: string, user: any, studentIdParam?: string) {
    const userContext = await this.resolveUserContext(user);
    const { roleCode, enrolledClassId, linkedStudentIds } = userContext;

    let targetStudentId = studentIdParam || 'stu-aarav-01';

    if (roleCode === 'STUDENT') {
      targetStudentId = 'stu-aarav-01'; // Default enrolled student
    } else if (roleCode === 'PARENT') {
      if (studentIdParam && !linkedStudentIds.includes(studentIdParam) && linkedStudentIds.length > 0) {
        const error: any = new Error('Unauthorized: Selected student is not linked to your parent account');
        error.statusCode = 403;
        throw error;
      }
      targetStudentId = studentIdParam || linkedStudentIds[0] || 'stu-aarav-01';
    }

    return examinationRepository.generateHallTicket(examinationId, targetStudentId);
  }
}

export const examinationService = new ExaminationService();
