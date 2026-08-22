/**
 * @file School Structure API Service Client
 * @module @school-diary/frontend/services/structureService
 * @description HTTP client for School, Academic Year, Class, Section, Subject, Teacher, Student, Parent, and Enrollment endpoints.
 */

import { authApiClient } from './authService.js';
import {
  School,
  AcademicYear,
  ClassEntity,
  SectionEntity,
  SubjectEntity,
  TeacherProfile,
  TeacherAssignment,
  StudentProfile,
  StudentEnrollment,
  ParentProfile,
  ParentStudentLink,
  SchoolStructureStats,
  SchoolHierarchyNode,
  StructureTestSuiteResponse,
} from '../types/structure.js';

const API_BASE = '/api/v1/structure';

export class StructureService {
  private static getHeaders(): Record<string, string> {
    const token = authApiClient.getAccessToken() || localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        ...StructureService.getHeaders(),
        ...(options.headers || {}),
      },
    });

    const body = await res.json();
    if (!res.ok || !body.success) {
      const errorMsg = body?.error?.message || `API Error: ${res.statusText}`;
      const err: any = new Error(errorMsg);
      err.statusCode = res.status;
      err.details = body?.error?.details || [];
      throw err;
    }

    return body.data;
  }

  // --- Statistics & Hierarchy ---
  public static async getStats(schoolId?: string): Promise<SchoolStructureStats> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<SchoolStructureStats>(`/stats${q}`);
  }

  public static async getHierarchy(schoolId?: string): Promise<SchoolHierarchyNode[]> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<SchoolHierarchyNode[]>(`/hierarchy${q}`);
  }

  // --- Schools ---
  public static async getSchools(): Promise<School[]> {
    return StructureService.request<School[]>('/schools');
  }

  public static async createSchool(payload: any): Promise<School> {
    return StructureService.request<School>('/schools', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateSchool(id: string, payload: any): Promise<School> {
    return StructureService.request<School>(`/schools/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteSchool(id: string): Promise<void> {
    await StructureService.request<void>(`/schools/${id}`, { method: 'DELETE' });
  }

  // --- Academic Years ---
  public static async getAcademicYears(schoolId?: string): Promise<AcademicYear[]> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<AcademicYear[]>(`/academic-years${q}`);
  }

  public static async createAcademicYear(payload: any): Promise<AcademicYear> {
    return StructureService.request<AcademicYear>('/academic-years', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateAcademicYear(id: string, payload: any): Promise<AcademicYear> {
    return StructureService.request<AcademicYear>(`/academic-years/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteAcademicYear(id: string): Promise<void> {
    await StructureService.request<void>(`/academic-years/${id}`, { method: 'DELETE' });
  }

  // --- Classes & Sections ---
  public static async getClasses(schoolId?: string): Promise<ClassEntity[]> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<ClassEntity[]>(`/classes${q}`);
  }

  public static async createClass(payload: any): Promise<ClassEntity> {
    return StructureService.request<ClassEntity>('/classes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateClass(id: string, payload: any): Promise<ClassEntity> {
    return StructureService.request<ClassEntity>(`/classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteClass(id: string): Promise<void> {
    await StructureService.request<void>(`/classes/${id}`, { method: 'DELETE' });
  }

  public static async getSections(classId?: string, schoolId?: string): Promise<SectionEntity[]> {
    const params = new URLSearchParams();
    if (classId) params.append('classId', classId);
    if (schoolId) params.append('schoolId', schoolId);
    const q = params.toString() ? `?${params.toString()}` : '';
    return StructureService.request<SectionEntity[]>(`/sections${q}`);
  }

  public static async createSection(payload: any): Promise<SectionEntity> {
    return StructureService.request<SectionEntity>('/sections', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateSection(id: string, payload: any): Promise<SectionEntity> {
    return StructureService.request<SectionEntity>(`/sections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteSection(id: string): Promise<void> {
    await StructureService.request<void>(`/sections/${id}`, { method: 'DELETE' });
  }

  // --- Subjects ---
  public static async getSubjects(schoolId?: string, classId?: string): Promise<SubjectEntity[]> {
    const params = new URLSearchParams();
    if (schoolId) params.append('schoolId', schoolId);
    if (classId) params.append('classId', classId);
    const q = params.toString() ? `?${params.toString()}` : '';
    return StructureService.request<SubjectEntity[]>(`/subjects${q}`);
  }

  public static async createSubject(payload: any): Promise<SubjectEntity> {
    return StructureService.request<SubjectEntity>('/subjects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateSubject(id: string, payload: any): Promise<SubjectEntity> {
    return StructureService.request<SubjectEntity>(`/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteSubject(id: string): Promise<void> {
    await StructureService.request<void>(`/subjects/${id}`, { method: 'DELETE' });
  }

  // --- Teachers & Assignments ---
  public static async getTeachers(schoolId?: string): Promise<TeacherProfile[]> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<TeacherProfile[]>(`/teachers${q}`);
  }

  public static async createTeacher(payload: any): Promise<TeacherProfile> {
    return StructureService.request<TeacherProfile>('/teachers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateTeacher(id: string, payload: any): Promise<TeacherProfile> {
    return StructureService.request<TeacherProfile>(`/teachers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteTeacher(id: string): Promise<void> {
    await StructureService.request<void>(`/teachers/${id}`, { method: 'DELETE' });
  }

  public static async getTeacherAssignments(filter?: {
    schoolId?: string;
    academicYearId?: string;
    teacherId?: string;
    classId?: string;
    sectionId?: string;
  }): Promise<TeacherAssignment[]> {
    const params = new URLSearchParams();
    if (filter?.schoolId) params.append('schoolId', filter.schoolId);
    if (filter?.academicYearId) params.append('academicYearId', filter.academicYearId);
    if (filter?.teacherId) params.append('teacherId', filter.teacherId);
    if (filter?.classId) params.append('classId', filter.classId);
    if (filter?.sectionId) params.append('sectionId', filter.sectionId);
    const q = params.toString() ? `?${params.toString()}` : '';
    return StructureService.request<TeacherAssignment[]>(`/teacher-assignments${q}`);
  }

  public static async createTeacherAssignment(payload: any): Promise<TeacherAssignment> {
    return StructureService.request<TeacherAssignment>('/teacher-assignments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async deleteTeacherAssignment(id: string): Promise<void> {
    await StructureService.request<void>(`/teacher-assignments/${id}`, { method: 'DELETE' });
  }

  // --- Students & Enrollments ---
  public static async getStudents(filter?: {
    schoolId?: string;
    classId?: string;
    sectionId?: string;
    status?: string;
    search?: string;
  }): Promise<StudentProfile[]> {
    const params = new URLSearchParams();
    if (filter?.schoolId) params.append('schoolId', filter.schoolId);
    if (filter?.classId) params.append('classId', filter.classId);
    if (filter?.sectionId) params.append('sectionId', filter.sectionId);
    if (filter?.status) params.append('status', filter.status);
    if (filter?.search) params.append('search', filter.search);
    const q = params.toString() ? `?${params.toString()}` : '';
    return StructureService.request<StudentProfile[]>(`/students${q}`);
  }

  public static async createStudent(payload: any): Promise<StudentProfile> {
    return StructureService.request<StudentProfile>('/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async updateStudent(id: string, payload: any): Promise<StudentProfile> {
    return StructureService.request<StudentProfile>(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public static async enrollStudent(payload: any): Promise<StudentEnrollment> {
    return StructureService.request<StudentEnrollment>('/students/enroll', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async getStudentEnrollments(studentId: string): Promise<StudentEnrollment[]> {
    return StructureService.request<StudentEnrollment[]>(`/students/${studentId}/enrollments`);
  }

  public static async deleteStudent(id: string): Promise<void> {
    await StructureService.request<void>(`/students/${id}`, { method: 'DELETE' });
  }

  // --- Parents & Ward Linking ---
  public static async getParents(schoolId?: string): Promise<ParentProfile[]> {
    const q = schoolId ? `?schoolId=${encodeURIComponent(schoolId)}` : '';
    return StructureService.request<ParentProfile[]>(`/parents${q}`);
  }

  public static async createParent(payload: any): Promise<ParentProfile> {
    return StructureService.request<ParentProfile>('/parents', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async linkParentToStudent(payload: any): Promise<ParentStudentLink> {
    return StructureService.request<ParentStudentLink>('/parents/link-ward', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public static async unlinkParentFromStudent(linkId: string): Promise<void> {
    await StructureService.request<void>(`/parents/link-ward/${linkId}`, { method: 'DELETE' });
  }

  // --- Test Suite ---
  public static async runStage6TestSuite(): Promise<StructureTestSuiteResponse> {
    return StructureService.request<StructureTestSuiteResponse>('/test-suite/run', {
      method: 'POST',
    });
  }
}
