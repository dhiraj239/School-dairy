/**
 * @file Examinations API Client Service
 * @module @school-diary/frontend/services/examinationService
 * @description Frontend API client and utility library for Examination Management, Scheduling, and Hall Tickets (PRD Section 34, 39, 40, 68).
 */

import { authApiClient } from './authService.js';

export type ExamType =
  | 'UNIT_TEST'
  | 'TERM_EXAM'
  | 'PRACTICAL'
  | 'HALF_YEARLY'
  | 'ANNUAL'
  | 'MOCK_EXAM'
  | 'CLASS_TEST';

export type ExamStatus =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'RESULTS_PUBLISHED'
  | 'CANCELLED';

export interface SubjectScheduleItem {
  id: string;
  examinationId: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  examDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMinutes: number;
  roomNumber?: string;
  invigilatorTeacherId?: string;
  invigilatorTeacherName?: string;
  maxMarks: number;
  passingMarks: number;
  syllabusDescription?: string;
  allowedMaterials?: string[];
  notes?: string;
  isCancelled?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Examination {
  id: string;
  schoolId: string;
  academicYearId: string;
  academicYearName: string;
  name: string;
  examType: ExamType;
  description?: string;
  classId: string;
  className: string;
  sectionIds: string[];
  sectionNames: string[];
  startDate: string;
  endDate: string;
  status: ExamStatus;
  isPublished: boolean;
  publishedAt?: string;
  instructions?: string;
  generalRules?: string[];
  passingPercentage: number;
  totalSubjects: number;
  totalMaxMarks: number;
  schedule: SubjectScheduleItem[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface CreateSubjectScheduleDTO {
  subjectId: string;
  subjectName?: string;
  subjectCode?: string;
  examDate: string;
  startTime: string;
  endTime: string;
  roomNumber?: string;
  invigilatorTeacherId?: string;
  invigilatorTeacherName?: string;
  maxMarks: number;
  passingMarks: number;
  syllabusDescription?: string;
  allowedMaterials?: string[];
  notes?: string;
}

export interface CreateExaminationDTO {
  academicYearId: string;
  name: string;
  examType: ExamType;
  description?: string;
  classId: string;
  sectionIds?: string[];
  startDate: string;
  endDate: string;
  status?: ExamStatus;
  isPublished?: boolean;
  instructions?: string;
  generalRules?: string[];
  passingPercentage?: number;
  schedule?: CreateSubjectScheduleDTO[];
}

export interface UpdateExaminationDTO {
  name?: string;
  examType?: ExamType;
  description?: string;
  classId?: string;
  sectionIds?: string[];
  academicYearId?: string;
  startDate?: string;
  endDate?: string;
  status?: ExamStatus;
  isPublished?: boolean;
  instructions?: string;
  generalRules?: string[];
  passingPercentage?: number;
  schedule?: CreateSubjectScheduleDTO[];
}

export interface ExaminationFilterQuery {
  search?: string;
  classId?: string;
  subjectId?: string;
  examType?: ExamType | 'ALL';
  status?: ExamStatus | 'ALL';
  academicYearId?: string;
  timeframe?: 'all' | 'upcoming' | 'ongoing' | 'completed' | 'past';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: 'startDate' | 'name' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface ExaminationStats {
  totalExams: number;
  scheduledExams: number;
  inProgressExams: number;
  completedExams: number;
  resultsPublishedExams: number;
  totalPapersScheduled: number;
  activeClassesCount: number;
}

export interface PaginatedExaminationsResponse {
  examinations: Examination[];
  stats: ExaminationStats;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface HallTicketItem {
  examinationName: string;
  examType: ExamType;
  academicYear: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  className: string;
  sectionName: string;
  schoolName: string;
  schoolAddress: string;
  schedule: Array<{
    subjectName: string;
    subjectCode: string;
    examDate: string;
    dayOfWeek: string;
    timing: string;
    roomNumber: string;
    maxMarks: number;
    allowedMaterials: string[];
  }>;
  generalRules: string[];
  instructions: string;
  issueDate: string;
}

class ExaminationServiceAPI {
  private getHeaders(): Record<string, string> {
    const token =
      authApiClient.getAccessToken() ||
      (typeof window !== 'undefined' ? localStorage.getItem('sd_access_token') || '' : '');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  /**
   * Fetch examinations with query parameters
   */
  async getExaminations(query: ExaminationFilterQuery = {}): Promise<PaginatedExaminationsResponse> {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, String(val));
      }
    });

    const res = await fetch(`/api/v1/examinations?${params.toString()}`, {
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve examinations';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  /**
   * Fetch single examination by ID
   */
  async getExaminationById(id: string): Promise<Examination> {
    const res = await fetch(`/api/v1/examinations/${id}`, {
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve examination';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  /**
   * Create examination
   */
  async createExamination(dto: CreateExaminationDTO): Promise<Examination> {
    const res = await fetch('/api/v1/examinations', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to create examination';
      const err: any = new Error(errorMsg);
      err.errors = json.error?.details || json.errors;
      throw err;
    }
    return json.data;
  }

  /**
   * Update examination
   */
  async updateExamination(id: string, dto: UpdateExaminationDTO): Promise<Examination> {
    const res = await fetch(`/api/v1/examinations/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to update examination';
      const err: any = new Error(errorMsg);
      err.errors = json.error?.details || json.errors;
      throw err;
    }
    return json.data;
  }

  /**
   * Update status workflow
   */
  async updateStatus(id: string, status: ExamStatus): Promise<Examination> {
    const res = await fetch(`/api/v1/examinations/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to update examination status';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  /**
   * Delete examination
   */
  async deleteExamination(id: string): Promise<void> {
    const res = await fetch(`/api/v1/examinations/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to delete examination';
      throw new Error(errorMsg);
    }
  }

  /**
   * Get hall ticket for student
   */
  async getHallTicket(examinationId: string, studentId?: string): Promise<HallTicketItem> {
    const params = new URLSearchParams();
    if (studentId) params.append('studentId', studentId);

    const res = await fetch(`/api/v1/examinations/${examinationId}/hall-ticket?${params.toString()}`, {
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve hall ticket';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  /**
   * Fetch examination statistics
   */
  async getStats(): Promise<ExaminationStats> {
    const res = await fetch('/api/v1/examinations/stats', {
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve examination stats';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  // ==========================================
  // Helper Formatters & Utilities
  // ==========================================

  getExamTypeLabel(type: ExamType): string {
    const map: Record<ExamType, string> = {
      UNIT_TEST: 'Unit Test / Periodic Test',
      TERM_EXAM: 'Term / Mid-Term Exam',
      PRACTICAL: 'Practical / Lab Assessment',
      HALF_YEARLY: 'Half-Yearly Examination',
      ANNUAL: 'Annual Examination',
      MOCK_EXAM: 'Mock Board Examination',
      CLASS_TEST: 'Classroom Test',
    };
    return map[type] || type;
  }

  getStatusBadge(status: ExamStatus): { label: string; color: string; bg: string; border: string } {
    switch (status) {
      case 'SCHEDULED':
        return {
          label: 'Scheduled',
          color: 'text-blue-400',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
        };
      case 'IN_PROGRESS':
        return {
          label: 'In Progress',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
        };
      case 'COMPLETED':
        return {
          label: 'Completed',
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
        };
      case 'RESULTS_PUBLISHED':
        return {
          label: 'Results Published',
          color: 'text-purple-400',
          bg: 'bg-purple-500/10',
          border: 'border-purple-500/30',
        };
      case 'CANCELLED':
        return {
          label: 'Cancelled',
          color: 'text-rose-400',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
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

  exportToCSV(exam: Examination): void {
    const rows = [
      ['Examination Name', exam.name],
      ['Class', exam.className],
      ['Academic Year', exam.academicYearName],
      ['Type', this.getExamTypeLabel(exam.examType)],
      ['Period', `${exam.startDate} to ${exam.endDate}`],
      ['Status', exam.status],
      ['Total Max Marks', exam.totalMaxMarks.toString()],
      [],
      ['Subject', 'Subject Code', 'Date', 'Start Time', 'End Time', 'Duration (Mins)', 'Room', 'Invigilator', 'Max Marks', 'Passing Marks', 'Syllabus'],
    ];

    exam.schedule.forEach((p) => {
      rows.push([
        p.subjectName,
        p.subjectCode,
        p.examDate,
        p.startTime,
        p.endTime,
        p.durationMinutes.toString(),
        p.roomNumber || '-',
        p.invigilatorTeacherName || '-',
        p.maxMarks.toString(),
        p.passingMarks.toString(),
        `"${(p.syllabusDescription || '').replace(/"/g, '""')}"`,
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${exam.name.replace(/\s+/g, '_')}_Timetable.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const ExaminationService = new ExaminationServiceAPI();
