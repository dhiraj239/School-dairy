/**
 * @file Assignments Service
 */
import { assignmentsRepository } from './repository.js';
import { StructureRepository } from '../structure/repository.js';
import { Assignment, CreateAssignmentDTO, SubmitAssignmentDTO, EvaluateSubmissionDTO, AssignmentSubmission } from './types.js';

const structureRepo = StructureRepository.getInstance();

export class AssignmentsService {
  public async createAssignment(data: CreateAssignmentDTO, user: any): Promise<Assignment> {
    // Validate authorization
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN') {
      const teachers = await structureRepo.getTeachers(user.schoolId);
      const teacherProfile = teachers.find((t: any) => t.userId === user.userId || t.id === user.userId);
      if (!teacherProfile) throw Object.assign(new Error('Teacher profile not found.'), { statusCode: 404 });
      
      const assignments = await structureRepo.getTeacherAssignments({ teacherId: teacherProfile.id, classId: data.classId });
      const hasAccess = assignments.some((a: any) => 
        a.classId === data.classId && 
        (!data.sectionId || !a.sectionId || a.sectionId === data.sectionId) &&
        (!a.subjectId || a.subjectId === data.subjectId)
      );
      if (!hasAccess) {
        throw Object.assign(new Error('Not authorized to create assignments for this class/subject.'), { statusCode: 403 });
      }
    }
    return await assignmentsRepository.createAssignment(data, user.userId);
  }

  public async getTeacherAssignments(teacherId: string, query: any): Promise<Assignment[]> {
    return await assignmentsRepository.listAssignments({ ...query, ...(teacherId ? { teacherId } : {}) });
  }

  public async getStudentAssignments(studentId: string, query: any): Promise<any[]> {
    const enrollments = await structureRepo.getStudentEnrollmentHistory(studentId);
    let classId = 'cls-oak-10';
    let sectionId = 'sec-oak-10a';

    if (enrollments.length > 0) {
      classId = enrollments[0].classId;
      sectionId = enrollments[0].sectionId;
    } else {
      const student = await structureRepo.getStudentById(studentId);
      if (student) {
        classId = student.currentClassId || classId;
        sectionId = student.currentSectionId || sectionId;
      }
    }
    
    const assignments = await assignmentsRepository.listAssignments({ classId, status: 'PUBLISHED', ...query });
    
    // Filter by section
    const sectionAssignments = assignments.filter(a => !a.sectionId || a.sectionId === sectionId);
    
    // Attach submission status
    const submissions = await assignmentsRepository.getSubmissionsByStudent(studentId);
    
    return sectionAssignments.map(asg => {
      const sub = submissions.find(s => s.assignmentId === asg.id);
      return {
        ...asg,
        submission: sub || null
      };
    });
  }

  public async getParentAssignments(parentId: string, query: any): Promise<any[]> {
    const links = await structureRepo.getParentStudentLinksByParentId(parentId);
    let allAssignments: any[] = [];
    
    for (const link of links) {
      const student = await structureRepo.getStudentById((link as any).studentId);
      const studentAssignments = await this.getStudentAssignments((link as any).studentId, query);
      // add student context
      const mapped = studentAssignments.map(a => ({ 
        ...a, 
        studentId: (link as any).studentId, 
        studentName: student?.fullName || (link as any).studentName || 'Student'
      }));
      allAssignments = [...allAssignments, ...mapped];
    }
    return allAssignments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async getAssignmentById(id: string): Promise<Assignment> {
    const asg = await assignmentsRepository.getAssignmentById(id);
    if (!asg) throw Object.assign(new Error('Assignment not found'), { statusCode: 404 });
    return asg;
  }

  public async submitAssignment(assignmentId: string, studentId: string, data: SubmitAssignmentDTO): Promise<AssignmentSubmission> {
    const assignment = await this.getAssignmentById(assignmentId);
    
    // Check if already submitted
    const existing = await assignmentsRepository.getSubmissionByAssignmentAndStudent(assignmentId, studentId);
    if (existing) {
      throw Object.assign(new Error('Assignment already submitted'), { statusCode: 400 });
    }
    
    const now = new Date();
    const due = new Date(assignment.dueDate);
    const status = now > due ? 'LATE' : 'SUBMITTED';
    
    return await assignmentsRepository.createSubmission(assignmentId, studentId, data, status);
  }

  public async getAssignmentSubmissions(assignmentId: string, user: any): Promise<any[]> {
    const assignment = await this.getAssignmentById(assignmentId);
    
    // Verify teacher owns the assignment (or is admin)
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN' && assignment.teacherId !== user.userId) {
      throw Object.assign(new Error('Not authorized to view submissions for this assignment'), { statusCode: 403 });
    }
    
    const submissions = await assignmentsRepository.getSubmissionsForAssignment(assignmentId);
    const classId = assignment.classId;
    const enrollments = await structureRepo.getEnrollments({ classId, sectionId: assignment.sectionId });
    
    // Map enrollments to show all students, with or without submission
    return enrollments.map(enr => {
      const sub = submissions.find(s => s.studentId === enr.studentId);
      return {
        studentId: enr.studentId,
        studentName: enr.studentName,
        submission: sub || null
      };
    });
  }

  public async evaluateSubmission(submissionId: string, user: any, data: EvaluateSubmissionDTO): Promise<AssignmentSubmission> {
    const submission = await assignmentsRepository.getSubmissionById(submissionId);
    if (!submission) throw Object.assign(new Error('Submission not found'), { statusCode: 404 });
    
    const assignment = await this.getAssignmentById(submission.assignmentId);
    if (user.roleCode !== 'SUPER_ADMIN' && user.roleCode !== 'SCHOOL_ADMIN' && assignment.teacherId !== user.userId) {
      throw Object.assign(new Error('Not authorized to evaluate this submission'), { statusCode: 403 });
    }
    
    const evaled = await assignmentsRepository.evaluateSubmission(submissionId, user.userId, data);
    return evaled!;
  }
}

export const assignmentsService = new AssignmentsService();
