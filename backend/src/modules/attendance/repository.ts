/**
 * @file Attendance Data Access Repository
 * @module @school-diary/backend/modules/attendance/repository
 * @description In-memory and persistence-backed repository for student daily attendance, bulk roll-calls, uniqueness enforcement, and modification audit logs (PRD Sections 27, 45, 51, 68, 85, 88).
 */

import {
  AttendanceRecord,
  AttendanceStatus,
  AttendanceAuditLog,
  RecordBulkAttendanceDTO,
  UpdateAttendanceDTO,
  AttendanceFilterQuery,
  StudentAttendanceStats,
  SectionDailyAttendanceSummary,
} from './types.js';
import { StructureRepository } from '../structure/repository.js';
import { authRepository } from '../auth/repository.js';

export class AttendanceRepository {
  private static instance: AttendanceRepository;

  // Primary store: id -> AttendanceRecord
  private records: Map<string, AttendanceRecord> = new Map();

  // Audit logs: list of all audited changes
  private auditLogs: AttendanceAuditLog[] = [];

  private structureRepo: StructureRepository;

  private constructor() {
    this.structureRepo = StructureRepository.getInstance();
    this.seedAttendanceData();
  }

  public static getInstance(): AttendanceRepository {
    if (!AttendanceRepository.instance) {
      AttendanceRepository.instance = new AttendanceRepository();
    }
    return AttendanceRepository.instance;
  }

  /**
   * Helper to construct unique composite key for duplicate prevention (PRD Section 45)
   */
  private getDuplicateKey(studentId: string, date: string): string {
    return `${studentId}_${date}`;
  }

  /**
   * Seed realistic historical attendance for active students in 2025-2026 session
   */
  private seedAttendanceData(): void {
    const student1 = 'stu-aarav-01'; // Aarav Kumar (10-A)
    const student2 = 'stu-diya-02'; // Diya Sharma (10-A)
    const student3 = 'stu-rohan-03'; // Rohan Gupta (10-B)
    const student4 = 'stu-priya-04'; // Priya Verma (9-A)

    const class10 = 'cls-oak-10';
    const section10A = 'sec-oak-10a';
    const section10B = 'sec-oak-10b';
    const class9 = 'cls-oak-09';
    const section9A = 'sec-oak-09a';
    const schoolId = 'sch-oakridge-001';
    const academicYearId = 'ay-oakridge-2025';
    const teacherId = 'usr-tch-01'; // Ananya Sen

    // Generate recent 20 business days of attendance
    const dates: string[] = [
      '2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07',
      '2026-08-10', '2026-08-11', '2026-08-12', '2026-08-13', '2026-08-14',
      '2026-08-17', '2026-08-18', '2026-08-19',
    ];

    let idCounter = 1000;

    // Seed Aarav Kumar (mostly present, 1 late, 1 excused)
    dates.forEach((d, idx) => {
      let status: AttendanceStatus = 'PRESENT';
      let remarks = 'Present on time';
      if (idx === 3) {
        status = 'LATE';
        remarks = 'School bus delayed by 15 mins';
      } else if (idx === 7) {
        status = 'EXCUSED';
        remarks = 'Medical checkup - leave note submitted';
      }

      const recId = `att-seed-${idCounter++}`;
      const rec: AttendanceRecord = {
        id: recId,
        schoolId,
        academicYearId,
        classId: class10,
        className: 'Class 10',
        sectionId: section10A,
        sectionName: 'A',
        studentId: student1,
        studentName: 'Aarav Kumar',
        studentRollNumber: '12',
        studentAdmissionNumber: 'ADM-2024-0101',
        date: d,
        status,
        remarks,
        recordedBy: teacherId,
        recordedByName: 'Ananya Sen',
        recordedByRole: 'CLASS_TEACHER',
        createdAt: `${d}T08:15:00Z`,
        updatedAt: `${d}T08:15:00Z`,
      };
      this.records.set(rec.id, rec);
    });

    // Seed Diya Sharma (10-A, 1 absent, 1 late)
    dates.forEach((d, idx) => {
      let status: AttendanceStatus = 'PRESENT';
      let remarks = 'Present in uniform';
      if (idx === 5) {
        status = 'ABSENT';
        remarks = 'Unexcused absence';
      } else if (idx === 10) {
        status = 'LATE';
        remarks = 'Late arrival';
      }

      const recId = `att-seed-${idCounter++}`;
      const rec: AttendanceRecord = {
        id: recId,
        schoolId,
        academicYearId,
        classId: class10,
        className: 'Class 10',
        sectionId: section10A,
        sectionName: 'A',
        studentId: student2,
        studentName: 'Diya Sharma',
        studentRollNumber: '15',
        studentAdmissionNumber: 'ADM-2024-0102',
        date: d,
        status,
        remarks,
        recordedBy: teacherId,
        recordedByName: 'Ananya Sen',
        recordedByRole: 'CLASS_TEACHER',
        createdAt: `${d}T08:15:00Z`,
        updatedAt: `${d}T08:15:00Z`,
      };
      this.records.set(rec.id, rec);
    });

    // Seed Rohan Gupta (10-B, Class Teacher Vikram Mehta)
    dates.forEach((d, idx) => {
      const status: AttendanceStatus = idx === 2 ? 'EXCUSED' : 'PRESENT';
      const recId = `att-seed-${idCounter++}`;
      const rec: AttendanceRecord = {
        id: recId,
        schoolId,
        academicYearId,
        classId: class10,
        className: 'Class 10',
        sectionId: section10B,
        sectionName: 'B',
        studentId: student3,
        studentName: 'Rohan Gupta',
        studentRollNumber: '08',
        studentAdmissionNumber: 'ADM-2024-0103',
        date: d,
        status,
        remarks: status === 'EXCUSED' ? 'Participating in Inter-School Debate' : 'Attended all sessions',
        recordedBy: 'usr-tch-02',
        recordedByName: 'Vikram Mehta',
        recordedByRole: 'CLASS_TEACHER',
        createdAt: `${d}T08:10:00Z`,
        updatedAt: `${d}T08:10:00Z`,
      };
      this.records.set(rec.id, rec);
    });

    // Seed initial audit log showing past modification for Aarav on 2026-08-11
    this.auditLogs.push({
      id: 'aud-seed-01',
      attendanceId: 'att-seed-1007',
      schoolId,
      studentId: student1,
      studentName: 'Aarav Kumar',
      date: '2026-08-11',
      action: 'UPDATE',
      previousStatus: 'ABSENT',
      newStatus: 'EXCUSED',
      reason: 'Parent submitted doctor consultation letter via front office',
      performedBy: 'usr-tch-01',
      performedByName: 'Ananya Sen',
      performedByRole: 'CLASS_TEACHER',
      timestamp: '2026-08-11T11:45:00Z',
    });
  }

  // ==========================================
  // Queries
  // ==========================================

  public getById(id: string): AttendanceRecord | undefined {
    return this.records.get(id);
  }

  public getByStudentAndDate(studentId: string, date: string): AttendanceRecord | undefined {
    for (const record of this.records.values()) {
      if (record.studentId === studentId && record.date === date) {
        return record;
      }
    }
    return undefined;
  }

  public getBySectionAndDate(sectionId: string, date: string): AttendanceRecord[] {
    const results: AttendanceRecord[] = [];
    for (const record of this.records.values()) {
      if (record.sectionId === sectionId && record.date === date) {
        results.push(record);
      }
    }
    return results.sort((a, b) => (a.studentRollNumber || '').localeCompare(b.studentRollNumber || ''));
  }

  public queryRecords(filter: AttendanceFilterQuery): {
    records: AttendanceRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } {
    let list = Array.from(this.records.values());

    if (filter.schoolId) {
      list = list.filter((r) => r.schoolId === filter.schoolId);
    }
    if (filter.academicYearId) {
      list = list.filter((r) => r.academicYearId === filter.academicYearId);
    }
    if (filter.classId) {
      list = list.filter((r) => r.classId === filter.classId);
    }
    if (filter.sectionId) {
      list = list.filter((r) => r.sectionId === filter.sectionId);
    }
    if (filter.studentId) {
      list = list.filter((r) => r.studentId === filter.studentId);
    }
    if (filter.status) {
      list = list.filter((r) => r.status === filter.status);
    }
    if (filter.startDate) {
      list = list.filter((r) => r.date >= filter.startDate!);
    }
    if (filter.endDate) {
      list = list.filter((r) => r.date <= filter.endDate!);
    }

    // Sort by date DESC, then student roll number
    list.sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return (a.studentRollNumber || a.studentName).localeCompare(b.studentRollNumber || b.studentName);
    });

    const total = list.length;
    const page = filter.page && filter.page > 0 ? Number(filter.page) : 1;
    const limit = filter.limit && filter.limit > 0 ? Number(filter.limit) : 50;
    const totalPages = Math.ceil(total / limit) || 1;
    const offset = (page - 1) * limit;
    const paginated = list.slice(offset, offset + limit);

    return {
      records: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }

  // ==========================================
  // Mutations & Roll-Call
  // ==========================================

  /**
   * Record bulk attendance for an entire class section (PRD Section 27)
   */
  public async recordBulkAttendance(
    dto: RecordBulkAttendanceDTO,
    actor: { id: string; name: string; role: string; ip?: string }
  ): Promise<{ created: AttendanceRecord[]; updated: AttendanceRecord[] }> {
    const classEntity = await this.structureRepo.getClassById(dto.classId);
    const sectionEntity = await this.structureRepo.getSectionById(dto.sectionId);
    const schoolId = dto.schoolId || classEntity?.schoolId || 'sch-oakridge-001';

    const created: AttendanceRecord[] = [];
    const updated: AttendanceRecord[] = [];
    const now = new Date().toISOString();

    for (const item of dto.records) {
      const student = await this.structureRepo.getStudentById(item.studentId);
      const studentName = student?.fullName || 'Unknown Student';
      const studentRollNumber = student?.rollNumber;
      const studentAdmissionNumber = student?.admissionNumber;

      const existing = this.getByStudentAndDate(item.studentId, dto.date);

      if (existing) {
        // Record modification audit if status changed
        const prevStatus = existing.status;
        existing.status = item.status;
        existing.remarks = item.remarks ?? existing.remarks;
        existing.updatedAt = now;
        existing.recordedBy = actor.id;
        existing.recordedByName = actor.name;
        existing.recordedByRole = actor.role;

        this.records.set(existing.id, existing);
        updated.push(existing);

        if (prevStatus !== item.status) {
          this.auditLogs.push({
            id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            attendanceId: existing.id,
            schoolId: existing.schoolId,
            studentId: existing.studentId,
            studentName: existing.studentName,
            date: existing.date,
            action: 'UPDATE',
            previousStatus: prevStatus,
            newStatus: item.status,
            reason: 'Batch roll-call update by teacher',
            performedBy: actor.id,
            performedByName: actor.name,
            performedByRole: actor.role,
            ipAddress: actor.ip,
            timestamp: now,
          });
        }
      } else {
        // Create new record
        const newId = `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const record: AttendanceRecord = {
          id: newId,
          schoolId,
          academicYearId: dto.academicYearId,
          classId: dto.classId,
          className: classEntity?.name || 'Class',
          sectionId: dto.sectionId,
          sectionName: sectionEntity?.name || 'Section',
          studentId: item.studentId,
          studentName,
          studentRollNumber,
          studentAdmissionNumber,
          date: dto.date,
          status: item.status,
          remarks: item.remarks || '',
          recordedBy: actor.id,
          recordedByName: actor.name,
          recordedByRole: actor.role,
          createdAt: now,
          updatedAt: now,
        };

        this.records.set(record.id, record);
        created.push(record);

        // Audit creation
        this.auditLogs.push({
          id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          attendanceId: record.id,
          schoolId: record.schoolId,
          studentId: record.studentId,
          studentName: record.studentName,
          date: record.date,
          action: 'CREATE',
          newStatus: record.status,
          reason: 'Initial roll-call attendance submission',
          performedBy: actor.id,
          performedByName: actor.name,
          performedByRole: actor.role,
          ipAddress: actor.ip,
          timestamp: now,
        });
      }
    }

    return { created, updated };
  }

  /**
   * Modify single attendance record with strict mandatory reason and audit log (PRD Section 51, Rule 6)
   */
  public updateRecordWithAudit(
    id: string,
    dto: UpdateAttendanceDTO,
    actor: { id: string; name: string; role: string; ip?: string }
  ): AttendanceRecord {
    const record = this.records.get(id);
    if (!record) {
      throw new Error(`Attendance record with ID '${id}' not found.`);
    }

    const previousStatus = record.status;
    const now = new Date().toISOString();

    record.status = dto.status;
    if (dto.remarks !== undefined) {
      record.remarks = dto.remarks;
    }
    record.updatedAt = now;

    this.records.set(record.id, record);

    // Strict audit logging per PRD Rule 6
    const auditEntry: AttendanceAuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      attendanceId: record.id,
      schoolId: record.schoolId,
      studentId: record.studentId,
      studentName: record.studentName,
      date: record.date,
      action: 'UPDATE',
      previousStatus,
      newStatus: dto.status,
      reason: dto.reason,
      performedBy: actor.id,
      performedByName: actor.name,
      performedByRole: actor.role,
      ipAddress: actor.ip,
      timestamp: now,
    };

    this.auditLogs.unshift(auditEntry);
    return record;
  }

  /**
   * Delete attendance record with audit entry
   */
  public deleteRecordWithAudit(
    id: string,
    reason: string,
    actor: { id: string; name: string; role: string; ip?: string }
  ): boolean {
    const record = this.records.get(id);
    if (!record) return false;

    const now = new Date().toISOString();
    this.auditLogs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      attendanceId: record.id,
      schoolId: record.schoolId,
      studentId: record.studentId,
      studentName: record.studentName,
      date: record.date,
      action: 'DELETE',
      previousStatus: record.status,
      newStatus: 'ABSENT',
      reason,
      performedBy: actor.id,
      performedByName: actor.name,
      performedByRole: actor.role,
      ipAddress: actor.ip,
      timestamp: now,
    });

    return this.records.delete(id);
  }

  // ==========================================
  // Statistics & Summaries (PRD Section 68)
  // ==========================================

  /**
   * Compute comprehensive student attendance statistics
   */
  public async getStudentStatistics(studentId: string, academicYearId?: string): Promise<StudentAttendanceStats> {
    const student = await this.structureRepo.getStudentById(studentId);
    let records = Array.from(this.records.values()).filter((r) => r.studentId === studentId);

    if (academicYearId) {
      records = records.filter((r) => r.academicYearId === academicYearId);
    }

    records.sort((a, b) => a.date.localeCompare(b.date));

    let presentDays = 0;
    let absentDays = 0;
    let lateDays = 0;
    let excusedDays = 0;
    let halfDays = 0;

    records.forEach((r) => {
      if (r.status === 'PRESENT') presentDays++;
      else if (r.status === 'ABSENT') absentDays++;
      else if (r.status === 'LATE') lateDays++;
      else if (r.status === 'EXCUSED') excusedDays++;
      else if (r.status === 'HALF_DAY') halfDays++;
    });

    const totalWorkingDays = records.length;
    // Effective present credit: full present + late (attended) + excused + 0.5 * half-day
    const effectivePresent = presentDays + lateDays + excusedDays + halfDays * 0.5;
    const attendancePercentage = totalWorkingDays > 0 ? Number(((effectivePresent / totalWorkingDays) * 100).toFixed(1)) : 100;

    // Calculate consecutive absences and current streak
    let consecutiveAbsences = 0;
    let currentStreak = 0;

    // Reverse for current recent streak
    const reversed = [...records].reverse();
    for (const r of reversed) {
      if (r.status === 'ABSENT') {
        consecutiveAbsences++;
      } else {
        break;
      }
    }

    for (const r of reversed) {
      if (r.status === 'PRESENT' || r.status === 'LATE') {
        currentStreak++;
      } else {
        break;
      }
    }

    let statusHealth: 'EXCELLENT' | 'GOOD' | 'WARNING' | 'CRITICAL' = 'EXCELLENT';
    if (attendancePercentage < 75) statusHealth = 'CRITICAL';
    else if (attendancePercentage < 85) statusHealth = 'WARNING';
    else if (attendancePercentage < 92) statusHealth = 'GOOD';

    return {
      studentId,
      studentName: student?.fullName || 'Student',
      admissionNumber: student?.admissionNumber,
      rollNumber: student?.rollNumber,
      className: student?.currentClassName,
      sectionName: student?.currentSectionName,
      totalWorkingDays,
      presentDays,
      absentDays,
      lateDays,
      excusedDays,
      halfDays,
      attendancePercentage,
      consecutiveAbsences,
      currentStreak,
      statusHealth,
    };
  }

  /**
   * Get section daily summary with enrolled students comparison
   */
  public async getSectionDailySummary(sectionId: string, date: string, academicYearId?: string): Promise<SectionDailyAttendanceSummary> {
    const section = await this.structureRepo.getSectionById(sectionId);
    const classEntity = section ? await this.structureRepo.getClassById(section.classId) : undefined;
    const enrollments = await this.structureRepo.getEnrollments({ sectionId, academicYearId });

    const records = this.getBySectionAndDate(sectionId, date);
    const isMarked = records.length > 0;

    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;
    let halfDayCount = 0;

    records.forEach((r) => {
      if (r.status === 'PRESENT') presentCount++;
      else if (r.status === 'ABSENT') absentCount++;
      else if (r.status === 'LATE') lateCount++;
      else if (r.status === 'EXCUSED') excusedCount++;
      else if (r.status === 'HALF_DAY') halfDayCount++;
    });

    const totalEnrolled = enrollments.length || records.length;
    const effectiveAttended = presentCount + lateCount + excusedCount + halfDayCount * 0.5;
    const attendanceRate = totalEnrolled > 0 ? Number(((effectiveAttended / totalEnrolled) * 100).toFixed(1)) : 0;

    return {
      schoolId: section?.schoolId || 'sch-oakridge-001',
      academicYearId: academicYearId || 'ay-oakridge-2025',
      classId: section?.classId || '',
      className: classEntity?.name || 'Class',
      sectionId,
      sectionName: section?.name || 'Section',
      date,
      isMarked,
      totalEnrolled,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      halfDayCount,
      attendanceRate,
      records,
    };
  }

  /**
   * Retrieve audit logs with filtering
   */
  public getAuditLogs(filter?: {
    schoolId?: string;
    studentId?: string;
    attendanceId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): AttendanceAuditLog[] {
    let logs = [...this.auditLogs];

    if (filter?.schoolId) {
      logs = logs.filter((l) => l.schoolId === filter.schoolId);
    }
    if (filter?.studentId) {
      logs = logs.filter((l) => l.studentId === filter.studentId);
    }
    if (filter?.attendanceId) {
      logs = logs.filter((l) => l.attendanceId === filter.attendanceId);
    }
    if (filter?.startDate) {
      logs = logs.filter((l) => l.date >= filter.startDate!);
    }
    if (filter?.endDate) {
      logs = logs.filter((l) => l.date <= filter.endDate!);
    }

    // Sort newest first
    logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    if (filter?.limit) {
      logs = logs.slice(0, filter.limit);
    }

    return logs;
  }
}
