/**
 * @file Certificates Validator
 * @module @school-diary/backend/modules/certificates/validator
 * @description Input validation for certificate issuance, updates, and verification (PRD Section 36, 45, 48, 85).
 */

import { CertificateType, IssueCertificateDTO, UpdateCertificateDTO, SoftDeleteCertificateDTO } from './types.js';

export const ALLOWED_CERTIFICATE_TYPES: CertificateType[] = [
  'TRANSFER_CERTIFICATE',
  'CHARACTER_CERTIFICATE',
  'ACHIEVEMENT_CERTIFICATE',
  'PARTICIPATION_CERTIFICATE',
  'BONAFIDE_CERTIFICATE',
  'SPORTS_EXCELLENCE',
  'ACADEMIC_EXCELLENCE',
  'LEAVING_CERTIFICATE',
];

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB limit (Section 41)

export class CertificateValidator {
  /**
   * Validate Certificate Issuance Payload
   */
  public static validateIssueDTO(dto: any): { isValid: boolean; errors: string[]; sanitized?: IssueCertificateDTO } {
    const errors: string[] = [];

    if (!dto || typeof dto !== 'object') {
      return { isValid: false, errors: ['Request body must be a valid JSON object.'] };
    }

    // 1. Certificate Type
    if (!dto.type) {
      errors.push('Certificate type is required.');
    } else if (!ALLOWED_CERTIFICATE_TYPES.includes(dto.type)) {
      errors.push(`Invalid certificate type. Allowed types: ${ALLOWED_CERTIFICATE_TYPES.join(', ')}`);
    }

    // 2. Student ID
    if (!dto.studentId || typeof dto.studentId !== 'string' || !dto.studentId.trim()) {
      errors.push('Valid student ID is required.');
    }

    // 3. Issue Date
    if (!dto.issueDate || typeof dto.issueDate !== 'string') {
      errors.push('Valid issue date is required (YYYY-MM-DD).');
    } else {
      const parsedDate = new Date(dto.issueDate);
      if (isNaN(parsedDate.getTime())) {
        errors.push('Issue date format must be a valid date.');
      } else {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (parsedDate > today) {
          errors.push('Issue date cannot be in the future.');
        }
      }
    }

    // 4. Expiry Date (if provided)
    if (dto.expiryDate) {
      const parsedExpiry = new Date(dto.expiryDate);
      const parsedIssue = new Date(dto.issueDate);
      if (isNaN(parsedExpiry.getTime())) {
        errors.push('Expiry date must be a valid date.');
      } else if (parsedExpiry < parsedIssue) {
        errors.push('Expiry date cannot be earlier than issue date.');
      }
    }

    // 5. File Attachment Constraints (Section 41, 52, Rule 7)
    if (dto.attachment) {
      if (!dto.attachment.originalName || typeof dto.attachment.originalName !== 'string') {
        errors.push('Attachment original name is required.');
      }
      if (dto.attachment.mimeType && !ALLOWED_MIME_TYPES.includes(dto.attachment.mimeType)) {
        errors.push(`Attachment format '${dto.attachment.mimeType}' not supported. Allowed formats: PDF, JPEG, PNG.`);
      }
      if (dto.attachment.size && dto.attachment.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`Attachment size (${(dto.attachment.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum limit of 10MB.`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: errors.length === 0 ? (dto as IssueCertificateDTO) : undefined,
    };
  }

  /**
   * Validate Certificate Update Payload
   */
  public static validateUpdateDTO(dto: any): { isValid: boolean; errors: string[]; sanitized?: UpdateCertificateDTO } {
    const errors: string[] = [];

    if (!dto || typeof dto !== 'object') {
      return { isValid: false, errors: ['Request body must be a valid JSON object.'] };
    }

    if (dto.attachment) {
      if (dto.attachment.mimeType && !ALLOWED_MIME_TYPES.includes(dto.attachment.mimeType)) {
        errors.push(`Attachment format '${dto.attachment.mimeType}' not supported.`);
      }
      if (dto.attachment.size && dto.attachment.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`Attachment size exceeds maximum limit of 10MB.`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: errors.length === 0 ? (dto as UpdateCertificateDTO) : undefined,
    };
  }

  /**
   * Validate Soft Deletion Payload (Section 72)
   */
  public static validateDeleteDTO(dto: any): { isValid: boolean; errors: string[]; sanitized?: SoftDeleteCertificateDTO } {
    const errors: string[] = [];

    if (!dto || typeof dto !== 'object') {
      return { isValid: false, errors: ['Request body must include a reason for deletion.'] };
    }

    if (!dto.reason || typeof dto.reason !== 'string' || dto.reason.trim().length < 4) {
      errors.push('A valid audit reason of at least 4 characters is required to revoke/delete this certificate.');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: errors.length === 0 ? { reason: dto.reason.trim() } : undefined,
    };
  }

  /**
   * Validate Verification Code
   */
  public static validateVerificationCode(code: string): boolean {
    if (!code || typeof code !== 'string') return false;
    const clean = code.trim();
    return clean.length >= 6 && clean.length <= 40;
  }
}
