/**
 * @file Results Management API Client & Utilities
 * @module @school-diary/frontend/services/resultService
 * @description Client service for marks entry, result validation workflow, student report cards, and grade analytics (PRD Sections 35, 45, 51, 66, 68, 85, 88).
 */

import { authApiClient } from './authService.js';

export type ResultStatus = 'ENTERED' | 'VALIDATED' | 'APPROVED' | 'PUBLISHED';

export interface StudentMarkItem {
  studentId: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  theoryMarks?: number;
  practicalMarks?: number;
  internalMarks?: number;
  marksObtained: number | null;
  maxMarks: number;
  isAbsent: boolean;
  percentage: number;
  grade: string;
  gradePoint: number;
  isPassed: boolean;
  remarks?: string;
}

export interface ResultModificationRecord {
  id: string;
  modifiedBy: string;
  modifiedByName: string;
  modifiedAt: string;
  reason: string;
  previousStatus: ResultStatus;
  changesSummary: string;
  previousMarksSnapshot: {
    studentId: string;
    studentName: string;
    marksObtained: number | null;
    isAbsent: boolean;
    grade: string;
  }[];
}

export interface SubjectResult {
  id: string;
  schoolId: string;
  examinationId: string;
  examinationName: string;
  examType: string;
  academicYearId: string;
  academicYearName: string;
  classId: string;
  className: string;
  sectionId?: string;
  sectionName?: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  passingMarks: number;
  status: ResultStatus;
  studentMarks: StudentMarkItem[];
  totalStudents: number;
  evaluatedStudentsCount: number;
  absentCount: number;
  passedCount: number;
  failedCount: number;
  averageMarks: number;
  highestMarks: number;
  lowestMarks: number;
  enteredBy: string;
  enteredByName: string;
  enteredAt: string;
  validatedBy?: string;
  validatedByName?: string;
  validatedAt?: string;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: string;
  publishedBy?: string;
  publishedByName?: string;
  publishedAt?: string;
  isPublished: boolean;
  version: number;
  modificationHistory?: ResultModificationRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentMarkInput {
  studentId: string;
  marksObtained: number | null;
  theoryMarks?: number;
  practicalMarks?: number;
  internalMarks?: number;
  isAbsent?: boolean;
  remarks?: string;
}

export interface EnterMarksDTO {
  examinationId: string;
  subjectId: string;
  classId: string;
  sectionId?: string;
  marks: StudentMarkInput[];
  status?: 'ENTERED' | 'VALIDATED';
  modificationReason?: string;
}

export interface GradingScaleBand {
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  gradePoint: number;
  description: string;
}

export interface StudentSubjectReportItem {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  passingMarks: number;
  theoryMarks?: number;
  practicalMarks?: number;
  internalMarks?: number;
  marksObtained: number | null;
  isAbsent: boolean;
  percentage: number;
  grade: string;
  gradePoint: number;
  isPassed: boolean;
  remarks?: string;
}

export interface StudentExamReportCard {
  studentId: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  avatarUrl?: string;
  schoolName: string;
  schoolAddress: string;
  schoolAffiliation: string;
  classId: string;
  className: string;
  sectionName: string;
  academicYear: string;
  examinationId: string;
  examinationName: string;
  examType: string;
  subjects: StudentSubjectReportItem[];
  totalMaxMarks: number;
  totalMarksObtained: number;
  overallPercentage: number;
  overallGrade: string;
  overallGPA: number;
  overallResult: 'PASS' | 'FAIL' | 'COMPARTMENT' | 'WITHHELD';
  totalPassedSubjects: number;
  totalFailedSubjects: number;
  classRank?: number;
  totalClassStudents?: number;
  attendancePercentage: number;
  teacherRemarks: string;
  isPublished: boolean;
  publishedDate: string;
  generatedDate: string;
  gradingScale: GradingScaleBand[];
}

export interface ResultStats {
  totalSubjectResults: number;
  enteredCount: number;
  validatedCount: number;
  approvedCount: number;
  publishedCount: number;
  totalStudentsEvaluated: number;
  overallPassRate: number;
  totalExamsWithResults: number;
}

export interface ResultFilterQuery {
  search?: string;
  examinationId?: string;
  classId?: string;
  sectionId?: string;
  subjectId?: string;
  status?: ResultStatus | 'ALL';
  isPublished?: boolean;
  teacherId?: string;
  studentId?: string;
  parentId?: string;
  academicYearId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'updatedAt' | 'subjectName' | 'className' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResultsResponse {
  results: SubjectResult[];
  stats: ResultStats;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class ResultServiceAPI {
  private baseUrl = '/api/v1/results';

  private getHeaders(): Record<string, string> {
    const token =
      authApiClient.getAccessToken() ||
      (typeof window !== 'undefined' ? localStorage.getItem('sd_access_token') || '' : '');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async getResults(query: ResultFilterQuery = {}): Promise<PaginatedResultsResponse> {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, String(val));
      }
    });

    const res = await fetch(`${this.baseUrl}?${params.toString()}`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve results');
    }
    return json.data;
  }

  async getStats(): Promise<ResultStats> {
    const res = await fetch(`${this.baseUrl}/stats`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve result stats');
    }
    return json.data;
  }

  async getResultById(id: string): Promise<SubjectResult> {
    const res = await fetch(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve result');
    }
    return json.data;
  }

  async enterMarks(dto: EnterMarksDTO): Promise<SubjectResult> {
    const res = await fetch(`${this.baseUrl}/marks`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to record marks');
    }
    return json.data;
  }

  async validateResult(id: string): Promise<SubjectResult> {
    const res = await fetch(`${this.baseUrl}/${id}/validate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to validate result');
    }
    return json.data;
  }

  async approveResult(id: string): Promise<SubjectResult> {
    const res = await fetch(`${this.baseUrl}/${id}/approve`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to approve result');
    }
    return json.data;
  }

  async publishResult(id: string): Promise<SubjectResult> {
    const res = await fetch(`${this.baseUrl}/${id}/publish`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to publish result');
    }
    return json.data;
  }

  async getStudentReportCard(studentId: string, examinationId: string): Promise<StudentExamReportCard> {
    const res = await fetch(
      `${this.baseUrl}/students/${studentId}/report-card?examinationId=${examinationId}`,
      {
        headers: this.getHeaders(),
      }
    );
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve report card');
    }
    return json.data;
  }

  async getStudentResultsHistory(studentId: string): Promise<StudentExamReportCard[]> {
    const res = await fetch(`${this.baseUrl}/students/${studentId}/history`, {
      headers: this.getHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || json.message || 'Failed to retrieve results history');
    }
    return json.data;
  }

  getStatusBadge(status: ResultStatus): { label: string; color: string; bg: string; border: string } {
    switch (status) {
      case 'ENTERED':
        return {
          label: 'Draft Entered',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
        };
      case 'VALIDATED':
        return {
          label: 'Validated',
          color: 'text-blue-400',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
        };
      case 'APPROVED':
        return {
          label: 'Approved',
          color: 'text-indigo-400',
          bg: 'bg-indigo-500/10',
          border: 'border-indigo-500/30',
        };
      case 'PUBLISHED':
        return {
          label: 'Published',
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
        };
      default:
        return {
          label: status,
          color: 'text-slate-400',
          bg: 'bg-slate-800',
          border: 'border-slate-700',
        };
    }
  }

  getGradeBadge(grade: string): { color: string; bg: string; border: string } {
    if (grade.startsWith('A')) {
      return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
    }
    if (grade.startsWith('B')) {
      return { color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30' };
    }
    if (grade.startsWith('C')) {
      return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' };
    }
    if (grade === 'D') {
      return { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' };
    }
    if (grade.startsWith('E')) {
      return { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' };
    }
    return { color: 'text-slate-400', bg: 'bg-slate-800', border: 'border-slate-700' };
  }

  exportReportCardCSV(report: StudentExamReportCard): void {
    const rows = [
      ['Student Marksheet / Academic Grade Card'],
      ['School', report.schoolName],
      ['Affiliation', report.schoolAffiliation],
      ['Student Name', report.studentName],
      ['Admission No', report.admissionNumber],
      ['Roll No', report.rollNumber],
      ['Class & Section', `${report.className} - ${report.sectionName}`],
      ['Academic Session', report.academicYear],
      ['Examination', report.examinationName],
      ['Result Status', report.overallResult],
      ['Overall Percentage', `${report.overallPercentage}%`],
      ['Overall Grade', report.overallGrade],
      ['Cumulative GPA', report.overallGPA.toString()],
      [],
      ['Subject Code', 'Subject Name', 'Max Marks', 'Passing Marks', 'Theory', 'Practical', 'Total Obtained', 'Percentage', 'Grade', 'Grade Point', 'Status', 'Remarks'],
    ];

    report.subjects.forEach((s) => {
      rows.push([
        s.subjectCode,
        s.subjectName,
        s.maxMarks.toString(),
        s.passingMarks.toString(),
        s.theoryMarks !== undefined ? s.theoryMarks.toString() : '-',
        s.practicalMarks !== undefined ? s.practicalMarks.toString() : '-',
        s.isAbsent ? 'ABSENT' : s.marksObtained !== null ? s.marksObtained.toString() : '-',
        s.isAbsent ? '0%' : `${s.percentage}%`,
        s.grade,
        s.gradePoint.toString(),
        s.isPassed ? 'PASSED' : s.isAbsent ? 'ABSENT' : 'FAILED',
        `"${(s.remarks || '').replace(/"/g, '""')}"`,
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${report.studentName.replace(/\s+/g, '_')}_${report.examinationName.replace(/\s+/g, '_')}_Marksheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const ResultService = new ResultServiceAPI();
