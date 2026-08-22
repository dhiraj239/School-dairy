/**
 * @file Certificates Service
 * @module @school-diary/backend/modules/certificates/service
 * @description Business logic, RBAC authorization, file security, audit trail, and notification triggers (PRD Section 36, 45, 51, 68, 85, 88).
 */

import crypto from 'crypto';
import {
  Certificate,
  IssueCertificateDTO,
  UpdateCertificateDTO,
  SoftDeleteCertificateDTO,
  CertificateFilterQuery,
  PaginatedCertificatesResponse,
  CertificateVerificationResult,
  CertificateAuditLog,
} from './types.js';
import { CertificateRepository, certificateRepository } from './repository.js';
import { CertificateValidator } from './validator.js';
import { CertificateVerificationService } from './verificationService.js';
import { StructureRepository } from '../structure/repository.js';
import { notificationService } from '../notifications/service.js';

export interface AuthenticatedUserContext {
  id: string;
  name: string;
  email: string;
  role: string;
  schoolId?: string;
}

export class CertificateService {
  private static instance: CertificateService;
  private repo = certificateRepository;
  private structureRepo = StructureRepository.getInstance();

  private constructor() {}

  public static getInstance(): CertificateService {
    if (!CertificateService.instance) {
      CertificateService.instance = new CertificateService();
    }
    return CertificateService.instance;
  }

  /**
   * Helper: Check if user is an institutional administrator
   */
  private isAdmin(user: AuthenticatedUserContext): boolean {
    return ['SUPER_ADMIN', 'SCHOOL_ADMIN'].includes(user.role);
  }

  /**
   * Helper: Check if parent is linked to student
   */
  private async isParentLinkedToStudent(parentIdOrUserId: string, studentId: string): Promise<boolean> {
    const links = await this.structureRepo.getParentStudentLinks();
    return links.some(
      (link) =>
        (link.parentId === parentIdOrUserId || link.parentEmail === parentIdOrUserId) &&
        link.studentId === studentId
    );
  }

  /**
   * 1. Issue a New Student Certificate (PRD Section 36)
   */
  public async issueCertificate(dto: IssueCertificateDTO, user: AuthenticatedUserContext): Promise<Certificate> {
    // 1. Authorization: Only administrators can issue certificates
    if (!this.isAdmin(user)) {
      throw Object.assign(new Error('Forbidden: Only authorized administrators can issue student certificates.'), {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }

    // 2. Validate input
    const validation = CertificateValidator.validateIssueDTO(dto);
    if (!validation.isValid) {
      throw Object.assign(new Error(`Validation Failed: ${validation.errors.join(' ')}`), {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        details: validation.errors,
      });
    }

    // 3. Verify student exists (Section 45: Valid certificate ownership)
    const student = await this.structureRepo.getStudentById(dto.studentId);
    if (!student) {
      throw Object.assign(new Error(`Student not found with ID: ${dto.studentId}`), {
        statusCode: 404,
        code: 'STUDENT_NOT_FOUND',
      });
    }

    // 4. Resolve School & Academic Year metadata
    const school = (await this.structureRepo.getSchools()).find((s) => s.id === (dto.schoolId || student.schoolId)) || {
      id: student.schoolId || 'sch-oakridge-001',
      name: 'Oakridge International Academy',
      code: 'OAKRIDGE-01',
      affiliationNumber: 'CBSE/AFF/2024/9871',
    };

    const academicYear = (await this.structureRepo.getAcademicYears(school.id)).find(
      (ay) => ay.id === (dto.academicYearId || student.currentAcademicYearId)
    ) || {
      id: student.currentAcademicYearId || 'ay-oakridge-2025',
      name: student.currentAcademicYearName || '2025-2026',
    };

    const currentStats = await this.repo.getStats(school.id);
    const certificateNumber = CertificateVerificationService.generateCertificateNumber(
      dto.type,
      currentStats.totalIssued,
      academicYear.name
    );

    const verificationCode =
      dto.verificationCode && CertificateValidator.validateVerificationCode(dto.verificationCode)
        ? dto.verificationCode.trim().toUpperCase()
        : CertificateVerificationService.generateVerificationCode();

    // Default Titles based on Type
    const defaultTitles: Record<string, string> = {
      TRANSFER_CERTIFICATE: 'School Transfer Certificate',
      CHARACTER_CERTIFICATE: 'Character & Moral Conduct Certificate',
      ACHIEVEMENT_CERTIFICATE: 'Merit & Achievement Award',
      PARTICIPATION_CERTIFICATE: 'Co-Curricular Participation Certificate',
      BONAFIDE_CERTIFICATE: 'Bonafide Student Certificate',
      SPORTS_EXCELLENCE: 'Sports & Athletic Excellence Award',
      ACADEMIC_EXCELLENCE: 'Academic Distinction Certificate',
      LEAVING_CERTIFICATE: 'Official School Leaving Certificate',
    };

    const certId = `cert-${crypto.randomUUID().substring(0, 8)}`;
    const now = new Date().toISOString();

    const newCertificate: Certificate = {
      id: certId,
      certificateNumber,
      verificationCode,
      type: dto.type,
      title: dto.title || defaultTitles[dto.type] || 'Student Certificate',
      description:
        dto.description ||
        `Official certificate issued to ${student.fullName} in recognition of academic and co-curricular standing.`,
      schoolId: school.id,
      schoolName: school.name,
      schoolCode: school.code,
      schoolAffiliation: school.affiliationNumber ? `Affiliation No: ${school.affiliationNumber}` : undefined,
      studentId: student.id,
      studentName: student.fullName,
      admissionNumber: student.admissionNumber,
      rollNumber: student.rollNumber,
      classId: student.currentClassId,
      className: student.currentClassName,
      sectionId: student.currentSectionId,
      sectionName: student.currentSectionName,
      academicYearId: academicYear.id,
      academicYearName: academicYear.name,
      issueDate: dto.issueDate,
      expiryDate: dto.expiryDate,
      status: 'ISSUED',
      issuedBy: user.id,
      issuedByName: user.name,
      issuedByRole: user.role,
      signatoryName: dto.signatoryName || 'Dr. Rajesh Sharma',
      signatoryDesignation: dto.signatoryDesignation || 'Principal & Head of Institution',
      reasonForIssue: dto.reasonForIssue,
      conduct: dto.conduct || 'EXCELLENT',
      remarks: dto.remarks,
      attachment: dto.attachment
        ? {
            fileId: `att-${crypto.randomUUID().substring(0, 8)}`,
            originalName: dto.attachment.originalName,
            mimeType: dto.attachment.mimeType,
            size: dto.attachment.size,
            url: dto.attachment.url || `https://mock-storage.oakridge.edu/certs/${dto.attachment.originalName}`,
            uploadedAt: now,
            isSecurityScanned: true,
          }
        : undefined,
      verificationCount: 0,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await this.repo.create(newCertificate);

    // 5. Audit Logging (PRD Section 51)
    await this.repo.addAuditLog({
      id: `aud-${crypto.randomUUID().substring(0, 8)}`,
      certificateId: saved.id,
      certificateNumber: saved.certificateNumber,
      action: 'CERTIFICATE_ISSUED',
      performedBy: user.id,
      performedByName: user.name,
      performedByRole: user.role,
      timestamp: now,
      details: `Issued ${saved.type} (${saved.certificateNumber}) to student ${student.fullName} (${student.admissionNumber}).`,
    });

    // 6. Notification Integration (PRD Section 13, Stage 13)
    try {
      // Notify student
      await notificationService.sendNotification({
        userId: student.userId || student.id,
        schoolId: saved.schoolId || 'sch-oakridge-001',
        title: `Official Certificate Issued: ${saved.title}`,
        message: `Your ${saved.title} (No: ${saved.certificateNumber}) has been officially issued by ${saved.schoolName}. You can view and download it from your Certificates vault.`,
        type: 'SYSTEM_ALERT',
        actionUrl: '/certificates',
      });

      // Notify linked parents
      const links = await this.structureRepo.getParentStudentLinks();
      const parentLinks = links.filter((l) => l.studentId === student.id);
      for (const pl of parentLinks) {
        await notificationService.sendNotification({
          userId: pl.parentId,
          schoolId: saved.schoolId || 'sch-oakridge-001',
          title: `New Certificate Issued for ${student.fullName}`,
          message: `An official certificate (${saved.title} - ${saved.certificateNumber}) has been issued for your child ${student.fullName}.`,
          type: 'SYSTEM_ALERT',
          actionUrl: '/certificates',
        });
      }
    } catch (notifErr) {
      console.warn('[Certificates] Notification trigger non-blocking error:', notifErr);
    }

    return saved;
  }

  /**
   * 2. Get Certificates with Multi-Role Authorization & Filtering (Rule 3)
   */
  public async getCertificates(
    query: CertificateFilterQuery,
    user: AuthenticatedUserContext
  ): Promise<PaginatedCertificatesResponse> {
    const filterQuery: CertificateFilterQuery = { ...query };

    // Authorization Enforcement (Rule 3)
    if (user.role === 'STUDENT') {
      // Student can ONLY access own certificates
      // Map user.id or find student
      const students = await this.structureRepo.getStudents();
      const match = students.find((s) => s.userId === user.id || s.id === user.id);
      const studentId = match ? match.id : user.id;
      filterQuery.studentId = studentId;
    } else if (user.role === 'PARENT') {
      // Parent can ONLY access linked children's certificates
      const links = await this.structureRepo.getParentStudentLinks();
      const linkedStudentIds = links
        .filter((l) => l.parentId === user.id || l.parentEmail === user.email)
        .map((l) => l.studentId);

      if (filterQuery.studentId) {
        if (!linkedStudentIds.includes(filterQuery.studentId) && linkedStudentIds.length > 0) {
          throw Object.assign(new Error('Forbidden: You can only access certificates of your linked children.'), {
            statusCode: 403,
            code: 'FORBIDDEN',
          });
        }
      } else {
        // If parent has linked children, filter by them
        if (linkedStudentIds.length > 0) {
          filterQuery.studentId = linkedStudentIds[0]; // Default to primary child if unspecified
        }
      }
    } else if (!this.isAdmin(user)) {
      // Teachers: restricted to school
      if (user.schoolId) {
        filterQuery.schoolId = user.schoolId;
      }
    }

    return this.repo.getCertificates(filterQuery);
  }

  /**
   * 3. Get Certificate by ID (with Ownership Check)
   */
  public async getCertificateById(id: string, user: AuthenticatedUserContext): Promise<Certificate> {
    const cert = await this.repo.findById(id);
    if (!cert) {
      throw Object.assign(new Error('Certificate not found.'), {
        statusCode: 404,
        code: 'CERTIFICATE_NOT_FOUND',
      });
    }

    // Role-based Access Control (Rule 3)
    if (user.role === 'STUDENT') {
      const students = await this.structureRepo.getStudents();
      const match = students.find((s) => s.userId === user.id || s.id === user.id);
      const currentStudentId = match ? match.id : user.id;

      if (cert.studentId !== currentStudentId) {
        throw Object.assign(new Error('Forbidden: You can only access your own certificates (Rule 3).'), {
          statusCode: 403,
          code: 'FORBIDDEN',
        });
      }
    } else if (user.role === 'PARENT') {
      const isLinked = await this.isParentLinkedToStudent(user.id, cert.studentId);
      if (!isLinked) {
        throw Object.assign(new Error('Forbidden: You can only access certificates of your linked children.'), {
          statusCode: 403,
          code: 'FORBIDDEN',
        });
      }
    }

    return cert;
  }

  /**
   * 4. Update Certificate (Admin only, with Audit Logging)
   */
  public async updateCertificate(
    id: string,
    dto: UpdateCertificateDTO,
    user: AuthenticatedUserContext
  ): Promise<Certificate> {
    if (!this.isAdmin(user)) {
      throw Object.assign(new Error('Forbidden: Only authorized administrators can modify certificates.'), {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }

    const validation = CertificateValidator.validateUpdateDTO(dto);
    if (!validation.isValid) {
      throw Object.assign(new Error(`Validation Failed: ${validation.errors.join(' ')}`), {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        details: validation.errors,
      });
    }

    const existing = await this.repo.findById(id);
    if (!existing || existing.isDeleted) {
      throw Object.assign(new Error('Certificate not found or has been revoked.'), {
        statusCode: 404,
        code: 'CERTIFICATE_NOT_FOUND',
      });
    }

    const updates: Partial<Certificate> = {};
    if (dto.title) updates.title = dto.title;
    if (dto.description) updates.description = dto.description;
    if (dto.signatoryName) updates.signatoryName = dto.signatoryName;
    if (dto.signatoryDesignation) updates.signatoryDesignation = dto.signatoryDesignation;
    if (dto.reasonForIssue !== undefined) updates.reasonForIssue = dto.reasonForIssue;
    if (dto.conduct) updates.conduct = dto.conduct;
    if (dto.remarks !== undefined) updates.remarks = dto.remarks;
    if (dto.status) updates.status = dto.status;
    if (dto.expiryDate !== undefined) updates.expiryDate = dto.expiryDate;

    if (dto.attachment) {
      updates.attachment = {
        fileId: `att-${crypto.randomUUID().substring(0, 8)}`,
        originalName: dto.attachment.originalName,
        mimeType: dto.attachment.mimeType,
        size: dto.attachment.size,
        url: dto.attachment.url || `https://mock-storage.oakridge.edu/certs/${dto.attachment.originalName}`,
        uploadedAt: new Date().toISOString(),
        isSecurityScanned: true,
      };
    }

    const updated = await this.repo.update(id, updates);
    if (!updated) {
      throw Object.assign(new Error('Failed to update certificate.'), { statusCode: 500 });
    }

    // Audit log (PRD Section 51)
    await this.repo.addAuditLog({
      id: `aud-${crypto.randomUUID().substring(0, 8)}`,
      certificateId: updated.id,
      certificateNumber: updated.certificateNumber,
      action: 'CERTIFICATE_UPDATED',
      performedBy: user.id,
      performedByName: user.name,
      performedByRole: user.role,
      timestamp: new Date().toISOString(),
      details: `Updated certificate details for ${updated.certificateNumber} (${updated.studentName}).`,
    });

    return updated;
  }

  /**
   * 5. Soft Delete / Revoke Certificate with Audit Logging (Section 72)
   */
  public async softDeleteCertificate(
    id: string,
    dto: SoftDeleteCertificateDTO,
    user: AuthenticatedUserContext
  ): Promise<Certificate> {
    if (!this.isAdmin(user)) {
      throw Object.assign(new Error('Forbidden: Only authorized administrators can revoke certificates.'), {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }

    const validation = CertificateValidator.validateDeleteDTO(dto);
    if (!validation.isValid) {
      throw Object.assign(new Error(`Validation Failed: ${validation.errors.join(' ')}`), {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        details: validation.errors,
      });
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw Object.assign(new Error('Certificate not found.'), {
        statusCode: 404,
        code: 'CERTIFICATE_NOT_FOUND',
      });
    }

    if (existing.isDeleted) {
      throw Object.assign(new Error('Certificate is already revoked / deleted.'), {
        statusCode: 400,
        code: 'ALREADY_DELETED',
      });
    }

    const deleted = await this.repo.softDelete(id, user.id, user.name, dto.reason);
    if (!deleted) {
      throw Object.assign(new Error('Failed to revoke certificate.'), { statusCode: 500 });
    }

    // Audit log (PRD Section 51)
    await this.repo.addAuditLog({
      id: `aud-${crypto.randomUUID().substring(0, 8)}`,
      certificateId: deleted.id,
      certificateNumber: deleted.certificateNumber,
      action: 'CERTIFICATE_DELETED',
      performedBy: user.id,
      performedByName: user.name,
      performedByRole: user.role,
      timestamp: new Date().toISOString(),
      details: `Revoked certificate ${deleted.certificateNumber} (${deleted.studentName}). Reason: ${dto.reason}`,
    });

    return deleted;
  }

  /**
   * 6. Public Certificate Verification (Anti-enumeration security)
   */
  public async verifyCertificate(codeOrNumber: string): Promise<CertificateVerificationResult> {
    if (!codeOrNumber || typeof codeOrNumber !== 'string' || !codeOrNumber.trim()) {
      throw Object.assign(new Error('Verification code or certificate number is required.'), {
        statusCode: 400,
        code: 'INVALID_CODE',
      });
    }

    const cleanInput = codeOrNumber.trim().toUpperCase();

    let cert = await this.repo.findByVerificationCode(cleanInput);
    if (!cert) {
      cert = await this.repo.findByCertificateNumber(cleanInput);
    }

    // Anti-enumeration: If not found or revoked/deleted, return 404 without leaking whether record exists
    if (!cert || cert.isDeleted || cert.status === 'REVOKED') {
      throw Object.assign(
        new Error('Certificate not found or is no longer valid. Please check the verification code and try again.'),
        {
          statusCode: 404,
          code: 'CERTIFICATE_NOT_FOUND_OR_REVOKED',
        }
      );
    }

    // Increment verification counter and update timestamp
    await this.repo.incrementVerificationCount(cert.id);

    // Record verification audit
    await this.repo.addAuditLog({
      id: `aud-${crypto.randomUUID().substring(0, 8)}`,
      certificateId: cert.id,
      certificateNumber: cert.certificateNumber,
      action: 'CERTIFICATE_VERIFIED',
      performedBy: 'PUBLIC_VERIFIER',
      performedByName: 'External Verification Portal',
      performedByRole: 'VERIFIER',
      timestamp: new Date().toISOString(),
      details: `Public certificate authenticity verified via code/number: ${cleanInput}`,
    });

    return CertificateVerificationService.formatVerificationResult(cert);
  }

  /**
   * 7. Secure File Download & Access Enforcement (Rule 7)
   */
  public async getSecureDownloadAccess(id: string, user: AuthenticatedUserContext): Promise<{ certificate: Certificate; downloadUrl: string }> {
    const cert = await this.getCertificateById(id, user);

    if (!cert.attachment) {
      throw Object.assign(new Error('This certificate has no attached binary document.'), {
        statusCode: 404,
        code: 'ATTACHMENT_NOT_FOUND',
      });
    }

    // Audit log for secure file access (PRD Section 51)
    await this.repo.addAuditLog({
      id: `aud-${crypto.randomUUID().substring(0, 8)}`,
      certificateId: cert.id,
      certificateNumber: cert.certificateNumber,
      action: 'CERTIFICATE_DOWNLOADED',
      performedBy: user.id,
      performedByName: user.name,
      performedByRole: user.role,
      timestamp: new Date().toISOString(),
      details: `Downloaded attached certificate document: ${cert.attachment.originalName}`,
    });

    return {
      certificate: cert,
      downloadUrl: cert.attachment.url,
    };
  }

  /**
   * 8. Get Audit Logs
   */
  public async getAuditLogs(certificateId: string | undefined, user: AuthenticatedUserContext): Promise<CertificateAuditLog[]> {
    if (!this.isAdmin(user)) {
      throw Object.assign(new Error('Forbidden: Only administrators can inspect certificate audit logs.'), {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }
    return this.repo.getAuditLogs(certificateId);
  }
}

export const certificateService = CertificateService.getInstance();
