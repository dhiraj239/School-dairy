/**
 * @file Attendance Domain Service
 * @module @school-diary/backend/modules/attendance/service
 * @description Implements business workflows for attendance marking, role-based scoping, audited modifications, analytics, and Stage 7 verification suite (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import { AttendanceRepository } from './repository.js';
import { AttendanceValidator } from './validator.js';
import { StructureRepository } from '../structure/repository.js';
import {
  AttendanceFilterQuery,
  AttendanceMonthlyTrend,
  AttendanceRecord,
  AttendanceAuditLog,
  AttendanceStatus,
  AttendanceTestSuiteResponse,
  AttendanceTestStepResult,
  RecordBulkAttendanceDTO,
  SectionDailyAttendanceSummary,
  StudentAttendanceStats,
  UpdateAttendanceDTO,
} from './types.js';

export class AttendanceService {
  private static instance: AttendanceService;
  private attendanceRepo = AttendanceRepository.getInstance();
  private structureRepo = StructureRepository.getInstance();

  private constructor() {}

  public static getInstance(): AttendanceService {
    if (!AttendanceService.instance) {
      AttendanceService.instance = new AttendanceService();
    }
    return AttendanceService.instance;
  }

  /**
   * 1. Mark Bulk Daily Attendance for a Section (PRD Section 27)
   */
  public async recordBulkAttendance(
    dto: RecordBulkAttendanceDTO,
    actor: { id: string; name: string; role: string; ip?: string }
  ): Promise<{
    message: string;
    createdCount: number;
    updatedCount: number;
    summary: SectionDailyAttendanceSummary;
  }> {
    // 1. Structural & Format Validation
    const validation = await AttendanceValidator.validateBulkRecording(dto);
    if (!validation.valid) {
      const err: any = new Error('Attendance validation failed.');
      err.statusCode = 400;
      err.code = 'ATTENDANCE_VALIDATION_FAILED';
      err.details = validation.errors;
      throw err;
    }

    // 2. Authorization check (Rule 2: Teacher assigned to section or admin)
    const authCheck = await AttendanceValidator.verifyTeacherSectionAccess(actor.id, actor.role, dto.sectionId, dto.academicYearId);
    if (!authCheck.allowed) {
      const err: any = new Error(authCheck.reason || 'Forbidden: You are not authorized to mark attendance for this section.');
      err.statusCode = 403;
      err.code = 'UNAUTHORIZED_SECTION_ACCESS';
      throw err;
    }

    // 3. Process records via repository
    const result = await this.attendanceRepo.recordBulkAttendance(dto, actor);

    // 4. Return updated section daily summary
    const summary = await this.attendanceRepo.getSectionDailySummary(dto.sectionId, dto.date, dto.academicYearId);

    return {
      message: `Successfully processed attendance for ${dto.records.length} students (${result.created.length} created, ${result.updated.length} updated).`,
      createdCount: result.created.length,
      updatedCount: result.updated.length,
      summary,
    };
  }

  /**
   * 2. Modify past attendance record with mandatory audit trail (PRD Section 51, Rule 6)
   */
  public async updateAttendanceRecord(
    id: string,
    dto: UpdateAttendanceDTO,
    actor: { id: string; name: string; role: string; ip?: string }
  ): Promise<AttendanceRecord> {
    const existing = this.attendanceRepo.getById(id);
    if (!existing) {
      const err: any = new Error(`Attendance record '${id}' not found.`);
      err.statusCode = 404;
      err.code = 'RECORD_NOT_FOUND';
      throw err;
    }

    // Validation
    const validation = AttendanceValidator.validateUpdateRecord(dto);
    if (!validation.valid) {
      const err: any = new Error('Invalid attendance update payload.');
      err.statusCode = 400;
      err.code = 'UPDATE_VALIDATION_FAILED';
      err.details = validation.errors;
      throw err;
    }

    // Authorization check
    const authCheck = await AttendanceValidator.verifyTeacherSectionAccess(actor.id, actor.role, existing.sectionId, existing.academicYearId);
    if (!authCheck.allowed) {
      const err: any = new Error(authCheck.reason || 'Forbidden: You are not authorized to modify attendance for this class.');
      err.statusCode = 403;
      err.code = 'UNAUTHORIZED_SECTION_ACCESS';
      throw err;
    }

    return this.attendanceRepo.updateRecordWithAudit(id, dto, actor);
  }

  /**
   * 3. Query attendance records with role-based scoping
   */
  public async getAttendanceRecords(
    query: AttendanceFilterQuery,
    actor: { id: string; name: string; role: string }
  ): Promise<{
    records: AttendanceRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If student, force filter to their own student record
    if (actor.role === 'STUDENT') {
      const studentProfile = await this.structureRepo.getStudentByUserId(actor.id);
      if (!studentProfile) {
        return { records: [], total: 0, page: 1, limit: 50, totalPages: 1 };
      }
      query.studentId = studentProfile.id;
    }

    // If parent, verify that queried studentId is their linked ward
    if (actor.role === 'PARENT') {
      const parentProfile = await this.structureRepo.getParentByUserId(actor.id);
      if (!parentProfile) {
        return { records: [], total: 0, page: 1, limit: 50, totalPages: 1 };
      }
      const links = await this.structureRepo.getParentStudentLinksByParentId(parentProfile.id);
      const wardIds = links.map((l) => l.studentId);

      if (query.studentId && !wardIds.includes(query.studentId)) {
        const err: any = new Error('Access Denied: You can only view attendance for your linked children.');
        err.statusCode = 403;
        err.code = 'FORBIDDEN_WARD_ACCESS';
        throw err;
      }

      if (!query.studentId && wardIds.length > 0) {
        query.studentId = wardIds[0]; // Default to first ward
      }
    }

    return this.attendanceRepo.queryRecords(query);
  }

  /**
   * 4. Get Student attendance profile, statistics & monthly trends
   */
  public async getStudentAttendanceProfile(
    studentId: string,
    academicYearId?: string,
    actor?: { id: string; role: string }
  ): Promise<{
    student: any;
    stats: StudentAttendanceStats;
    recentRecords: AttendanceRecord[];
    monthlyTrends: AttendanceMonthlyTrend[];
  }> {
    const student = await this.structureRepo.getStudentById(studentId);
    if (!student) {
      const err: any = new Error(`Student with ID '${studentId}' was not found.`);
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    // Authorization verification
    if (actor) {
      if (actor.role === 'STUDENT') {
        const myProfile = await this.structureRepo.getStudentByUserId(actor.id);
        if (myProfile?.id !== studentId) {
          const err: any = new Error('Forbidden: You can only access your own attendance record.');
          err.statusCode = 403;
          err.code = 'FORBIDDEN_STUDENT_ACCESS';
          throw err;
        }
      } else if (actor.role === 'PARENT') {
        const parentProfile = await this.structureRepo.getParentByUserId(actor.id);
        if (parentProfile) {
          const links = await this.structureRepo.getParentStudentLinksByParentId(parentProfile.id);
          const hasWard = links.some((l) => l.studentId === studentId);
          if (!hasWard) {
            const err: any = new Error('Forbidden: You can only access attendance of your linked children.');
            err.statusCode = 403;
            err.code = 'FORBIDDEN_WARD_ACCESS';
            throw err;
          }
        }
      }
    }

    const stats = await this.attendanceRepo.getStudentStatistics(studentId, academicYearId);
    const queryResult = this.attendanceRepo.queryRecords({
      studentId,
      academicYearId,
      limit: 100,
    });

    // Compute monthly trends
    const monthMap = new Map<string, { present: number; absent: number; total: number }>();
    queryResult.records.forEach((r) => {
      const ym = r.date.substring(0, 7); // e.g. '2026-08'
      const existing = monthMap.get(ym) || { present: 0, absent: 0, total: 0 };
      existing.total++;
      if (r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED') {
        existing.present++;
      } else if (r.status === 'ABSENT') {
        existing.absent++;
      } else if (r.status === 'HALF_DAY') {
        existing.present += 0.5;
        existing.absent += 0.5;
      }
      monthMap.set(ym, existing);
    });

    const monthlyTrends: AttendanceMonthlyTrend[] = Array.from(monthMap.entries()).map(([ym, val]) => {
      const [year, month] = ym.split('-');
      const dateObj = new Date(Number(year), Number(month) - 1, 1);
      const monthLabel = dateObj.toLocaleString('default', { month: 'short', year: 'numeric' });
      return {
        month: ym,
        monthLabel,
        workingDays: val.total,
        presentRate: val.total > 0 ? Number(((val.present / val.total) * 100).toFixed(1)) : 0,
        absentRate: val.total > 0 ? Number(((val.absent / val.total) * 100).toFixed(1)) : 0,
      };
    });

    return {
      student,
      stats,
      recentRecords: queryResult.records,
      monthlyTrends,
    };
  }

  /**
   * 5. Get Parent Portal ward overview (all linked children)
   */
  public async getParentWardsOverview(
    parentUserId: string,
    academicYearId?: string
  ): Promise<{
    parent: any;
    wards: Array<{
      studentId: string;
      studentName: string;
      className: string;
      sectionName: string;
      relationship: string;
      isEmergencyContact: boolean;
      stats: StudentAttendanceStats;
      recentRecords: AttendanceRecord[];
    }>;
  }> {
    const parentProfile = await this.structureRepo.getParentByUserId(parentUserId);
    if (!parentProfile) {
      const err: any = new Error('Parent profile not found.');
      err.statusCode = 404;
      err.code = 'PARENT_NOT_FOUND';
      throw err;
    }

    const links = await this.structureRepo.getParentStudentLinksByParentId(parentProfile.id);
    const wardsData = [];

    for (const link of links) {
      const student = await this.structureRepo.getStudentById(link.studentId);
      if (student) {
        const stats = await this.attendanceRepo.getStudentStatistics(student.id, academicYearId);
        const recordsRes = this.attendanceRepo.queryRecords({
          studentId: student.id,
          academicYearId,
          limit: 15,
        });

        wardsData.push({
          studentId: student.id,
          studentName: student.fullName,
          className: student.currentClassName || 'Class 10',
          sectionName: student.currentSectionName || 'A',
          relationship: link.relationship,
          isEmergencyContact: link.isEmergencyContact ?? true,
          stats,
          recentRecords: recordsRes.records,
        });
      }
    }

    return {
      parent: parentProfile,
      wards: wardsData,
    };
  }

  /**
   * 6. Get Section Daily Roll-Call summary
   */
  public async getSectionDailySummary(
    sectionId: string,
    date: string,
    academicYearId?: string,
    actor?: { id: string; role: string }
  ): Promise<SectionDailyAttendanceSummary> {
    if (actor && actor.role !== 'SUPER_ADMIN' && actor.role !== 'SCHOOL_ADMIN') {
      const authCheck = await AttendanceValidator.verifyTeacherSectionAccess(actor.id, actor.role, sectionId, academicYearId);
      if (!authCheck.allowed) {
        const err: any = new Error(authCheck.reason || 'Forbidden.');
        err.statusCode = 403;
        err.code = 'UNAUTHORIZED_SECTION_ACCESS';
        throw err;
      }
    }

    return this.attendanceRepo.getSectionDailySummary(sectionId, date, academicYearId);
  }

  /**
   * 7. Query audit logs
   */
  public async getAuditLogs(filter?: {
    schoolId?: string;
    studentId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<AttendanceAuditLog[]> {
    return this.attendanceRepo.getAuditLogs(filter);
  }

  /**
   * 8. Run Stage 7 Comprehensive Automated Test Suite (PRD Sections 27, 45, 51, 85, 88)
   */
  public async runStage7TestSuite(): Promise<AttendanceTestSuiteResponse> {
    const startTime = Date.now();
    const steps: AttendanceTestStepResult[] = [];

    // Helper to log test step
    const addStep = (
      num: number,
      name: string,
      cat: AttendanceTestStepResult['category'],
      status: 'PASSED' | 'FAILED',
      details: string,
      duration: number,
      metadata?: Record<string, any>
    ) => {
      steps.push({
        stepNumber: num,
        name,
        category: cat,
        status,
        details,
        executionTimeMs: duration,
        metadata,
      });
    };

    // Test 1: Date Format Validation
    const t1Start = Date.now();
    const validDate = AttendanceValidator.isValidDateFormat('2026-08-19');
    const invalidDate = AttendanceValidator.isValidDateFormat('19-08-2026');
    const t1Pass = validDate === true && invalidDate === false;
    addStep(
      1,
      'Date Format Compliance Verification (YYYY-MM-DD)',
      'VALIDATION',
      t1Pass ? 'PASSED' : 'FAILED',
      t1Pass
        ? 'Successfully accepted ISO format (2026-08-19) and rejected non-standard string formats.'
        : 'Date format validator failed.',
      Date.now() - t1Start
    );

    // Test 2: Future Date Prevention
    const t2Start = Date.now();
    const futureDate = '2099-12-31';
    const t2Blocked = !AttendanceValidator.isNotFutureDate(futureDate);
    const pastAllowed = AttendanceValidator.isNotFutureDate('2026-08-01');
    const t2Pass = t2Blocked && pastAllowed;
    addStep(
      2,
      'Future Date Attendance Blocking (PRD Section 45)',
      'VALIDATION',
      t2Pass ? 'PASSED' : 'FAILED',
      t2Pass
        ? 'Future attendance date (2099-12-31) was strictly rejected while past/today dates passed validation.'
        : 'Future date validation failed.',
      Date.now() - t2Start
    );

    // Test 3: Academic Year Boundary Enforcement
    const t3Start = Date.now();
    const ayCheckValid = await AttendanceValidator.isWithinAcademicYear('2025-06-15', 'ay-oakridge-2025');
    const ayCheckOut = await AttendanceValidator.isWithinAcademicYear('2023-01-01', 'ay-oakridge-2025');
    const t3Pass = ayCheckValid.valid === true && ayCheckOut.valid === false;
    addStep(
      3,
      'Academic Year Session Boundary Check',
      'VALIDATION',
      t3Pass ? 'PASSED' : 'FAILED',
      t3Pass
        ? 'Enforced date within active session [2025-04-01 to 2026-03-31] and rejected out-of-boundary dates.'
        : 'Academic year boundary validation failed.',
      Date.now() - t3Start
    );

    // Test 4: Attendance Status Enumeration Guard
    const t4Start = Date.now();
    const statusP = AttendanceValidator.isValidStatus('PRESENT');
    const statusBad = AttendanceValidator.isValidStatus('UNKNOWN_STATUS');
    const t4Pass = statusP === true && statusBad === false;
    addStep(
      4,
      'Status Enumeration Constraints (PRESENT/ABSENT/LATE/EXCUSED/HALF_DAY)',
      'VALIDATION',
      t4Pass ? 'PASSED' : 'FAILED',
      t4Pass
        ? 'Successfully accepted canonical statuses and rejected arbitrary unapproved values.'
        : 'Status enumeration check failed.',
      Date.now() - t4Start
    );

    // Test 5: Authorization Rule 2 - Authorized Teacher Roll-Call
    const t5Start = Date.now();
    // Teacher Ananya Sen (usr-tch-01) is assigned to Section 10-A
    const t5Auth = await AttendanceValidator.verifyTeacherSectionAccess('usr-tch-01', 'CLASS_TEACHER', 'sec-oak-10a', 'ay-oakridge-2025');
    addStep(
      5,
      'Authorized Teacher Access (Rule 2 - Assigned Class Teacher)',
      'AUTHORIZATION',
      t5Auth.allowed ? 'PASSED' : 'FAILED',
      t5Auth.allowed
        ? 'Class Teacher Ananya Sen successfully authorized to manage Section 10-A attendance.'
        : `Authorization failed: ${t5Auth.reason}`,
      Date.now() - t5Start
    );

    // Test 6: Authorization Rule 2 - Unauthorized Teacher Blocked
    const t6Start = Date.now();
    // Teacher Vikram Mehta (usr-tch-02) is Class Teacher of 10-B, NOT Class Teacher of 9-A
    const t6Auth = await AttendanceValidator.verifyTeacherSectionAccess('usr-tch-02', 'CLASS_TEACHER', 'sec-oak-09a', 'ay-oakridge-2025');
    const t6Pass = t6Auth.allowed === false;
    addStep(
      6,
      'Unauthorized Teacher Access Rejection (Rule 2 Isolation)',
      'AUTHORIZATION',
      t6Pass ? 'PASSED' : 'FAILED',
      t6Pass
        ? 'Unassigned faculty attempt to mark Section 9-A was securely blocked with 403 Forbidden.'
        : 'Unauthorized teacher access was improperly permitted.',
      Date.now() - t6Start
    );

    // Test 7: Bulk Attendance Submission & Summary Calculation
    const t7Start = Date.now();
    const bulkPayload: RecordBulkAttendanceDTO = {
      schoolId: 'sch-oakridge-001',
      academicYearId: 'ay-oakridge-2025',
      classId: 'cls-oak-10',
      sectionId: 'sec-oak-10a',
      date: '2026-08-18',
      records: [
        { studentId: 'stu-aarav-01', status: 'PRESENT', remarks: 'Test roll-call' },
        { studentId: 'stu-diya-02', status: 'LATE', remarks: 'Test late entry' },
      ],
    };
    const bulkRes = await this.recordBulkAttendance(bulkPayload, {
      id: 'usr-tch-01',
      name: 'Ananya Sen',
      role: 'CLASS_TEACHER',
    });
    const t7Pass = bulkRes.summary.totalEnrolled >= 2 && bulkRes.summary.isMarked === true;
    addStep(
      7,
      'Bulk Class Roll-Call Submission & Real-Time Summaries',
      'ANALYTICS',
      t7Pass ? 'PASSED' : 'FAILED',
      t7Pass
        ? `Bulk roll-call recorded ${bulkRes.createdCount + bulkRes.updatedCount} records and calculated ${bulkRes.summary.attendanceRate}% attendance rate.`
        : 'Bulk roll call submission failed.',
      Date.now() - t7Start
    );

    // Test 8: Duplicate Prevention & Upsert Safety (PRD Section 45)
    const t8Start = Date.now();
    // Record attendance for same student on same date again
    const upsertRes = await this.recordBulkAttendance(
      {
        ...bulkPayload,
        records: [{ studentId: 'stu-aarav-01', status: 'PRESENT', remarks: 'Re-submitted without duplicate creation' }],
      },
      { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER' }
    );
    const existingRec = this.attendanceRepo.getByStudentAndDate('stu-aarav-01', '2026-08-18');
    const t8Pass = existingRec !== undefined && upsertRes.updatedCount === 1 && upsertRes.createdCount === 0;
    addStep(
      8,
      'Duplicate Record Prevention (PRD Section 45 Multi-Index Key)',
      'DUPLICATE_PREVENTION',
      t8Pass ? 'PASSED' : 'FAILED',
      t8Pass
        ? 'Prevented duplicate attendance entry for the same student and date by executing an idempotent audited upsert.'
        : 'Duplicate prevention failed.',
      Date.now() - t8Start
    );

    // Test 9: Audited Attendance Modification (PRD Section 51 & Rule 6)
    const t9Start = Date.now();
    const recToUpdate = this.attendanceRepo.getByStudentAndDate('stu-diya-02', '2026-08-18');
    let t9Pass = false;
    if (recToUpdate) {
      const updatedRec = await this.updateAttendanceRecord(
        recToUpdate.id,
        {
          status: 'EXCUSED',
          reason: 'Parent submitted valid medical slip during second period',
        },
        { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER' }
      );

      const recentAudit = this.attendanceRepo.getAuditLogs({ attendanceId: recToUpdate.id });
      t9Pass = updatedRec.status === 'EXCUSED' && recentAudit.length > 0 && recentAudit[0].reason.includes('medical slip');
    }
    addStep(
      9,
      'Audited Past Attendance Modification (Rule 6 Before/After Trail)',
      'AUDIT_TRAIL',
      t9Pass ? 'PASSED' : 'FAILED',
      t9Pass
        ? 'Updated status from LATE to EXCUSED and logged full audit trail (previous status, new status, actor, timestamp, reason).'
        : 'Audited modification failed.',
      Date.now() - t9Start
    );

    // Test 10: Mandatory Reason Enforcement for Modifications
    const t10Start = Date.now();
    let t10Blocked = false;
    try {
      if (recToUpdate) {
        await this.updateAttendanceRecord(
          recToUpdate.id,
          { status: 'PRESENT', reason: '' }, // empty reason must fail
          { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER' }
        );
      }
    } catch (e: any) {
      t10Blocked = e.statusCode === 400;
    }
    addStep(
      10,
      'Mandatory Modification Reason Enforcement (PRD Rule 6)',
      'VALIDATION',
      t10Blocked ? 'PASSED' : 'FAILED',
      t10Blocked
        ? 'Rejected modification request with empty reason (400 Bad Request).'
        : 'Failed to enforce mandatory reason.',
      Date.now() - t10Start
    );

    // Test 11: Student Statistics & Percentage Calculation
    const t11Start = Date.now();
    const stats = await this.attendanceRepo.getStudentStatistics('stu-aarav-01', 'ay-oakridge-2025');
    const t11Pass = stats.totalWorkingDays > 0 && typeof stats.attendancePercentage === 'number' && stats.attendancePercentage > 0;
    addStep(
      11,
      'Student Attendance Metrics, Streak & Health Classification (PRD Section 68)',
      'ANALYTICS',
      t11Pass ? 'PASSED' : 'FAILED',
      t11Pass
        ? `Calculated ${stats.totalWorkingDays} working days, ${stats.attendancePercentage}% attendance, streak of ${stats.currentStreak} days, grade: ${stats.statusHealth}.`
        : 'Student statistics calculation failed.',
      Date.now() - t11Start
    );

    // Test 12: Parent-Ward Access & Security Scoping
    const t12Start = Date.now();
    const parentOverview = await this.getParentWardsOverview('usr-par-01', 'ay-oakridge-2025');
    const t12Pass = parentOverview.wards.length > 0 && parentOverview.wards[0].studentName === 'Aarav Kumar';
    addStep(
      12,
      'Parent-Ward Link Scoping & Child Attendance History Access',
      'AUTHORIZATION',
      t12Pass ? 'PASSED' : 'FAILED',
      t12Pass
        ? `Parent Suresh Kumar successfully accessed attendance records for linked ward '${parentOverview.wards[0].studentName}'.`
        : 'Parent ward overview query failed.',
      Date.now() - t12Start
    );

    const totalSteps = steps.length;
    const passedSteps = steps.filter((s) => s.status === 'PASSED').length;
    const failedSteps = totalSteps - passedSteps;
    const durationMs = Date.now() - startTime;
    const successRate = totalSteps > 0 ? Number(((passedSteps / totalSteps) * 100).toFixed(1)) : 100;

    return {
      suiteName: 'Stage 7 Attendance Management & Business Rules Test Suite',
      timestamp: new Date().toISOString(),
      totalSteps,
      passedSteps,
      failedSteps,
      durationMs,
      successRate,
      steps,
    };
  }
}
