/**
 * @file Results Management Module Type Definitions
 * @module @school-diary/backend/modules/results/types
 * @description Strongly typed models, DTOs, query filters, and report structures for Results & Marks Management (PRD Sections 35, 45, 51, 66, 68, 85, 88).
 */

export type ResultStatus = 'ENTERED' | 'VALIDATED' | 'APPROVED' | 'PUBLISHED';

export interface StudentMarkItem {
  studentId: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  theoryMarks?: number;
  practicalMarks?: number;
  internalMarks?: number;
  marksObtained: number | null; // null if absent or not evaluated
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

export interface ModifyPublishedResultDTO {
  marks: StudentMarkInput[];
  reason: string;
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
