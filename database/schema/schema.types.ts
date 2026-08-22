/**
 * @file Database Schema TypeScript Types
 * @module @school-diary/database/schema/types
 * @description Strongly typed definitions for all 18+ relational entities and foreign keys.
 */

export interface School {
  id: string;
  name: string;
  code: string;
  affiliationNumber?: string;
  board: 'CBSE' | 'ICSE' | 'IB' | 'State' | string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  logoUrl?: string;
  websiteUrl?: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string; // e.g. "2026-2027"
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export type UserRoleCode = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT';

export interface Role {
  id: string;
  code: UserRoleCode;
  name: string;
  description?: string;
  isSystemRole: boolean;
  createdAt: string;
}

export interface Permission {
  id: string;
  module: 'DIARY' | 'ATTENDANCE' | 'ROSTER' | 'CIRCULAR' | 'EXAMS' | 'USERS' | 'SYSTEM';
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'PUBLISH' | 'APPROVE' | 'ADMIN';
  code: string;
  description?: string;
  createdAt: string;
}

export interface User {
  id: string;
  schoolId: string;
  roleId: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  lastLoginAt?: string;
  passwordChangedAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface Teacher {
  id: string;
  userId: string;
  schoolId: string;
  employeeCode: string;
  qualification?: string;
  specialization?: string;
  joiningDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Parent {
  id: string;
  userId: string;
  schoolId: string;
  relationship: 'Father' | 'Mother' | 'Guardian' | string;
  occupation?: string;
  alternatePhone?: string;
  emergencyContact?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Class {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string; // e.g. "Grade 5"
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Section {
  id: string;
  schoolId: string;
  classId: string;
  name: string; // e.g. "A"
  roomNumber?: string;
  capacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  type: 'THEORY' | 'PRACTICAL' | 'VOCATIONAL';
  createdAt: string;
  updatedAt: string;
}

export interface ClassTeacher {
  id: string;
  schoolId: string;
  academicYearId: string;
  sectionId: string;
  teacherId: string;
  isPrimary: boolean;
  createdAt: string;
}

export interface TeacherAssignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  periodsPerWeek: number;
  createdAt: string;
}

export interface Student {
  id: string;
  userId: string;
  schoolId: string;
  academicYearId: string;
  sectionId: string;
  admissionNumber: string;
  rollNumber: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  admissionDate: string;
  enrollmentStatus: 'ACTIVE' | 'TRANSFERRED' | 'GRADUATED' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface ParentStudent {
  parentId: string;
  studentId: string;
  isPrimaryContact: boolean;
  canPickup: boolean;
  createdAt: string;
}

export type DiaryEntryType = 'HOMEWORK' | 'CLASSWORK' | 'ANNOUNCEMENT' | 'PROJECT';

export interface DiaryEntry {
  id: string;
  schoolId: string;
  academicYearId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  entryType: DiaryEntryType;
  title: string;
  content: string;
  dueDate: string;
  estimatedMinutes?: number;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryAttachment {
  id: string;
  diaryEntryId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSizeBytes: number;
  createdAt: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  academicYearId: string;
  sectionId: string;
  studentId: string;
  markedByTeacherId: string;
  attendanceDate: string;
  status: AttendanceStatus;
  reason?: string;
  markedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveRequest {
  id: string;
  schoolId: string;
  academicYearId: string;
  studentId: string;
  parentId: string;
  startDate: string;
  endDate: string;
  leaveType: 'MEDICAL' | 'CASUAL' | 'FAMILY' | 'OTHER';
  reason: string;
  documentUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedByUserId?: string;
  reviewRemarks?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Circular {
  id: string;
  schoolId: string;
  academicYearId: string;
  authorUserId: string;
  circularNumber: string;
  title: string;
  category: 'GENERAL' | 'ACADEMIC' | 'EXAM' | 'HOLIDAY' | 'EMERGENCY';
  targetAudience: 'ALL' | 'TEACHERS' | 'PARENTS' | 'STUDENTS' | 'SPECIFIC_CLASS';
  targetClassId?: string;
  content: string;
  isPinned: boolean;
  requiresParentAck: boolean;
  publishedAt: string;
  expiresAt?: string;
  createdAt: string;
}

export interface Examination {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string;
  examType: 'UNIT_TEST' | 'TERM_EXAM' | 'PRACTICAL';
  startDate: string;
  endDate: string;
  isPublished: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  schoolId?: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  ipAddress?: string;
  userAgent?: string;
  oldValues?: any;
  newValues?: any;
  createdAt: string;
}
