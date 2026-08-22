/**
 * @file Results Input & Workflow Validator
 * @module @school-diary/backend/modules/results/validator
 * @description Validates marks inputs, bounds, completeness, and state machine transitions (PRD Section 35, 45, 66, 88).
 */

import { EnterMarksDTO, ResultStatus, StudentMarkInput } from './types.js';

export interface ValidationResult<T> {
  isValid: boolean;
  errors: string[];
  data?: T;
}

export class ResultValidator {
  /**
   * Validate Marks Entry Payload against maximum marks and student bounds
   */
  public static validateEnterMarks(
    dto: any,
    maxMarks: number,
    isPublishedRecord: boolean = false
  ): ValidationResult<EnterMarksDTO> {
    const errors: string[] = [];

    if (!dto.examinationId || typeof dto.examinationId !== 'string') {
      errors.push('Examination ID is required.');
    }

    if (!dto.subjectId || typeof dto.subjectId !== 'string') {
      errors.push('Subject ID is required.');
    }

    if (!dto.classId || typeof dto.classId !== 'string') {
      errors.push('Class ID is required.');
    }

    if (!Array.isArray(dto.marks) || dto.marks.length === 0) {
      errors.push('Marks array must contain at least one student evaluation record.');
    } else {
      dto.marks.forEach((m: any, idx: number) => {
        if (!m.studentId || typeof m.studentId !== 'string') {
          errors.push(`Row #${idx + 1}: Student ID is required.`);
        }

        const isAbsent = Boolean(m.isAbsent);

        if (!isAbsent) {
          if (m.marksObtained === undefined || m.marksObtained === null || isNaN(Number(m.marksObtained))) {
            errors.push(`Row #${idx + 1}: Marks obtained is required for present students.`);
          } else {
            const marks = Number(m.marksObtained);
            if (marks < 0) {
              errors.push(`Row #${idx + 1}: Marks obtained cannot be negative (${marks}).`);
            }
            if (marks > maxMarks) {
              errors.push(`Row #${idx + 1}: Marks obtained (${marks}) cannot exceed maximum paper marks (${maxMarks}).`);
            }
          }

          if (m.theoryMarks !== undefined && m.theoryMarks !== null && !isNaN(Number(m.theoryMarks))) {
            const tm = Number(m.theoryMarks);
            if (tm < 0 || tm > maxMarks) {
              errors.push(`Row #${idx + 1}: Theory marks (${tm}) must be between 0 and ${maxMarks}.`);
            }
          }

          if (m.practicalMarks !== undefined && m.practicalMarks !== null && !isNaN(Number(m.practicalMarks))) {
            const pm = Number(m.practicalMarks);
            if (pm < 0 || pm > maxMarks) {
              errors.push(`Row #${idx + 1}: Practical marks (${pm}) must be between 0 and ${maxMarks}.`);
            }
          }
        }

        if (m.remarks && typeof m.remarks === 'string' && m.remarks.length > 300) {
          errors.push(`Row #${idx + 1}: Remarks cannot exceed 300 characters.`);
        }
      });
    }

    // PRD Rule 5: Modifying published results requires an explicit justification reason
    if (isPublishedRecord) {
      if (!dto.modificationReason || typeof dto.modificationReason !== 'string' || dto.modificationReason.trim().length < 5) {
        errors.push('Rule 5 Enforcement: Modification of a PUBLISHED result requires an explicit audit reason of at least 5 characters.');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? (dto as EnterMarksDTO) : undefined,
    };
  }

  /**
   * Validate Workflow Status Transitions (PRD Section 66)
   */
  public static validateStatusTransition(
    currentStatus: ResultStatus,
    targetStatus: ResultStatus
  ): { isValid: boolean; error?: string } {
    if (currentStatus === targetStatus) {
      return { isValid: true };
    }

    const validTransitions: Record<ResultStatus, ResultStatus[]> = {
      ENTERED: ['VALIDATED'],
      VALIDATED: ['ENTERED', 'APPROVED'],
      APPROVED: ['VALIDATED', 'PUBLISHED'],
      PUBLISHED: ['APPROVED'], // only under special override
    };

    const allowed = validTransitions[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      return {
        isValid: false,
        error: `Invalid status transition from ${currentStatus} to ${targetStatus}. Expected workflow: ENTERED -> VALIDATED -> APPROVED -> PUBLISHED.`,
      };
    }

    return { isValid: true };
  }
}
