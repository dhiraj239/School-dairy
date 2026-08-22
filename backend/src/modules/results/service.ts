/**
 * @file Results Management Business Logic Service
 * @module @school-diary/backend/modules/results/service
 * @description Enforces RBAC Rules 2, 3, 5, Publication Transactions, Grading calculations, Notifications, and Audit Trails (PRD Sections 35, 45, 51, 66, 68, 85, 88).
 */

import { ResultRepository } from './repository.js';
import { ResultValidator } from './validator.js';
import {
  EnterMarksDTO,
  ResultFilterQuery,
  ResultStatus,
  SubjectResult,
  PaginatedResultsResponse,
  StudentExamReportCard,
  ResultStats,
} from './types.js';
import { StructureRepository } from '../structure/repository.js';
import { ExaminationRepository } from '../examinations/repository.js';
import { notificationService } from '../notifications/service.js';
import { UserRepository } from '../users/repository.js';

export interface ServiceContextUser {
  id: string;
  name?: string;
  email?: string;
  role: string;
  schoolId?: string;
}

export class ResultService {
  private static instance: ResultService;
  private resultRepo: ResultRepository;
  private structRepo: StructureRepository;
  private examRepo: ExaminationRepository;
  private userRepo: UserRepository;

  private constructor() {
    this.resultRepo = ResultRepository.getInstance();
    this.structRepo = StructureRepository.getInstance();
    this.examRepo = ExaminationRepository.getInstance();
    this.userRepo = UserRepository.getInstance();
  }

  public static getInstance(): ResultService {
    if (!ResultService.instance) {
      ResultService.instance = new ResultService();
    }
    return ResultService.instance;
  }

  /**
   * Helper: Resolve User Context and Role Constraints
   */
  private async resolveUserScope(user: ServiceContextUser) {
    const roleCode = (user.role || '').toUpperCase();
    const schoolId = user.schoolId || 'sch-oakridge-001';
    let assignedSubjectIds: string[] | undefined = undefined;
    let assignedClassIds: string[] | undefined = undefined;
    let linkedStudentIds: string[] | undefined = undefined;
    let studentProfileId: string | undefined = undefined;
    let studentClassId: string | undefined = undefined;

    if (roleCode === 'TEACHER') {
      let teacher = await this.structRepo.getTeacherByUserId(user.id);
      if (!teacher) {
        const teachers = await this.structRepo.getTeachers();
        teacher = teachers.find((t) => t.id === user.id || t.userId === user.id) || null;
      }
      if (teacher) {
        const assignments = await this.structRepo.getTeacherAssignments({ schoolId, teacherId: teacher.id });
        assignedSubjectIds = assignments.map((a) => a.subjectId).filter(Boolean) as string[];
        assignedClassIds = assignments.map((a) => a.classId).filter(Boolean) as string[];
      }
    } else if (roleCode === 'STUDENT') {
      let student = await this.structRepo.getStudentByUserId(user.id);
      if (!student) {
        const students = await this.structRepo.getStudents();
        student = students.find((s) => s.id === user.id || s.userId === user.id) || null;
      }
      if (student) {
        studentProfileId = student.id;
        studentClassId = student.currentClassId;
      } else {
        studentProfileId = user.id;
      }
    } else if (roleCode === 'PARENT') {
      let parent = await this.structRepo.getParentByUserId(user.id);
      if (!parent) {
        const parents = await this.structRepo.getParents();
        parent = parents.find((p) => p.id === user.id || p.userId === user.id) || null;
      }
      if (parent) {
        const links = await this.structRepo.getParentStudentLinks(parent.id);
        linkedStudentIds = links.map((l) => l.studentId);
      }
    }

    return {
      roleCode,
      schoolId,
      assignedSubjectIds,
      assignedClassIds,
      linkedStudentIds,
      studentProfileId,
      studentClassId,
    };
  }

  /**
   * Get Paginated Subject Results List with RBAC Scope Filtering
   */
  public async getResults(
    query: ResultFilterQuery,
    user: ServiceContextUser
  ): Promise<PaginatedResultsResponse> {
    const scope = await this.resolveUserScope(user);

    // Rule 2: If Teacher, restrict to assigned subjects and classes
    let allowedSubjectIds = scope.assignedSubjectIds;
    let allowedClassIds = scope.assignedClassIds;

    // Rule 3: If Student, restrict to their enrolled class and published results only
    let studentClassId = scope.studentClassId;
    if (scope.roleCode === 'STUDENT') {
      query.isPublished = true;
    }

    // If Parent, restrict to published results
    if (scope.roleCode === 'PARENT') {
      query.isPublished = true;
    }

    return this.resultRepo.getSubjectResults(
      query,
      allowedSubjectIds,
      allowedClassIds,
      studentClassId
    );
  }

  /**
   * Get Result by ID with RBAC verification
   */
  public async getResultById(id: string, user: ServiceContextUser): Promise<SubjectResult> {
    const result = await this.resultRepo.getResultById(id);
    if (!result) {
      const error: any = new Error('Subject result record not found.');
      error.statusCode = 404;
      throw error;
    }

    const scope = await this.resolveUserScope(user);

    // Rule 2: Teacher can only view assigned subjects
    if (scope.roleCode === 'TEACHER') {
      if (scope.assignedSubjectIds && !scope.assignedSubjectIds.includes(result.subjectId)) {
        const error: any = new Error('Rule 2 Violation: Teachers can only view results for their assigned subjects.');
        error.statusCode = 403;
        throw error;
      }
    }

    // Rule 3: Students / Parents can only view published results
    if (scope.roleCode === 'STUDENT' || scope.roleCode === 'PARENT') {
      if (!result.isPublished) {
        const error: any = new Error('Result has not been officially published yet.');
        error.statusCode = 403;
        throw error;
      }
    }

    return result;
  }

  /**
   * Enter or Update Marks for a Subject in an Examination
   * Enforces PRD Rule 2 (Teacher assignment) and Rule 5 (Published result modification protection)
   */
  public async enterMarks(dto: EnterMarksDTO, user: ServiceContextUser): Promise<SubjectResult> {
    const scope = await this.resolveUserScope(user);

    // Verify Examination existence and paper schedule
    const exam = await this.examRepo.findById(dto.examinationId);
    if (!exam) {
      const error: any = new Error(`Examination with ID "${dto.examinationId}" not found.`);
      error.statusCode = 404;
      throw error;
    }

    // Find the schedule paper item to get maxMarks & passingMarks
    const paper = exam.schedule.find((s) => s.subjectId === dto.subjectId);
    const maxMarks = paper ? paper.maxMarks : 100;
    const passingMarks = paper ? paper.passingMarks : Math.round(maxMarks * 0.33);

    // Rule 2 Enforcement: If user is TEACHER, verify subject assignment
    if (scope.roleCode === 'TEACHER') {
      const isAssigned = scope.assignedSubjectIds && scope.assignedSubjectIds.includes(dto.subjectId);
      if (!isAssigned) {
        const error: any = new Error(
          'Rule 2 Enforcement: Teachers are strictly authorized to enter marks only for their assigned subjects.'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    // Check existing result state
    const existing = await this.resultRepo.getResultByExamAndSubject(dto.examinationId, dto.subjectId, dto.classId);
    const isPublished = Boolean(existing && existing.isPublished);

    // Validate Input Payload
    const validation = ResultValidator.validateEnterMarks(dto, maxMarks, isPublished);
    if (!validation.isValid) {
      const error: any = new Error(`Marks validation error: ${validation.errors.join('; ')}`);
      error.statusCode = 400;
      error.details = validation.errors;
      throw error;
    }

    // Rule 5 Enforcement: Modifying published results requires ADMIN or authorized role with explicit reason
    if (isPublished) {
      const allowedRoles = ['ADMIN', 'SCHOOL_ADMIN', 'SUPER_ADMIN', 'PRINCIPAL'];
      if (!allowedRoles.includes(scope.roleCode)) {
        const error: any = new Error(
          'Rule 5 Enforcement: Published results cannot be modified by faculty directly. Administrative authorization with audit reasoning is strictly required.'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    const savedResult = await this.resultRepo.saveMarks(validation.data!, maxMarks, passingMarks, {
      id: user.id,
      name: user.name || user.email || 'Faculty',
      schoolId: scope.schoolId,
    });

    // PRD Section 51: Log Audit Activity
    this.userRepo.logActivity({
      action: isPublished ? 'RESULT_MODIFIED_AFTER_PUBLICATION' : 'MARKS_ENTERED',
      category: 'ACADEMIC',
      description: isPublished
        ? `Marks modified after publication for ${savedResult.subjectName} (${savedResult.className})`
        : `Marks recorded for ${savedResult.subjectName} (${savedResult.className})`,
      userAgent: 'Institutional Examination Engine',
      performedBy: {
        id: user.id,
        name: user.name || user.email || 'Faculty',
        email: user.email || 'user@oakridgeacademy.edu',
        role: scope.roleCode,
      },
      targetUserId: user.id,
      ipAddress: '127.0.0.1',
      details: {
        resultId: savedResult.id,
        examinationId: dto.examinationId,
        examinationName: exam.name,
        subjectId: dto.subjectId,
        subjectName: savedResult.subjectName,
        classId: dto.classId,
        className: savedResult.className,
        studentCount: savedResult.studentMarks.length,
        version: savedResult.version,
        isPublished,
        modificationReason: dto.modificationReason,
      },
    });

    return savedResult;
  }

  /**
   * Validate Results (Workflow Step 1: ENTERED -> VALIDATED) (PRD Section 66)
   */
  public async validateResult(id: string, user: ServiceContextUser): Promise<SubjectResult> {
    const result = await this.resultRepo.getResultById(id);
    if (!result) {
      const error: any = new Error('Subject result not found.');
      error.statusCode = 404;
      throw error;
    }

    // Verify status transition
    const transitionCheck = ResultValidator.validateStatusTransition(result.status, 'VALIDATED');
    if (!transitionCheck.isValid) {
      const error: any = new Error(transitionCheck.error);
      error.statusCode = 400;
      throw error;
    }

    // Completeness check: All students must have a score or be marked absent
    const incomplete = result.studentMarks.filter((m) => !m.isAbsent && m.marksObtained === null);
    if (incomplete.length > 0) {
      const error: any = new Error(
        `Data Integrity Check Failed: ${incomplete.length} student(s) have missing marks. All students must be evaluated or marked absent before validation.`
      );
      error.statusCode = 409;
      throw error;
    }

    const updated = await this.resultRepo.updateResultStatus(id, 'VALIDATED', {
      id: user.id,
      name: user.name || user.email || 'Admin',
    });

    this.userRepo.logActivity({
      action: 'RESULT_VALIDATED',
      category: 'ACADEMIC',
      description: `Results validated for ${result.subjectName} (${result.className})`,
      userAgent: 'Institutional Examination Engine',
      performedBy: {
        id: user.id,
        name: user.name || user.email || 'Admin',
        email: user.email || 'admin@oakridgeacademy.edu',
        role: user.role,
      },
      targetUserId: user.id,
      ipAddress: '127.0.0.1',
      details: {
        resultId: id,
        examinationName: result.examinationName,
        subjectName: result.subjectName,
        className: result.className,
      },
    });

    return updated!;
  }

  /**
   * Approve Results (Workflow Step 2: VALIDATED -> APPROVED) (PRD Section 66)
   */
  public async approveResult(id: string, user: ServiceContextUser): Promise<SubjectResult> {
    const result = await this.resultRepo.getResultById(id);
    if (!result) {
      const error: any = new Error('Subject result not found.');
      error.statusCode = 404;
      throw error;
    }

    const transitionCheck = ResultValidator.validateStatusTransition(result.status, 'APPROVED');
    if (!transitionCheck.isValid) {
      const error: any = new Error(transitionCheck.error);
      error.statusCode = 400;
      throw error;
    }

    const updated = await this.resultRepo.updateResultStatus(id, 'APPROVED', {
      id: user.id,
      name: user.name || user.email || 'Admin',
    });

    this.userRepo.logActivity({
      action: 'RESULT_APPROVED',
      category: 'ACADEMIC',
      description: `Results approved for release: ${result.subjectName} (${result.className})`,
      userAgent: 'Institutional Examination Engine',
      performedBy: {
        id: user.id,
        name: user.name || user.email || 'Admin',
        email: user.email || 'admin@oakridgeacademy.edu',
        role: user.role,
      },
      targetUserId: user.id,
      ipAddress: '127.0.0.1',
      details: {
        resultId: id,
        examinationName: result.examinationName,
        subjectName: result.subjectName,
        className: result.className,
      },
    });

    return updated!;
  }

  /**
   * Publish Results (Workflow Step 3: APPROVED -> PUBLISHED) (PRD Section 66)
   * Triggers Notifications (PRD Section 49) & logs Audit Event (PRD Section 51)
   */
  public async publishResult(id: string, user: ServiceContextUser): Promise<SubjectResult> {
    const result = await this.resultRepo.getResultById(id);
    if (!result) {
      const error: any = new Error('Subject result not found.');
      error.statusCode = 404;
      throw error;
    }

    const transitionCheck = ResultValidator.validateStatusTransition(result.status, 'PUBLISHED');
    if (!transitionCheck.isValid) {
      const error: any = new Error(transitionCheck.error);
      error.statusCode = 400;
      throw error;
    }

    const updated = await this.resultRepo.updateResultStatus(id, 'PUBLISHED', {
      id: user.id,
      name: user.name || user.email || 'Admin',
    });

    // Notification Triggers (PRD Section 49 & Section 66)
    try {
      await notificationService.sendNotification({
        userId: 'all',
        schoolId: result.schoolId,
        type: 'EXAM_RESULTS_PUBLISHED',
        title: `Results Published: ${result.subjectName} (${result.examinationName})`,
        message: `Official evaluation marks for ${result.subjectName} (${result.className}) have been approved and published. Students and parents may now view the performance report.`,
        actionUrl: `/results`,
      });
    } catch (notifErr) {
      console.warn('[Results] Notification broadcast warning:', notifErr);
    }

    this.userRepo.logActivity({
      action: 'RESULT_PUBLISHED',
      category: 'ACADEMIC',
      description: `Official results published for ${result.subjectName} (${result.className})`,
      userAgent: 'Institutional Examination Engine',
      performedBy: {
        id: user.id,
        name: user.name || user.email || 'Admin',
        email: user.email || 'admin@oakridgeacademy.edu',
        role: user.role,
      },
      targetUserId: user.id,
      ipAddress: '127.0.0.1',
      details: {
        resultId: id,
        examinationId: result.examinationId,
        examinationName: result.examinationName,
        subjectId: result.subjectId,
        subjectName: result.subjectName,
        className: result.className,
        evaluatedStudentsCount: result.evaluatedStudentsCount,
        averageMarks: result.averageMarks,
      },
    });

    return updated!;
  }

  /**
   * Get Student Marksheet / Grade Card for an Examination
   * Enforces PRD Rule 3 (Student isolation) and Parent ward linkages
   */
  public async getStudentReportCard(
    examinationId: string,
    studentId: string,
    user: ServiceContextUser
  ): Promise<StudentExamReportCard> {
    const scope = await this.resolveUserScope(user);

    // Rule 3: If Student, verify they are only requesting their own record
    if (scope.roleCode === 'STUDENT') {
      const isOwnProfile = scope.studentProfileId === studentId || user.id === studentId;
      if (!isOwnProfile) {
        const error: any = new Error(
          'Rule 3 Enforcement: Students are strictly restricted to accessing only their own academic results.'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    // If Parent, verify linked ward
    if (scope.roleCode === 'PARENT') {
      if (scope.linkedStudentIds && !scope.linkedStudentIds.includes(studentId)) {
        const error: any = new Error('Access Denied: Parents can only view results of their linked children.');
        error.statusCode = 403;
        throw error;
      }
    }

    const reportCard = await this.resultRepo.getStudentReportCard(examinationId, studentId);
    if (!reportCard) {
      const error: any = new Error('No results found for the specified student and examination.');
      error.statusCode = 404;
      throw error;
    }

    // Students & Parents can only see published report cards
    if ((scope.roleCode === 'STUDENT' || scope.roleCode === 'PARENT') && !reportCard.isPublished) {
      const error: any = new Error('The results for this examination have not been officially published yet.');
      error.statusCode = 403;
      throw error;
    }

    return reportCard;
  }

  /**
   * Get Full Results History / Transcript for a Student
   */
  public async getStudentResultsHistory(
    studentId: string,
    user: ServiceContextUser
  ): Promise<StudentExamReportCard[]> {
    const scope = await this.resolveUserScope(user);

    if (scope.roleCode === 'STUDENT') {
      const isOwnProfile = scope.studentProfileId === studentId || user.id === studentId;
      if (!isOwnProfile) {
        const error: any = new Error('Rule 3 Enforcement: Students can only view their own transcript history.');
        error.statusCode = 403;
        throw error;
      }
    }

    if (scope.roleCode === 'PARENT') {
      if (scope.linkedStudentIds && !scope.linkedStudentIds.includes(studentId)) {
        const error: any = new Error('Access Denied: Parents can only view results for their linked children.');
        error.statusCode = 403;
        throw error;
      }
    }

    return this.resultRepo.getStudentResultsHistory(studentId);
  }
}
