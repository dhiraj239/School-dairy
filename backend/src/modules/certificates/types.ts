/**
 * @file Certificate Module Types
 * @module @school-diary/backend/modules/certificates/types
 * @description Type definitions for Student Certificates, Verification, Audit Trail, and Issuance (PRD Section 36, 45, 51, 68, 85, 88).
 */

export type CertificateType =
  | 'TRANSFER_CERTIFICATE'
  | 'CHARACTER_CERTIFICATE'
  | 'ACHIEVEMENT_CERTIFICATE'
  | 'PARTICIPATION_CERTIFICATE'
  | 'BONAFIDE_CERTIFICATE'
  | 'SPORTS_EXCELLENCE'
  | 'ACADEMIC_EXCELLENCE'
  | 'LEAVING_CERTIFICATE';

export type CertificateStatus = 'ISSUED' | 'VERIFIED' | 'EXPIRED' | 'REVOKED';

export type StudentConduct = 'EXCELLENT' | 'VERY_GOOD' | 'GOOD' | 'SATISFACTORY';

export interface CertificateAttachment {
  fileId: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt: string;
  isSecurityScanned: boolean;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  verificationCode: string;
  type: CertificateType;
  title: string;
  description: string;
  schoolId: string;
  schoolName: string;
  schoolCode?: string;
  schoolAffiliation?: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  rollNumber?: string;
  classId: string;
  className: string;
  sectionId?: string;
  sectionName?: string;
  academicYearId: string;
  academicYearName: string;
  issueDate: string; // YYYY-MM-DD
  expiryDate?: string; // YYYY-MM-DD (optional for temporary certificates)
  status: CertificateStatus;
  issuedBy: string;
  issuedByName: string;
  issuedByRole: string;
  signatoryName: string;
  signatoryDesignation: string;
  reasonForIssue?: string;
  conduct?: StudentConduct;
  remarks?: string;
  attachment?: CertificateAttachment;
  verificationCount: number;
  lastVerifiedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
  deletedByName?: string;
  deletedReason?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface IssueCertificateDTO {
  type: CertificateType;
  title?: string;
  description?: string;
  schoolId?: string;
  studentId: string;
  academicYearId?: string;
  classId?: string;
  sectionId?: string;
  issueDate: string;
  expiryDate?: string;
  signatoryName?: string;
  signatoryDesignation?: string;
  reasonForIssue?: string;
  conduct?: StudentConduct;
  remarks?: string;
  verificationCode?: string;
  autoGenerateCode?: boolean;
  attachment?: {
    originalName: string;
    mimeType: string;
    size: number;
    url?: string;
  };
  metadata?: Record<string, any>;
}

export interface UpdateCertificateDTO {
  title?: string;
  description?: string;
  signatoryName?: string;
  signatoryDesignation?: string;
  reasonForIssue?: string;
  conduct?: StudentConduct;
  remarks?: string;
  status?: CertificateStatus;
  expiryDate?: string;
  attachment?: {
    originalName: string;
    mimeType: string;
    size: number;
    url?: string;
  };
  metadata?: Record<string, any>;
}

export interface SoftDeleteCertificateDTO {
  reason: string;
}

export interface CertificateFilterQuery {
  page?: number;
  limit?: number;
  search?: string;
  type?: CertificateType | 'ALL';
  status?: CertificateStatus | 'ALL';
  schoolId?: string;
  studentId?: string;
  classId?: string;
  academicYearId?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: 'issueDate' | 'createdAt' | 'studentName' | 'certificateNumber';
  sortOrder?: 'asc' | 'desc';
  includeDeleted?: boolean;
}

export interface PaginatedCertificatesResponse {
  certificates: Certificate[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: CertificateStats;
}

export interface CertificateStats {
  totalIssued: number;
  activeCount: number;
  verifiedCount: number;
  revokedCount: number;
  typeDistribution: Record<CertificateType, number>;
  totalVerifications: number;
}

export interface CertificateVerificationResult {
  isValid: boolean;
  verificationCode: string;
  certificateNumber: string;
  type: CertificateType;
  typeName: string;
  title: string;
  description: string;
  schoolName: string;
  schoolAffiliation?: string;
  studentName: string;
  admissionNumber: string;
  className: string;
  issueDate: string;
  status: CertificateStatus;
  signatoryName: string;
  signatoryDesignation: string;
  issuedAt: string;
  verifiedAt: string;
  digitalSignatureHash: string;
}

export type CertificateAuditAction =
  | 'CERTIFICATE_ISSUED'
  | 'CERTIFICATE_UPDATED'
  | 'CERTIFICATE_DELETED'
  | 'CERTIFICATE_VERIFIED'
  | 'CERTIFICATE_DOWNLOADED';

export interface CertificateAuditLog {
  id: string;
  certificateId: string;
  certificateNumber: string;
  action: CertificateAuditAction;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  timestamp: string;
  details: string;
  metadata?: Record<string, any>;
}
