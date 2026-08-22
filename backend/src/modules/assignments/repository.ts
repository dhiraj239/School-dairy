/**
 * @file Assignments Repository
 */
import crypto from 'crypto';
import { Assignment, AssignmentSubmission, CreateAssignmentDTO, SubmitAssignmentDTO, EvaluateSubmissionDTO } from './types.js';

export class AssignmentsRepository {
  private static instance: AssignmentsRepository;
  private assignments: Map<string, Assignment> = new Map();
  private submissions: Map<string, AssignmentSubmission> = new Map();

  private constructor() {
    this.seedData();
  }

  public static getInstance(): AssignmentsRepository {
    if (!AssignmentsRepository.instance) {
      AssignmentsRepository.instance = new AssignmentsRepository();
    }
    return AssignmentsRepository.instance;
  }

  private seedData() {
    const a1: Assignment = {
      id: 'asg-01',
      title: 'Quadratic Equations & Polynomials Practice',
      description: 'Solve all problems from Exercise 4.2 in the CBSE textbook and submit handwritten steps.',
      classId: 'cls-oak-10',
      sectionId: 'sec-oak-10a',
      subjectId: 'sbj-oak-10-math',
      teacherId: 'usr-tch-01',
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days from now
      attachments: [],
      totalMarks: 50,
      status: 'PUBLISHED',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    };
    this.assignments.set(a1.id, a1);

    const a2: Assignment = {
      id: 'asg-02',
      title: 'Optics & Ray Diagram Laboratory Report',
      description: 'Submit the formal lab report for concave mirror focal length experiment with error analysis.',
      classId: 'cls-oak-10',
      sectionId: 'sec-oak-10a',
      subjectId: 'sbj-oak-10-sci',
      teacherId: 'usr-tch-02',
      dueDate: new Date(Date.now() - 86400000 * 1).toISOString(), // Past due
      attachments: [],
      totalMarks: 25,
      status: 'PUBLISHED',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    };
    this.assignments.set(a2.id, a2);

    const a3: Assignment = {
      id: 'asg-03',
      title: 'English Literature: Critical Analysis of Julius Caesar',
      description: 'Write an essay (500 words) on the theme of loyalty and ambition in Act 3 Scene 2.',
      classId: 'cls-oak-10',
      sectionId: 'sec-oak-10a',
      subjectId: 'sbj-oak-10-eng',
      teacherId: 'usr-tch-01',
      dueDate: new Date(Date.now() + 86400000 * 6).toISOString(),
      attachments: [],
      totalMarks: 40,
      status: 'PUBLISHED',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    };
    this.assignments.set(a3.id, a3);

    // Submissions
    const sub1: AssignmentSubmission = {
      id: 'sub-01',
      assignmentId: 'asg-01',
      studentId: 'stu-aarav-01',
      submittedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      attachments: [],
      comments: 'All 15 problems solved with step-by-step discriminant calculations.',
      status: 'SUBMITTED',
    };
    this.submissions.set(sub1.id, sub1);

    const sub2: AssignmentSubmission = {
      id: 'sub-02',
      assignmentId: 'asg-02',
      studentId: 'stu-aarav-01',
      submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      attachments: [],
      comments: 'Lab observations table and graph attached.',
      status: 'EVALUATED',
      marks: 24,
      grade: 'A1',
      teacherFeedback: 'Outstanding precision in focal length calculation and neat ray diagram.',
      evaluatedBy: 'usr-tch-02',
      evaluatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    };
    this.submissions.set(sub2.id, sub2);

    const sub3: AssignmentSubmission = {
      id: 'sub-03',
      assignmentId: 'asg-02',
      studentId: 'stu-diya-02',
      submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      attachments: [],
      comments: 'Completed experiment with 5 trial readings.',
      status: 'EVALUATED',
      marks: 23,
      grade: 'A1',
      teacherFeedback: 'Well structured report. Minor scale adjustment needed in graph.',
      evaluatedBy: 'usr-tch-02',
      evaluatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    };
    this.submissions.set(sub3.id, sub3);
  }

  public async getAssignmentById(id: string): Promise<Assignment | null> {
    return this.assignments.get(id) || null;
  }

  public async createAssignment(data: CreateAssignmentDTO, teacherId: string): Promise<Assignment> {
    const id = `asg-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const assignment: Assignment = {
      id,
      title: data.title,
      description: data.description,
      classId: data.classId,
      sectionId: data.sectionId,
      subjectId: data.subjectId,
      teacherId,
      dueDate: data.dueDate,
      attachments: data.attachments || [],
      totalMarks: data.totalMarks,
      status: data.status || 'PUBLISHED',
      createdAt: now,
      updatedAt: now,
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  public async updateAssignment(id: string, data: Partial<CreateAssignmentDTO>): Promise<Assignment | null> {
    const asg = this.assignments.get(id);
    if (!asg) return null;
    const updated = { ...asg, ...data, updatedAt: new Date().toISOString() };
    this.assignments.set(id, updated);
    return updated;
  }

  public async deleteAssignment(id: string): Promise<boolean> {
    return this.assignments.delete(id);
  }

  public async listAssignments(filters: any): Promise<Assignment[]> {
    let result = Array.from(this.assignments.values());
    if (filters.teacherId) result = result.filter(a => a.teacherId === filters.teacherId);
    if (filters.classId) result = result.filter(a => a.classId === filters.classId);
    if (filters.sectionId) result = result.filter(a => !a.sectionId || a.sectionId === filters.sectionId);
    if (filters.subjectId) result = result.filter(a => a.subjectId === filters.subjectId);
    if (filters.status) result = result.filter(a => a.status === filters.status);
    
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Submissions
  public async getSubmissionById(id: string): Promise<AssignmentSubmission | null> {
    return this.submissions.get(id) || null;
  }

  public async getSubmissionByAssignmentAndStudent(assignmentId: string, studentId: string): Promise<AssignmentSubmission | null> {
    for (const sub of this.submissions.values()) {
      if (sub.assignmentId === assignmentId && sub.studentId === studentId) {
        return sub;
      }
    }
    return null;
  }

  public async getSubmissionsForAssignment(assignmentId: string): Promise<AssignmentSubmission[]> {
    return Array.from(this.submissions.values()).filter(s => s.assignmentId === assignmentId);
  }

  public async getSubmissionsByStudent(studentId: string): Promise<AssignmentSubmission[]> {
    return Array.from(this.submissions.values()).filter(s => s.studentId === studentId);
  }

  public async createSubmission(assignmentId: string, studentId: string, data: SubmitAssignmentDTO, status: 'SUBMITTED' | 'LATE'): Promise<AssignmentSubmission> {
    const id = `sub-${crypto.randomUUID()}`;
    const submission: AssignmentSubmission = {
      id,
      assignmentId,
      studentId,
      submittedAt: new Date().toISOString(),
      attachments: data.attachments || [],
      comments: data.comments,
      status
    };
    this.submissions.set(id, submission);
    return submission;
  }

  public async evaluateSubmission(id: string, teacherId: string, data: EvaluateSubmissionDTO): Promise<AssignmentSubmission | null> {
    const sub = this.submissions.get(id);
    if (!sub) return null;
    const evaluated: AssignmentSubmission = {
      ...sub,
      status: 'EVALUATED',
      marks: data.marks,
      grade: data.grade,
      teacherFeedback: data.teacherFeedback,
      evaluatedAt: new Date().toISOString(),
      evaluatedBy: teacherId
    };
    this.submissions.set(id, evaluated);
    return evaluated;
  }
}

export const assignmentsRepository = AssignmentsRepository.getInstance();
