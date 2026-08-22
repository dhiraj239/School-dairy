/**
 * @file Examinations Input Validator
 * @module @school-diary/backend/modules/examinations/validator
 * @description Validates examination creation, modification, schedule items, date bounds, and conflict detection (PRD Sections 34, 45, 48, 85).
 */

import { CreateExaminationDTO, UpdateExaminationDTO, CreateSubjectScheduleDTO, ExamType, ExamStatus } from './types.js';

export interface ValidationResult<T> {
  isValid: boolean;
  errors: Record<string, string>;
  data?: T;
}

const VALID_EXAM_TYPES: ExamType[] = [
  'UNIT_TEST',
  'TERM_EXAM',
  'PRACTICAL',
  'HALF_YEARLY',
  'ANNUAL',
  'MOCK_EXAM',
  'CLASS_TEST',
];

const VALID_EXAM_STATUSES: ExamStatus[] = [
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'RESULTS_PUBLISHED',
  'CANCELLED',
];

export class ExaminationValidator {
  /**
   * Validate time format HH:mm (24 hour)
   */
  private static isValidTime(timeStr: string): boolean {
    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(timeStr);
  }

  /**
   * Validate date format YYYY-MM-DD
   */
  private static isValidDate(dateStr: string): boolean {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const d = new Date(dateStr);
    return !isNaN(d.getTime());
  }

  /**
   * Calculate duration in minutes between two HH:mm strings
   */
  public static calculateDurationMinutes(startTime: string, endTime: string): number {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;
    return endTotal - startTotal;
  }

  /**
   * Check if two time intervals on the same date overlap
   */
  public static isTimeOverlapping(
    start1: string,
    end1: string,
    start2: string,
    end2: string
  ): boolean {
    const [s1H, s1M] = start1.split(':').map(Number);
    const [e1H, e1M] = end1.split(':').map(Number);
    const [s2H, s2M] = start2.split(':').map(Number);
    const [e2H, e2M] = end2.split(':').map(Number);

    const s1 = s1H * 60 + s1M;
    const e1 = e1H * 60 + e1M;
    const s2 = s2H * 60 + s2M;
    const e2 = e2H * 60 + e2M;

    return Math.max(s1, s2) < Math.min(e1, e2);
  }

  /**
   * Validate subject schedule list
   */
  public static validateSchedule(
    schedule: CreateSubjectScheduleDTO[] | undefined,
    startDate: string,
    endDate: string
  ): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!schedule || !Array.isArray(schedule)) {
      return { isValid: true, errors: {} };
    }

    const seenSubjects = new Set<string>();

    for (let i = 0; i < schedule.length; i++) {
      const item = schedule[i];
      const prefix = `schedule[${i}]`;

      if (!item.subjectId || typeof item.subjectId !== 'string') {
        errors[`${prefix}.subjectId`] = 'Subject selection is required for each scheduled paper';
      } else {
        if (seenSubjects.has(item.subjectId)) {
          errors[`${prefix}.subjectId`] = `Duplicate subject paper: Each subject can only be scheduled once per examination`;
        }
        seenSubjects.add(item.subjectId);
      }

      if (!item.examDate || !this.isValidDate(item.examDate)) {
        errors[`${prefix}.examDate`] = 'Valid examination paper date is required (YYYY-MM-DD)';
      } else {
        if (item.examDate < startDate || item.examDate > endDate) {
          errors[`${prefix}.examDate`] = `Exam paper date (${item.examDate}) must be between examination start date (${startDate}) and end date (${endDate})`;
        }
      }

      if (!item.startTime || !this.isValidTime(item.startTime)) {
        errors[`${prefix}.startTime`] = 'Valid start time is required (HH:mm in 24-hr format)';
      }

      if (!item.endTime || !this.isValidTime(item.endTime)) {
        errors[`${prefix}.endTime`] = 'Valid end time is required (HH:mm in 24-hr format)';
      }

      if (item.startTime && item.endTime && this.isValidTime(item.startTime) && this.isValidTime(item.endTime)) {
        const duration = this.calculateDurationMinutes(item.startTime, item.endTime);
        if (duration <= 0) {
          errors[`${prefix}.endTime`] = 'End time must be strictly after start time';
        } else if (duration < 15) {
          errors[`${prefix}.endTime`] = 'Examination paper duration must be at least 15 minutes';
        }
      }

      if (item.maxMarks === undefined || item.maxMarks === null || isNaN(Number(item.maxMarks)) || Number(item.maxMarks) <= 0) {
        errors[`${prefix}.maxMarks`] = 'Maximum marks must be a positive number greater than 0';
      }

      if (item.passingMarks === undefined || item.passingMarks === null || isNaN(Number(item.passingMarks)) || Number(item.passingMarks) < 0) {
        errors[`${prefix}.passingMarks`] = 'Passing marks must be non-negative';
      } else if (Number(item.passingMarks) > Number(item.maxMarks)) {
        errors[`${prefix}.passingMarks`] = 'Passing marks cannot exceed maximum marks';
      }
    }

    // Check internal time overlaps on same date
    for (let i = 0; i < schedule.length; i++) {
      for (let j = i + 1; j < schedule.length; j++) {
        const a = schedule[i];
        const b = schedule[j];
        if (
          a.examDate &&
          b.examDate &&
          a.examDate === b.examDate &&
          a.startTime &&
          a.endTime &&
          b.startTime &&
          b.endTime
        ) {
          if (this.isTimeOverlapping(a.startTime, a.endTime, b.startTime, b.endTime)) {
            errors[`schedule_conflict_${i}_${j}`] = `Schedule conflict: Papers on ${a.examDate} (${a.startTime}-${a.endTime} and ${b.startTime}-${b.endTime}) overlap`;
          }
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate Examination Creation payload
   */
  public static validateCreate(dto: any): ValidationResult<CreateExaminationDTO> {
    const errors: Record<string, string> = {};

    if (!dto || typeof dto !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a JSON object' } };
    }

    // Name
    if (!dto.name || typeof dto.name !== 'string' || dto.name.trim().length < 3) {
      errors.name = 'Examination title is required (minimum 3 characters)';
    } else if (dto.name.trim().length > 150) {
      errors.name = 'Examination title cannot exceed 150 characters';
    }

    // Exam Type
    if (!dto.examType || !VALID_EXAM_TYPES.includes(dto.examType)) {
      errors.examType = `Invalid examination type. Allowed values: ${VALID_EXAM_TYPES.join(', ')}`;
    }

    // Academic Year
    if (!dto.academicYearId || typeof dto.academicYearId !== 'string') {
      errors.academicYearId = 'Academic Year selection is required';
    }

    // Class ID
    if (!dto.classId || typeof dto.classId !== 'string') {
      errors.classId = 'Target Class selection is required';
    }

    // Dates
    if (!dto.startDate || !this.isValidDate(dto.startDate)) {
      errors.startDate = 'Valid start date is required (YYYY-MM-DD format)';
    }

    if (!dto.endDate || !this.isValidDate(dto.endDate)) {
      errors.endDate = 'Valid end date is required (YYYY-MM-DD format)';
    }

    if (dto.startDate && dto.endDate && this.isValidDate(dto.startDate) && this.isValidDate(dto.endDate)) {
      if (dto.startDate > dto.endDate) {
        errors.endDate = 'Examination end date cannot be earlier than start date';
      }
    }

    // Passing percentage
    if (dto.passingPercentage !== undefined && dto.passingPercentage !== null) {
      const p = Number(dto.passingPercentage);
      if (isNaN(p) || p < 0 || p > 100) {
        errors.passingPercentage = 'Passing percentage must be between 0 and 100';
      }
    }

    // Status
    if (dto.status && !VALID_EXAM_STATUSES.includes(dto.status)) {
      errors.status = `Invalid status. Allowed values: ${VALID_EXAM_STATUSES.join(', ')}`;
    }

    // Schedule validation
    if (dto.schedule) {
      const scheduleValidation = this.validateSchedule(dto.schedule, dto.startDate, dto.endDate);
      if (!scheduleValidation.isValid) {
        Object.assign(errors, scheduleValidation.errors);
      }
    }

    const isValid = Object.keys(errors).length === 0;

    return {
      isValid,
      errors,
      data: isValid
        ? {
            academicYearId: dto.academicYearId,
            name: dto.name.trim(),
            examType: dto.examType,
            description: dto.description?.trim(),
            classId: dto.classId,
            sectionIds: Array.isArray(dto.sectionIds) ? dto.sectionIds : [],
            startDate: dto.startDate,
            endDate: dto.endDate,
            status: dto.status || 'SCHEDULED',
            isPublished: dto.isPublished ?? true,
            instructions: dto.instructions?.trim(),
            generalRules: Array.isArray(dto.generalRules) ? dto.generalRules : [],
            passingPercentage: dto.passingPercentage !== undefined ? Number(dto.passingPercentage) : 35,
            schedule: Array.isArray(dto.schedule) ? dto.schedule : [],
          }
        : undefined,
    };
  }

  /**
   * Validate Examination Update payload
   */
  public static validateUpdate(dto: any, existingStartDate: string, existingEndDate: string): ValidationResult<UpdateExaminationDTO> {
    const errors: Record<string, string> = {};

    if (!dto || typeof dto !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a JSON object' } };
    }

    if (dto.name !== undefined) {
      if (typeof dto.name !== 'string' || dto.name.trim().length < 3) {
        errors.name = 'Examination title must be at least 3 characters';
      } else if (dto.name.trim().length > 150) {
        errors.name = 'Examination title cannot exceed 150 characters';
      }
    }

    if (dto.examType !== undefined && !VALID_EXAM_TYPES.includes(dto.examType)) {
      errors.examType = `Invalid examination type. Allowed values: ${VALID_EXAM_TYPES.join(', ')}`;
    }

    const startDate = dto.startDate || existingStartDate;
    const endDate = dto.endDate || existingEndDate;

    if (dto.startDate !== undefined && !this.isValidDate(dto.startDate)) {
      errors.startDate = 'Valid start date is required (YYYY-MM-DD)';
    }

    if (dto.endDate !== undefined && !this.isValidDate(dto.endDate)) {
      errors.endDate = 'Valid end date is required (YYYY-MM-DD)';
    }

    if (startDate > endDate) {
      errors.endDate = 'Examination end date cannot be earlier than start date';
    }

    if (dto.status !== undefined && !VALID_EXAM_STATUSES.includes(dto.status)) {
      errors.status = `Invalid status. Allowed values: ${VALID_EXAM_STATUSES.join(', ')}`;
    }

    if (dto.schedule) {
      const scheduleValidation = this.validateSchedule(dto.schedule, startDate, endDate);
      if (!scheduleValidation.isValid) {
        Object.assign(errors, scheduleValidation.errors);
      }
    }

    const isValid = Object.keys(errors).length === 0;

    return {
      isValid,
      errors,
      data: isValid ? dto : undefined,
    };
  }
}
