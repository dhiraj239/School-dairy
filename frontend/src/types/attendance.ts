/**
 * @file Attendance Frontend Types & Interfaces
 * @module @school-diary/frontend/types/attendance
 * @description Interfaces for daily roll-calls, student calendar views, parent ward tracking, audit trails, and statistics (PRD Sections 27, 45, 51, 68, 85, 88).
 */

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'HALF_DAY';

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  academicYearId: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  studentId: string;
  studentName: string;
  studentRollNumber?: string;
  studentAdmissionNumber?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
  recordedBy: string;
  recordedByName?: string;
  recordedByRole?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceAuditLog {
  id: string;
  attendanceId: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  date: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  previousStatus?: AttendanceStatus;
  newStatus: AttendanceStatus;
  reason: string;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  ipAddress?: string;
  timestamp: string;
}

export interface AttendanceItemInput {
  studentId: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface RecordBulkAttendanceDTO {
  schoolId?: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  date: string;
  records: AttendanceItemInput[];
}

export interface UpdateAttendanceDTO {
  status: AttendanceStatus;
  reason: string; // Mandatory per PRD Section 51 & Rule 6
  remarks?: string;
}

export interface AttendanceFilterParams {
  schoolId?: string;
  academicYearId?: string;
  classId?: string;
  sectionId?: string;
  studentId?: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus;
  page?: number;
  limit?: number;
}

export interface StudentAttendanceStats {
  studentId: string;
  studentName: string;
  admissionNumber?: string;
  rollNumber?: string;
  className?: string;
  sectionName?: string;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  halfDays: number;
  attendancePercentage: number;
  consecutiveAbsences: number;
  currentStreak: number;
  statusHealth: 'EXCELLENT' | 'GOOD' | 'WARNING' | 'CRITICAL';
}

export interface SectionDailyAttendanceSummary {
  schoolId: string;
  academicYearId: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  date: string;
  isMarked: boolean;
  totalEnrolled: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  halfDayCount: number;
  attendanceRate: number;
  records: AttendanceRecord[];
}

export interface AttendanceMonthlyTrend {
  month: string;
  monthLabel: string;
  workingDays: number;
  presentRate: number;
  absentRate: number;
}

export interface ParentWardAttendanceSummary {
  studentId: string;
  studentName: string;
  className: string;
  sectionName: string;
  relationship: string;
  isEmergencyContact: boolean;
  stats: StudentAttendanceStats;
  recentRecords: AttendanceRecord[];
}

export interface AttendanceTestStepResult {
  stepNumber: number;
  name: string;
  category: 'AUTHORIZATION' | 'VALIDATION' | 'AUDIT_TRAIL' | 'ANALYTICS' | 'DUPLICATE_PREVENTION';
  status: 'PASSED' | 'FAILED';
  details: string;
  executionTimeMs: number;
  metadata?: Record<string, any>;
}

export interface AttendanceTestSuiteResponse {
  suiteName: string;
  timestamp: string;
  totalSteps: number;
  passedSteps: number;
  failedSteps: number;
  durationMs: number;
  successRate: number;
  steps: AttendanceTestStepResult[];
}
