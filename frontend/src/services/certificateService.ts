/**
 * @file Certificate API Client & Utilities
 * @module @school-diary/frontend/services/certificateService
 * @description Client service for Certificate Issuance, Student/Parent Access, Public Verification, and Security Audit (PRD Section 36, 45, 51, 68, 85, 88).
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
  issueDate: string;
  expiryDate?: string;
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

export interface CertificateAuditLog {
  id: string;
  certificateId: string;
  certificateNumber: string;
  action: string;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  timestamp: string;
  details: string;
  metadata?: Record<string, any>;
}

class CertificateServiceClient {
  private baseUrl = '/api/v1/certificates';

  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const userId = localStorage.getItem('x-dev-user-id');
    const userRole = localStorage.getItem('x-dev-user-role');
    const schoolId = localStorage.getItem('x-dev-school-id');

    if (userId) headers['x-user-id'] = userId;
    if (userRole) headers['x-user-role'] = userRole;
    if (schoolId) headers['x-school-id'] = schoolId;

    return headers;
  }

  async getCertificates(query: CertificateFilterQuery = {}): Promise<PaginatedCertificatesResponse> {
    const params = new URLSearchParams();
    if (query.page) params.append('page', query.page.toString());
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.search) params.append('search', query.search);
    if (query.type && query.type !== 'ALL') params.append('type', query.type);
    if (query.status && query.status !== 'ALL') params.append('status', query.status);
    if (query.schoolId && query.schoolId !== 'ALL') params.append('schoolId', query.schoolId);
    if (query.studentId) params.append('studentId', query.studentId);
    if (query.classId && query.classId !== 'ALL') params.append('classId', query.classId);
    if (query.academicYearId && query.academicYearId !== 'ALL') params.append('academicYearId', query.academicYearId);
    if (query.fromDate) params.append('fromDate', query.fromDate);
    if (query.toDate) params.append('toDate', query.toDate);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);
    if (query.includeDeleted) params.append('includeDeleted', 'true');

    const res = await fetch(`${this.baseUrl}?${params.toString()}`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to fetch certificates');
    }
    return json.data;
  }

  async getStats(): Promise<CertificateStats> {
    const res = await fetch(`${this.baseUrl}/stats`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to fetch certificate statistics');
    }
    return json.data;
  }

  async getCertificateById(id: string): Promise<Certificate> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Certificate not found');
    }
    return json.data;
  }

  async issueCertificate(dto: IssueCertificateDTO): Promise<Certificate> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to issue certificate');
    }
    return json.data;
  }

  async updateCertificate(id: string, dto: UpdateCertificateDTO): Promise<Certificate> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to update certificate');
    }
    return json.data;
  }

  async softDeleteCertificate(id: string, reason: string): Promise<Certificate> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
      body: JSON.stringify({ reason }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to revoke certificate');
    }
    return json.data;
  }

  async verifyCertificate(codeOrNumber: string): Promise<CertificateVerificationResult> {
    const res = await fetch(`${this.baseUrl}/verify/${encodeURIComponent(codeOrNumber)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Certificate not found or invalid');
    }
    return json.data;
  }

  async getStudentCertificates(studentId: string): Promise<Certificate[]> {
    const res = await fetch(`${this.baseUrl}/student/${studentId}`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve student certificates');
    }
    return json.data;
  }

  async downloadAttachment(id: string): Promise<{ downloadUrl: string; attachment: CertificateAttachment }> {
    const res = await fetch(`${this.baseUrl}/${id}/download`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to authorize secure document download');
    }
    return json.data;
  }

  async getAuditLogs(certificateId?: string): Promise<CertificateAuditLog[]> {
    const url = certificateId ? `${this.baseUrl}/${certificateId}/audits` : `${this.baseUrl}/audits`;
    const res = await fetch(url, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve certificate audit logs');
    }
    return json.data;
  }

  // Visual & Presentation Format Helpers
  getTypeMeta(type: CertificateType): { label: string; badgeClass: string; iconName: string; description: string } {
    switch (type) {
      case 'TRANSFER_CERTIFICATE':
        return {
          label: 'Transfer Certificate (TC)',
          badgeClass: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
          iconName: 'FileText',
          description: 'Official CBSE/State Board migration and dues clearance certificate.',
        };
      case 'CHARACTER_CERTIFICATE':
        return {
          label: 'Character Certificate',
          badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
          iconName: 'ShieldCheck',
          description: 'Institutional certification of moral conduct and discipline.',
        };
      case 'ACHIEVEMENT_CERTIFICATE':
        return {
          label: 'Achievement Award',
          badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          iconName: 'Award',
          description: 'Conferred for outstanding academic merit and distinction.',
        };
      case 'PARTICIPATION_CERTIFICATE':
        return {
          label: 'Participation Certificate',
          badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
          iconName: 'Sparkles',
          description: 'Activity, workshop, or competition participation recognition.',
        };
      case 'BONAFIDE_CERTIFICATE':
        return {
          label: 'Bonafide Student Certificate',
          badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
          iconName: 'BookOpen',
          description: 'Proof of regular enrollment for passports, visas, or banking.',
        };
      case 'SPORTS_EXCELLENCE':
        return {
          label: 'Sports Excellence Award',
          badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
          iconName: 'Trophy',
          description: 'Athletic achievement, championship, or sportsmanship honor.',
        };
      case 'ACADEMIC_EXCELLENCE':
        return {
          label: 'Academic Excellence Award',
          badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
          iconName: 'GraduationCap',
          description: 'Conferred for top rank, perfect grade point, or subject honors.',
        };
      case 'LEAVING_CERTIFICATE':
        return {
          label: 'School Leaving Certificate',
          badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
          iconName: 'LogOut',
          description: 'Formal course completion and institutional graduation certificate.',
        };
      default:
        return {
          label: type,
          badgeClass: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
          iconName: 'Award',
          description: 'Institutional student certificate.',
        };
    }
  }

  getStatusBadge(status: CertificateStatus): { label: string; bg: string; text: string; border: string } {
    switch (status) {
      case 'ISSUED':
        return {
          label: 'Official / Active',
          bg: 'bg-emerald-500/10',
          text: 'text-emerald-400',
          border: 'border-emerald-500/30',
        };
      case 'VERIFIED':
        return {
          label: 'Verified Authentic',
          bg: 'bg-blue-500/10',
          text: 'text-blue-400',
          border: 'border-blue-500/30',
        };
      case 'EXPIRED':
        return {
          label: 'Expired',
          bg: 'bg-amber-500/10',
          text: 'text-amber-400',
          border: 'border-amber-500/30',
        };
      case 'REVOKED':
        return {
          label: 'Revoked / Archived',
          bg: 'bg-rose-500/10',
          text: 'text-rose-400',
          border: 'border-rose-500/30',
        };
      default:
        return {
          label: status,
          bg: 'bg-slate-500/10',
          text: 'text-slate-400',
          border: 'border-slate-500/30',
        };
    }
  }
}

export const certificateService = new CertificateServiceClient();
