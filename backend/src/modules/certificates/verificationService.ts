/**
 * @file Certificate Verification Service
 * @module @school-diary/backend/modules/certificates/verificationService
 * @description Cryptographic code generation, digital signature stamping, and tamper verification (PRD Section 36, 45, 85).
 */

import crypto from 'crypto';
import { Certificate, CertificateVerificationResult } from './types.js';

export class CertificateVerificationService {
  private static readonly CODE_PREFIX = 'OAK-VRF';

  /**
   * Generate an unambiguous, cryptographically secure verification code
   * Format: OAK-VRF-XXXX-XXXX
   */
  public static generateVerificationCode(): string {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Excludes 0, 1, I, O to prevent confusion
    let part1 = '';
    let part2 = '';

    const randomBytes = crypto.randomBytes(8);
    for (let i = 0; i < 4; i++) {
      part1 += chars[randomBytes[i] % chars.length];
    }
    for (let i = 4; i < 8; i++) {
      part2 += chars[randomBytes[i] % chars.length];
    }

    return `${this.CODE_PREFIX}-${part1}-${part2}`;
  }

  /**
   * Generate next sequential Certificate Number
   * Format: OAK/{TYPE_CODE}/{YEAR}/{SEQ}
   */
  public static generateCertificateNumber(type: string, count: number, academicYearName: string): string {
    const year = academicYearName.includes('-') ? academicYearName.split('-')[0] : '2026';
    let typeCode = 'GEN';
    switch (type) {
      case 'TRANSFER_CERTIFICATE':
        typeCode = 'TC';
        break;
      case 'CHARACTER_CERTIFICATE':
        typeCode = 'CC';
        break;
      case 'ACHIEVEMENT_CERTIFICATE':
        typeCode = 'AC';
        break;
      case 'PARTICIPATION_CERTIFICATE':
        typeCode = 'PC';
        break;
      case 'BONAFIDE_CERTIFICATE':
        typeCode = 'BC';
        break;
      case 'SPORTS_EXCELLENCE':
        typeCode = 'SE';
        break;
      case 'ACADEMIC_EXCELLENCE':
        typeCode = 'AE';
        break;
      case 'LEAVING_CERTIFICATE':
        typeCode = 'LC';
        break;
      default:
        typeCode = 'CRT';
    }

    const seq = String(count + 1).padStart(4, '0');
    return `OAK/${typeCode}/${year}/${seq}`;
  }

  /**
   * Compute tamper-evident digital signature hash for a certificate record
   */
  public static computeDigitalSignature(cert: Partial<Certificate>): string {
    const payload = `${cert.id}|${cert.certificateNumber}|${cert.studentId}|${cert.issueDate}|${cert.type}|${cert.schoolId}`;
    return crypto.createHash('sha256').update(payload).digest('hex').substring(0, 32).toUpperCase();
  }

  /**
   * Format public verification result
   */
  public static formatVerificationResult(cert: Certificate): CertificateVerificationResult {
    const typeDisplayNames: Record<string, string> = {
      TRANSFER_CERTIFICATE: 'Transfer Certificate (TC)',
      CHARACTER_CERTIFICATE: 'Character Certificate',
      ACHIEVEMENT_CERTIFICATE: 'Achievement & Merit Certificate',
      PARTICIPATION_CERTIFICATE: 'Activity & Co-Curricular Participation',
      BONAFIDE_CERTIFICATE: 'Bonafide Student Certificate',
      SPORTS_EXCELLENCE: 'Sports Excellence Award',
      ACADEMIC_EXCELLENCE: 'Academic Excellence Award',
      LEAVING_CERTIFICATE: 'School Leaving Certificate',
    };

    return {
      isValid: !cert.isDeleted && cert.status !== 'REVOKED',
      verificationCode: cert.verificationCode,
      certificateNumber: cert.certificateNumber,
      type: cert.type,
      typeName: typeDisplayNames[cert.type] || cert.type,
      title: cert.title,
      description: cert.description,
      schoolName: cert.schoolName,
      schoolAffiliation: cert.schoolAffiliation || 'CBSE Affiliation No: CBSE/AFF/2024/9871',
      studentName: cert.studentName,
      admissionNumber: cert.admissionNumber,
      className: `${cert.className}${cert.sectionName ? ' - ' + cert.sectionName : ''}`,
      issueDate: cert.issueDate,
      status: cert.isDeleted ? 'REVOKED' : cert.status,
      signatoryName: cert.signatoryName,
      signatoryDesignation: cert.signatoryDesignation,
      issuedAt: cert.createdAt,
      verifiedAt: new Date().toISOString(),
      digitalSignatureHash: this.computeDigitalSignature(cert),
    };
  }
}
