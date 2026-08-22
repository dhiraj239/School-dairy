/**
 * @file Attendance Business Rules & Authorization Validator
 * @module @school-diary/backend/modules/attendance/validator
 * @description Centralized validation routines enforcing Rule 2 (Teacher-Section Assignment Authorization) and Rule 6 (Mandatory Modification Audit Reason) per PRD Sections 27, 45, 51, 85, 88.
 */

import { StructureRepository } from '../structure/repository.js';
import { AttendanceStatus, RecordBulkAttendanceDTO, UpdateAttendanceDTO, ValidationErrorDetail } from './types.js';

export class AttendanceValidator {
  private static structureRepo = StructureRepository.getInstance();

  /**
   * Validate date format YYYY-MM-DD
   */
  public static isValidDateFormat(dateStr: string): boolean {
    if (!dateStr || typeof dateStr !== 'string') return false;
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    const date = new Date(dateStr);
    return !isNaN(date.getTime()) && date.toISOString().startsWith(dateStr);
  }

  /**
   * Validate attendance date is not in future
   */
  public static isNotFutureDate(dateStr: string): boolean {
    const todayStr = new Date().toISOString().split('T')[0];
    return dateStr <= todayStr;
  }

  /**
   * Validate attendance date falls within the selected Academic Year
   */
  public static async isWithinAcademicYear(dateStr: string, academicYearId: string): Promise<{ valid: boolean; message?: string }> {
    const ay = await this.structureRepo.getAcademicYearById(academicYearId);
    if (!ay) {
      return { valid: false, message: `Academic Year with ID '${academicYearId}' was not found.` };
    }

    if (dateStr < ay.startDate || dateStr > ay.endDate) {
      return {
        valid: false,
        message: `Attendance date '${dateStr}' must be between academic year start (${ay.startDate}) and end (${ay.endDate}).`,
      };
    }

    return { valid: true };
  }

  /**
   * Validate valid status enumeration
   */
  public static isValidStatus(status: any): status is AttendanceStatus {
    const validStatuses: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED', 'HALF_DAY'];
    return validStatuses.includes(status);
  }

  /**
   * Validate bulk roll-call submission payload
   */
  public static async validateBulkRecording(dto: RecordBulkAttendanceDTO): Promise<{ valid: boolean; errors: ValidationErrorDetail[] }> {
    const errors: ValidationErrorDetail[] = [];

    if (!dto.academicYearId) {
      errors.push({ field: 'academicYearId', message: 'Academic Year ID is required.' });
    }

    if (!dto.classId) {
      errors.push({ field: 'classId', message: 'Class ID is required.' });
    }

    if (!dto.sectionId) {
      errors.push({ field: 'sectionId', message: 'Section ID is required.' });
    }

    if (!dto.date) {
      errors.push({ field: 'date', message: 'Attendance date is required.' });
    } else if (!this.isValidDateFormat(dto.date)) {
      errors.push({ field: 'date', message: 'Invalid date format. Must be YYYY-MM-DD.' });
    } else if (!this.isNotFutureDate(dto.date)) {
      errors.push({ field: 'date', message: 'Attendance cannot be marked for future dates.' });
    } else if (dto.academicYearId) {
      const ayCheck = await this.isWithinAcademicYear(dto.date, dto.academicYearId);
      if (!ayCheck.valid) {
        errors.push({ field: 'date', message: ayCheck.message || 'Date out of academic year bounds.' });
      }
    }

    if (!dto.records || !Array.isArray(dto.records) || dto.records.length === 0) {
      errors.push({ field: 'records', message: 'At least one student attendance record is required.' });
    } else {
      dto.records.forEach((rec, idx) => {
        if (!rec.studentId) {
          errors.push({ field: `records[${idx}].studentId`, message: 'Student ID is required.' });
        }
        if (!rec.status) {
          errors.push({ field: `records[${idx}].status`, message: 'Attendance status is required.' });
        } else if (!this.isValidStatus(rec.status)) {
          errors.push({
            field: `records[${idx}].status`,
            message: `Invalid status '${rec.status}'. Allowed values: PRESENT, ABSENT, LATE, EXCUSED, HALF_DAY.`,
          });
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate attendance modification payload (PRD Rule 6: Mandatory Reason)
   */
  public static validateUpdateRecord(dto: UpdateAttendanceDTO): { valid: boolean; errors: ValidationErrorDetail[] } {
    const errors: ValidationErrorDetail[] = [];

    if (!dto.status) {
      errors.push({ field: 'status', message: 'Updated status is required.' });
    } else if (!this.isValidStatus(dto.status)) {
      errors.push({
        field: 'status',
        message: `Invalid status '${dto.status}'. Allowed values: PRESENT, ABSENT, LATE, EXCUSED, HALF_DAY.`,
      });
    }

    // PRD Business Rule 6: Attendance modification requires a mandatory reason
    if (!dto.reason || typeof dto.reason !== 'string' || dto.reason.trim().length < 5) {
      errors.push({
        field: 'reason',
        message: 'A detailed reason for attendance modification is mandatory (minimum 5 characters, PRD Rule 6).',
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Authorization check: Verify if the teacher is assigned to the specified section / class (PRD Rule 2)
   */
  public static async verifyTeacherSectionAccess(
    userId: string,
    roleCode: string,
    sectionId: string,
    academicYearId?: string
  ): Promise<{ allowed: boolean; reason?: string }> {
    // Super Admin and School Admin have global/institutional access
    if (roleCode === 'SUPER_ADMIN' || roleCode === 'SCHOOL_ADMIN') {
      return { allowed: true };
    }

    // Lookup teacher profile associated with this auth userId
    const teachers = await this.structureRepo.getTeachers();
    const teacherProfile = teachers.find((t) => t.userId === userId || t.id === userId);

    if (!teacherProfile) {
      return {
        allowed: false,
        reason: `Teacher profile not found for user ID '${userId}'. Only authorized faculty can record attendance.`,
      };
    }

    // Check assignments
    const assignments = await this.structureRepo.getTeacherAssignments({
      teacherId: teacherProfile.id,
      sectionId,
      academicYearId,
    });

    if (assignments.length === 0) {
      return {
        allowed: false,
        reason: `Access Denied (Rule 2): Teacher '${teacherProfile.fullName}' is not assigned to section '${sectionId}'.`,
      };
    }

    return { allowed: true };
  }
}
