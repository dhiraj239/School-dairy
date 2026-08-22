/**
 * @file Examinations Module Type Definitions
 * @module @school-diary/backend/modules/examinations/types
 * @description Strongly typed models, DTOs, query filters, and responses for Examination Management (PRD Sections 34, 39, 40, 45, 51, 66, 68, 85, 88).
 */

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
  startTime: string; // HH:mm (24-hr format)
  endTime: string; // HH:mm (24-hr format)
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
  sectionIds: string[]; // empty means all sections
  sectionNames: string[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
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
  schoolId?: string;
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
  teacherId?: string;
  studentId?: string;
  parentId?: string;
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
