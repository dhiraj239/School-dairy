/**
 * @file Frontend Core Type Definitions
 * @module @school-diary/frontend/types
 */

export type UserRole = 'SUPER_ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatarUrl?: string;
  phoneNumber?: string;
  isActive: boolean;
}

export interface StudentWard {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  gradeLevel: string;
  sectionName: string;
  rollNumber: string;
  avatarUrl?: string;
}

export interface DiaryEntry {
  id: string;
  classId: string;
  subject: string;
  title: string;
  content: string;
  teacherId: string;
  teacherName: string;
  dueDate: string;
  createdAt: string;
  attachments?: {
    name: string;
    url: string;
    sizeBytes: number;
    mimeType: string;
  }[];
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface Circular {
  id: string;
  title: string;
  category: 'GENERAL' | 'ACADEMIC' | 'EXAM' | 'HOLIDAY' | 'EMERGENCY';
  content: string;
  publishedAt: string;
  authorName: string;
  attachmentUrl?: string;
  isImportant: boolean;
}

export * from './user.js';
export * from './rbac.js';
export * from './auth.js';

