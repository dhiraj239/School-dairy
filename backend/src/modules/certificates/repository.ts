/**
 * @file Certificates Data Access Repository
 * @module @school-diary/backend/modules/certificates/repository
 * @description In-memory multi-tenant transactional store for Student Certificates and Verification Logs (PRD Section 36, 45, 51, 68, 85, 88).
 */

import {
  Certificate,
  CertificateFilterQuery,
  CertificateStats,
  PaginatedCertificatesResponse,
  CertificateAuditLog,
  CertificateType,
} from './types.js';
import { CertificateVerificationService } from './verificationService.js';
import { StructureRepository } from '../structure/repository.js';

export class CertificateRepository {
  private static instance: CertificateRepository;
  private certificates: Map<string, Certificate> = new Map();
  private auditLogs: CertificateAuditLog[] = [];

  private constructor() {
    this.seedCertificatesData();
  }

  public static getInstance(): CertificateRepository {
    if (!CertificateRepository.instance) {
      CertificateRepository.instance = new CertificateRepository();
    }
    return CertificateRepository.instance;
  }

  /**
   * Seed authentic institutional certificate records
   */
  private seedCertificatesData(): void {
    const initialCertificates: Certificate[] = [
      // 1. Aarav Kumar - Academic Excellence Award
      {
        id: 'cert-oak-2026-001',
        certificateNumber: 'OAK/AE/2026/0001',
        verificationCode: 'OAK-VRF-9821-X7K4',
        type: 'ACADEMIC_EXCELLENCE',
        title: 'Academic Excellence Award - Class 10 Distinction',
        description: 'Awarded in recognition of exceptional academic merit and outstanding aggregate performance in Class 10 Term Examinations with Grade Point 10.0 (A1) in Mathematics and Natural Sciences.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        admissionNumber: 'ADM-2024-0101',
        rollNumber: '12',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-08-01',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Dr. Rajesh Sharma',
        signatoryDesignation: 'Principal & Head of Institution',
        conduct: 'EXCELLENT',
        remarks: 'Exemplary academic discipline and analytical proficiency.',
        attachment: {
          fileId: 'att-cert-001',
          originalName: 'Aarav_Kumar_Academic_Excellence_2026.pdf',
          mimeType: 'application/pdf',
          size: 142850,
          url: 'https://mock-storage.oakridge.edu/certs/Aarav_Kumar_Academic_Excellence_2026.pdf',
          uploadedAt: '2026-08-01T09:30:00Z',
          isSecurityScanned: true,
        },
        verificationCount: 4,
        lastVerifiedAt: '2026-08-15T14:20:00Z',
        isDeleted: false,
        createdAt: '2026-08-01T09:30:00Z',
        updatedAt: '2026-08-15T14:20:00Z',
      },

      // 2. Aarav Kumar - Sports Excellence Certificate
      {
        id: 'cert-oak-2026-002',
        certificateNumber: 'OAK/SE/2026/0002',
        verificationCode: 'OAK-VRF-4419-M9P2',
        type: 'SPORTS_EXCELLENCE',
        title: 'Inter-School Basketball Championship - Most Valuable Player',
        description: 'Certified that Aarav Kumar represented Oakridge Academy in the Mumbai Inter-School Athletic Meet 2026 and was conferred the Gold Medal and Tournament MVP.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        admissionNumber: 'ADM-2024-0101',
        rollNumber: '12',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-07-20',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Col. Sanjeev Bakshi',
        signatoryDesignation: 'Director of Physical Education',
        conduct: 'EXCELLENT',
        remarks: 'Exemplary teamwork, leadership on the court, and sportsmanship.',
        attachment: {
          fileId: 'att-cert-002',
          originalName: 'Aarav_Kumar_Sports_Excellence_2026.pdf',
          mimeType: 'application/pdf',
          size: 215400,
          url: 'https://mock-storage.oakridge.edu/certs/Aarav_Kumar_Sports_Excellence_2026.pdf',
          uploadedAt: '2026-07-20T11:00:00Z',
          isSecurityScanned: true,
        },
        verificationCount: 2,
        lastVerifiedAt: '2026-08-05T10:15:00Z',
        isDeleted: false,
        createdAt: '2026-07-20T11:00:00Z',
        updatedAt: '2026-08-05T10:15:00Z',
      },

      // 3. Diya Sharma - Character Certificate
      {
        id: 'cert-oak-2026-003',
        certificateNumber: 'OAK/CC/2026/0003',
        verificationCode: 'OAK-VRF-3381-Q8W1',
        type: 'CHARACTER_CERTIFICATE',
        title: 'Institutional Character & Moral Conduct Certificate',
        description: 'This is to certify that Diya Sharma, daughter of Ramesh Sharma, is a bonafide student of Class 10 Section A. To the best of our knowledge, she bears exemplary moral character, civic obedience, and a helpful disposition.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-diya-02',
        studentName: 'Diya Sharma',
        admissionNumber: 'ADM-2024-0102',
        rollNumber: '15',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-07-15',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Dr. Rajesh Sharma',
        signatoryDesignation: 'Principal & Head of Institution',
        conduct: 'EXCELLENT',
        remarks: 'Active student council member and peer tutor.',
        attachment: {
          fileId: 'att-cert-003',
          originalName: 'Diya_Sharma_Character_Certificate.pdf',
          mimeType: 'application/pdf',
          size: 110200,
          url: 'https://mock-storage.oakridge.edu/certs/Diya_Sharma_Character_Certificate.pdf',
          uploadedAt: '2026-07-15T08:00:00Z',
          isSecurityScanned: true,
        },
        verificationCount: 1,
        lastVerifiedAt: '2026-07-28T09:12:00Z',
        isDeleted: false,
        createdAt: '2026-07-15T08:00:00Z',
        updatedAt: '2026-07-28T09:12:00Z',
      },

      // 4. Diya Sharma - Bonafide Certificate
      {
        id: 'cert-oak-2026-004',
        certificateNumber: 'OAK/BC/2026/0004',
        verificationCode: 'OAK-VRF-5592-K2L8',
        type: 'BONAFIDE_CERTIFICATE',
        title: 'Bonafide Student Certificate for Passport & Travel',
        description: 'Certified that Diya Sharma is a regular and bonafide student of Class 10 at Oakridge International Academy for the academic year 2025-2026.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-diya-02',
        studentName: 'Diya Sharma',
        admissionNumber: 'ADM-2024-0102',
        rollNumber: '15',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-06-10',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Mrs. S. Venkatraman',
        signatoryDesignation: 'Registrar & Head of Admissions',
        conduct: 'VERY_GOOD',
        remarks: 'Issued upon request for official consular identification verification.',
        attachment: {
          fileId: 'att-cert-004',
          originalName: 'Diya_Sharma_Bonafide_Certificate.pdf',
          mimeType: 'application/pdf',
          size: 98000,
          url: 'https://mock-storage.oakridge.edu/certs/Diya_Sharma_Bonafide_Certificate.pdf',
          uploadedAt: '2026-06-10T12:00:00Z',
          isSecurityScanned: true,
        },
        verificationCount: 3,
        lastVerifiedAt: '2026-06-18T16:45:00Z',
        isDeleted: false,
        createdAt: '2026-06-10T12:00:00Z',
        updatedAt: '2026-06-18T16:45:00Z',
      },

      // 5. Kavya Patel - Participation Certificate
      {
        id: 'cert-oak-2026-005',
        certificateNumber: 'OAK/PC/2026/0005',
        verificationCode: 'OAK-VRF-7741-B4N9',
        type: 'PARTICIPATION_CERTIFICATE',
        title: 'National Science Olympiad 2026 - Regional Finalist',
        description: 'Awarded to Kavya Patel for commendable participation and securing Regional Rank 14 in the 26th National Science & Astronomy Olympiad.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-kavya-03',
        studentName: 'Kavya Patel',
        admissionNumber: 'ADM-2024-0103',
        rollNumber: '08',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10b',
        sectionName: 'B',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-05-18',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Prof. N. K. Swaminathan',
        signatoryDesignation: 'Dean of STEM Research',
        conduct: 'EXCELLENT',
        remarks: 'Demonstrated superior research rigor in theoretical physics.',
        verificationCount: 1,
        lastVerifiedAt: '2026-06-01T11:20:00Z',
        isDeleted: false,
        createdAt: '2026-05-18T14:00:00Z',
        updatedAt: '2026-06-01T11:20:00Z',
      },

      // 6. Aarav Kumar - Transfer Certificate (Official CBSE Format TC)
      {
        id: 'cert-oak-2026-006',
        certificateNumber: 'OAK/TC/2026/0006',
        verificationCode: 'OAK-VRF-1123-Z8V7',
        type: 'TRANSFER_CERTIFICATE',
        title: 'School Transfer Certificate (CBSE Formal Migration)',
        description: 'Transfer certificate issued in accordance with CBSE Affiliation Byelaws certifying completion of Class 9 and clearance of all institutional dues and library securities.',
        schoolId: 'sch-oakridge-001',
        schoolName: 'Oakridge International Academy',
        schoolCode: 'OAKRIDGE-01',
        schoolAffiliation: 'CBSE Affiliation No: CBSE/AFF/2024/9871',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        admissionNumber: 'ADM-2024-0101',
        rollNumber: '12',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        issueDate: '2026-08-10',
        status: 'ISSUED',
        issuedBy: 'usr-admin-01',
        issuedByName: 'Dr. Rajesh Sharma',
        issuedByRole: 'SCHOOL_ADMIN',
        signatoryName: 'Dr. Rajesh Sharma',
        signatoryDesignation: 'Principal & Head of Institution',
        reasonForIssue: 'Parent relocation / Higher secondary stream enrollment',
        conduct: 'EXCELLENT',
        remarks: 'Passed all terminal qualifying exams. Dues cleared in full. Total school working days: 210, Days attended: 198.',
        attachment: {
          fileId: 'att-cert-006',
          originalName: 'Aarav_Kumar_Transfer_Certificate_Official.pdf',
          mimeType: 'application/pdf',
          size: 320000,
          url: 'https://mock-storage.oakridge.edu/certs/Aarav_Kumar_Transfer_Certificate_Official.pdf',
          uploadedAt: '2026-08-10T15:30:00Z',
          isSecurityScanned: true,
        },
        verificationCount: 8,
        lastVerifiedAt: '2026-08-20T17:00:00Z',
        isDeleted: false,
        createdAt: '2026-08-10T15:30:00Z',
        updatedAt: '2026-08-20T17:00:00Z',
      },
    ];

    initialCertificates.forEach((c) => this.certificates.set(c.id, c));

    // Seed initial audit log entries
    this.auditLogs = [
      {
        id: 'aud-cert-001',
        certificateId: 'cert-oak-2026-001',
        certificateNumber: 'OAK/AE/2026/0001',
        action: 'CERTIFICATE_ISSUED',
        performedBy: 'usr-admin-01',
        performedByName: 'Dr. Rajesh Sharma',
        performedByRole: 'SCHOOL_ADMIN',
        timestamp: '2026-08-01T09:30:00Z',
        details: 'Issued Academic Excellence Award for Aarav Kumar (ADM-2024-0101)',
      },
      {
        id: 'aud-cert-002',
        certificateId: 'cert-oak-2026-006',
        certificateNumber: 'OAK/TC/2026/0006',
        action: 'CERTIFICATE_ISSUED',
        performedBy: 'usr-admin-01',
        performedByName: 'Dr. Rajesh Sharma',
        performedByRole: 'SCHOOL_ADMIN',
        timestamp: '2026-08-10T15:30:00Z',
        details: 'Issued Official Transfer Certificate for Aarav Kumar upon parental request',
      },
      {
        id: 'aud-cert-003',
        certificateId: 'cert-oak-2026-006',
        certificateNumber: 'OAK/TC/2026/0006',
        action: 'CERTIFICATE_VERIFIED',
        performedBy: 'PUBLIC_GUEST',
        performedByName: 'External Verification Portal',
        performedByRole: 'VERIFIER',
        timestamp: '2026-08-20T17:00:00Z',
        details: 'Authenticity verified via verification code OAK-VRF-1123-Z8V7',
      },
    ];
  }

  // ==========================================
  // READ OPERATIONS
  // ==========================================

  public async findById(id: string): Promise<Certificate | null> {
    const cert = this.certificates.get(id);
    if (!cert) return null;
    return { ...cert };
  }

  public async findByVerificationCode(code: string): Promise<Certificate | null> {
    const normalized = code.trim().toUpperCase();
    for (const cert of this.certificates.values()) {
      if (cert.verificationCode.toUpperCase() === normalized) {
        return { ...cert };
      }
    }
    return null;
  }

  public async findByCertificateNumber(num: string): Promise<Certificate | null> {
    const normalized = num.trim().toUpperCase();
    for (const cert of this.certificates.values()) {
      if (cert.certificateNumber.toUpperCase() === normalized) {
        return { ...cert };
      }
    }
    return null;
  }

  public async getCertificates(query: CertificateFilterQuery = {}): Promise<PaginatedCertificatesResponse> {
    let list = Array.from(this.certificates.values());

    // 1. Soft deletion filter
    if (!query.includeDeleted) {
      list = list.filter((c) => !c.isDeleted);
    }

    // 2. School Filter
    if (query.schoolId && query.schoolId !== 'ALL') {
      list = list.filter((c) => c.schoolId === query.schoolId);
    }

    // 3. Student Filter
    if (query.studentId) {
      list = list.filter((c) => c.studentId === query.studentId);
    }

    // 4. Class Filter
    if (query.classId && query.classId !== 'ALL') {
      list = list.filter((c) => c.classId === query.classId);
    }

    // 5. Type Filter
    if (query.type && query.type !== 'ALL') {
      list = list.filter((c) => c.type === query.type);
    }

    // 6. Status Filter
    if (query.status && query.status !== 'ALL') {
      list = list.filter((c) => c.status === query.status);
    }

    // 7. Academic Year Filter
    if (query.academicYearId && query.academicYearId !== 'ALL') {
      list = list.filter((c) => c.academicYearId === query.academicYearId);
    }

    // 8. Date Range Filter
    if (query.fromDate) {
      list = list.filter((c) => c.issueDate >= query.fromDate!);
    }
    if (query.toDate) {
      list = list.filter((c) => c.issueDate <= query.toDate!);
    }

    // 9. Search Query Filter
    if (query.search && query.search.trim()) {
      const q = query.search.trim().toLowerCase();
      list = list.filter((c) =>
        c.studentName.toLowerCase().includes(q) ||
        c.admissionNumber.toLowerCase().includes(q) ||
        c.certificateNumber.toLowerCase().includes(q) ||
        c.verificationCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.className.toLowerCase().includes(q)
      );
    }

    // Sort order
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    list.sort((a, b) => {
      let valA = (a as any)[sortBy] || '';
      let valB = (b as any)[sortBy] || '';
      if (typeof valA === 'string') {
        const cmp = valA.localeCompare(valB);
        return sortOrder === 'asc' ? cmp : -cmp;
      }
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    const total = list.length;
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    const stats = await this.getStats(query.schoolId || 'sch-oakridge-001');

    return {
      certificates: paginated,
      total,
      page,
      limit,
      totalPages,
      stats,
    };
  }

  public async getStudentCertificates(studentId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values())
      .filter((c) => c.studentId === studentId && !c.isDeleted)
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }

  // ==========================================
  // WRITE OPERATIONS
  // ==========================================

  public async create(cert: Certificate): Promise<Certificate> {
    this.certificates.set(cert.id, { ...cert });
    return { ...cert };
  }

  public async update(id: string, updates: Partial<Certificate>): Promise<Certificate | null> {
    const existing = this.certificates.get(id);
    if (!existing) return null;

    const updated: Certificate = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.certificates.set(id, updated);
    return { ...updated };
  }

  public async softDelete(
    id: string,
    deletedBy: string,
    deletedByName: string,
    reason: string
  ): Promise<Certificate | null> {
    const existing = this.certificates.get(id);
    if (!existing) return null;

    const updated: Certificate = {
      ...existing,
      isDeleted: true,
      deletedAt: new Date().toISOString(),
      deletedBy,
      deletedByName,
      deletedReason: reason,
      status: 'REVOKED',
      updatedAt: new Date().toISOString(),
    };

    this.certificates.set(id, updated);
    return { ...updated };
  }

  public async incrementVerificationCount(id: string): Promise<void> {
    const cert = this.certificates.get(id);
    if (cert) {
      cert.verificationCount = (cert.verificationCount || 0) + 1;
      cert.lastVerifiedAt = new Date().toISOString();
      this.certificates.set(id, cert);
    }
  }

  // ==========================================
  // STATS & METRICS (PRD Section 68)
  // ==========================================

  public async getStats(schoolId?: string): Promise<CertificateStats> {
    let list = Array.from(this.certificates.values());
    if (schoolId && schoolId !== 'ALL') {
      list = list.filter((c) => c.schoolId === schoolId);
    }

    const typeDistribution: Record<CertificateType, number> = {
      TRANSFER_CERTIFICATE: 0,
      CHARACTER_CERTIFICATE: 0,
      ACHIEVEMENT_CERTIFICATE: 0,
      PARTICIPATION_CERTIFICATE: 0,
      BONAFIDE_CERTIFICATE: 0,
      SPORTS_EXCELLENCE: 0,
      ACADEMIC_EXCELLENCE: 0,
      LEAVING_CERTIFICATE: 0,
    };

    let totalVerifications = 0;
    let activeCount = 0;
    let verifiedCount = 0;
    let revokedCount = 0;

    for (const cert of list) {
      if (cert.isDeleted || cert.status === 'REVOKED') {
        revokedCount++;
      } else {
        activeCount++;
        if (cert.status === 'VERIFIED' || cert.verificationCount > 0) {
          verifiedCount++;
        }
      }

      if (typeDistribution[cert.type] !== undefined) {
        typeDistribution[cert.type]++;
      }
      totalVerifications += cert.verificationCount || 0;
    }

    return {
      totalIssued: list.length,
      activeCount,
      verifiedCount,
      revokedCount,
      typeDistribution,
      totalVerifications,
    };
  }

  // ==========================================
  // AUDIT TRAIL LOGGING (PRD Section 51)
  // ==========================================

  public async addAuditLog(log: CertificateAuditLog): Promise<void> {
    this.auditLogs.unshift(log);
  }

  public async getAuditLogs(certificateId?: string): Promise<CertificateAuditLog[]> {
    if (certificateId) {
      return this.auditLogs.filter((l) => l.certificateId === certificateId);
    }
    return [...this.auditLogs];
  }
}

export const certificateRepository = CertificateRepository.getInstance();
