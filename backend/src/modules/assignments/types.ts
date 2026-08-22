/**
 * @file Assignments Types
 */

export interface Assignment {
  id: string;
  title: string;
  description: string;
  classId: string;
  sectionId?: string;
  subjectId: string;
  teacherId: string;
  dueDate: string;
  attachments: string[];
  totalMarks?: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  attachments: string[];
  comments?: string;
  status: 'SUBMITTED' | 'LATE' | 'EVALUATED';
  marks?: number;
  grade?: string;
  teacherFeedback?: string;
  evaluatedAt?: string;
  evaluatedBy?: string;
}

export interface CreateAssignmentDTO {
  title: string;
  description: string;
  classId: string;
  sectionId?: string;
  subjectId: string;
  dueDate: string;
  attachments?: string[];
  totalMarks?: number;
  status?: 'DRAFT' | 'PUBLISHED';
}

export interface SubmitAssignmentDTO {
  attachments?: string[];
  comments?: string;
}

export interface EvaluateSubmissionDTO {
  marks?: number;
  grade?: string;
  teacherFeedback?: string;
}
