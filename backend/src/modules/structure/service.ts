/**
 * @file School Structure Management Service Layer
 * @module @school-diary/backend/modules/structure/service
 * @description Coordinates business validation, role-based multi-school access control, and historical integrity enforcement (PRD Sections 16-26, 44, 45, 55, 82).
 */

import { structureRepository } from './repository.js';
import {
  School,
  CreateSchoolDTO,
  UpdateSchoolDTO,
  AcademicYear,
  CreateAcademicYearDTO,
  UpdateAcademicYearDTO,
  ClassEntity,
  CreateClassDTO,
  UpdateClassDTO,
  SectionEntity,
  CreateSectionDTO,
  UpdateSectionDTO,
  SubjectEntity,
  CreateSubjectDTO,
  UpdateSubjectDTO,
  TeacherProfile,
  CreateTeacherDTO,
  UpdateTeacherDTO,
  TeacherAssignment,
  CreateTeacherAssignmentDTO,
  StudentProfile,
  CreateStudentDTO,
  UpdateStudentDTO,
  StudentEnrollment,
  CreateEnrollmentDTO,
  ParentProfile,
  CreateParentDTO,
  UpdateParentDTO,
  ParentStudentLink,
  CreateParentStudentLinkDTO,
  SchoolStructureStats,
  SchoolHierarchyNode,
  StructureTestSuiteResponse,
} from './types.js';

export interface ServiceContext {
  actorId: string;
  actorEmail: string;
  actorRole: string;
  actorSchoolId?: string;
  actorName: string;
  ipAddress: string;
  userAgent: string;
}

export class StructureService {
  private static instance: StructureService;

  private constructor() {}

  public static getInstance(): StructureService {
    if (!StructureService.instance) {
      StructureService.instance = new StructureService();
    }
    return StructureService.instance;
  }

  /**
   * Helper to ensure multi-school authorization scoping (PRD Section 55)
   */
  private resolveTargetSchoolId(ctx: ServiceContext, requestedSchoolId?: string): string {
    if (ctx.actorRole === 'SUPER_ADMIN') {
      return requestedSchoolId || ctx.actorSchoolId || 'sch-oakridge-001';
    }
    return ctx.actorSchoolId || 'sch-oakridge-001';
  }

  // ==========================================
  // 1. SCHOOL MANAGEMENT
  // ==========================================

  public async getSchools(ctx: ServiceContext): Promise<School[]> {
    const all = await structureRepository.getSchools();
    if (ctx.actorRole === 'SUPER_ADMIN') {
      return all;
    }
    const schoolId = ctx.actorSchoolId || 'sch-oakridge-001';
    return all.filter((s) => s.id === schoolId);
  }

  public async getSchoolById(ctx: ServiceContext, schoolId: string): Promise<School | null> {
    return structureRepository.getSchoolById(schoolId);
  }

  public async createSchool(ctx: ServiceContext, dto: CreateSchoolDTO): Promise<School> {
    if (ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Only Super Administrators are authorized to provision new institutional schools.');
      err.statusCode = 403;
      err.code = 'FORBIDDEN_SCHOOL_CREATION';
      throw err;
    }

    if (!dto.name || !dto.code || !dto.address || !dto.city || !dto.state || !dto.phone || !dto.email) {
      const err: any = new Error('School name, code, address, city, state, phone, and email are required fields.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }

    return structureRepository.createSchool(dto);
  }

  public async updateSchool(ctx: ServiceContext, schoolId: string, dto: UpdateSchoolDTO): Promise<School> {
    if (ctx.actorRole !== 'SUPER_ADMIN' && ctx.actorSchoolId !== schoolId) {
      const err: any = new Error('Unauthorized to modify foreign school profile.');
      err.statusCode = 403;
      err.code = 'FORBIDDEN';
      throw err;
    }
    return structureRepository.updateSchool(schoolId, dto);
  }

  public async deleteSchool(ctx: ServiceContext, schoolId: string): Promise<boolean> {
    if (ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Only Super Administrators can remove schools.');
      err.statusCode = 403;
      err.code = 'FORBIDDEN';
      throw err;
    }
    return structureRepository.deleteSchool(schoolId);
  }

  // ==========================================
  // 2. ACADEMIC YEARS
  // ==========================================

  public async getAcademicYears(ctx: ServiceContext, schoolId?: string): Promise<AcademicYear[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getAcademicYears(ctx.actorRole === 'SUPER_ADMIN' && !schoolId ? undefined : targetSchoolId);
  }

  public async createAcademicYear(ctx: ServiceContext, dto: CreateAcademicYearDTO): Promise<AcademicYear> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.name || !dto.startDate || !dto.endDate) {
      const err: any = new Error('Academic year name, start date, and end date are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    if (new Date(dto.startDate) >= new Date(dto.endDate)) {
      const err: any = new Error('Academic year start date must be chronologically earlier than end date.');
      err.statusCode = 400;
      err.code = 'INVALID_DATE_RANGE';
      throw err;
    }
    return structureRepository.createAcademicYear({ ...dto, schoolId });
  }

  public async updateAcademicYear(ctx: ServiceContext, id: string, dto: UpdateAcademicYearDTO): Promise<AcademicYear> {
    return structureRepository.updateAcademicYear(id, dto);
  }

  public async deleteAcademicYear(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteAcademicYear(id);
  }

  // ==========================================
  // 3. CLASSES & SECTIONS
  // ==========================================

  public async getClasses(ctx: ServiceContext, schoolId?: string): Promise<ClassEntity[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getClasses(targetSchoolId);
  }

  public async createClass(ctx: ServiceContext, dto: CreateClassDTO): Promise<ClassEntity> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.name) {
      const err: any = new Error('Class name is required (e.g. "Class 10").');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createClass({ ...dto, schoolId });
  }

  public async updateClass(ctx: ServiceContext, id: string, dto: UpdateClassDTO): Promise<ClassEntity> {
    return structureRepository.updateClass(id, dto);
  }

  public async deleteClass(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteClass(id);
  }

  public async getSections(ctx: ServiceContext, classId?: string, schoolId?: string): Promise<SectionEntity[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getSections(classId, targetSchoolId);
  }

  public async createSection(ctx: ServiceContext, dto: CreateSectionDTO): Promise<SectionEntity> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.classId || !dto.name) {
      const err: any = new Error('Class ID and Section name are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createSection({ ...dto, schoolId });
  }

  public async updateSection(ctx: ServiceContext, id: string, dto: UpdateSectionDTO): Promise<SectionEntity> {
    return structureRepository.updateSection(id, dto);
  }

  public async deleteSection(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteSection(id);
  }

  // ==========================================
  // 4. SUBJECTS
  // ==========================================

  public async getSubjects(ctx: ServiceContext, schoolId?: string, classId?: string): Promise<SubjectEntity[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getSubjects(targetSchoolId, classId);
  }

  public async createSubject(ctx: ServiceContext, dto: CreateSubjectDTO): Promise<SubjectEntity> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.name || !dto.code) {
      const err: any = new Error('Subject name and unique subject code are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createSubject({ ...dto, schoolId });
  }

  public async updateSubject(ctx: ServiceContext, id: string, dto: UpdateSubjectDTO): Promise<SubjectEntity> {
    return structureRepository.updateSubject(id, dto);
  }

  public async deleteSubject(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteSubject(id);
  }

  // ==========================================
  // 5. TEACHERS & ASSIGNMENTS
  // ==========================================

  public async getTeachers(ctx: ServiceContext, schoolId?: string): Promise<TeacherProfile[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getTeachers(targetSchoolId);
  }

  public async createTeacher(ctx: ServiceContext, dto: CreateTeacherDTO): Promise<TeacherProfile> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.fullName || !dto.employeeId || !dto.qualification || !dto.designation) {
      const err: any = new Error('Teacher full name, employee ID, qualification, and designation are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createTeacher({ ...dto, schoolId });
  }

  public async updateTeacher(ctx: ServiceContext, id: string, dto: UpdateTeacherDTO): Promise<TeacherProfile> {
    return structureRepository.updateTeacher(id, dto);
  }

  public async deleteTeacher(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteTeacher(id);
  }

  public async getTeacherAssignments(
    ctx: ServiceContext,
    filter?: { schoolId?: string; academicYearId?: string; teacherId?: string; classId?: string; sectionId?: string }
  ): Promise<TeacherAssignment[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, filter?.schoolId);
    return structureRepository.getTeacherAssignments({ ...filter, schoolId: targetSchoolId });
  }

  public async createTeacherAssignment(ctx: ServiceContext, dto: CreateTeacherAssignmentDTO): Promise<TeacherAssignment> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.academicYearId || !dto.teacherId || !dto.classId || !dto.sectionId || !dto.assignmentType) {
      const err: any = new Error('Academic year, teacher, class, section, and assignment type are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createTeacherAssignment({ ...dto, schoolId });
  }

  public async deleteTeacherAssignment(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteTeacherAssignment(id);
  }

  // ==========================================
  // 6. STUDENTS & ENROLLMENT
  // ==========================================

  public async getStudents(
    ctx: ServiceContext,
    filter?: { schoolId?: string; classId?: string; sectionId?: string; status?: string; search?: string }
  ): Promise<StudentProfile[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, filter?.schoolId);
    return structureRepository.getStudents({ ...filter, schoolId: targetSchoolId });
  }

  public async createStudent(ctx: ServiceContext, dto: CreateStudentDTO): Promise<StudentProfile> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.fullName || !dto.admissionNumber || !dto.admissionDate || !dto.dateOfBirth || !dto.gender) {
      const err: any = new Error('Student name, admission number, admission date, date of birth, and gender are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createStudent({ ...dto, schoolId });
  }

  public async updateStudent(ctx: ServiceContext, id: string, dto: UpdateStudentDTO): Promise<StudentProfile> {
    return structureRepository.updateStudent(id, dto);
  }

  public async enrollStudent(ctx: ServiceContext, dto: CreateEnrollmentDTO): Promise<StudentEnrollment> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.studentId || !dto.academicYearId || !dto.classId || !dto.sectionId) {
      const err: any = new Error('Student ID, Academic Year ID, Class ID, and Section ID are required for enrollment.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.enrollStudent({ ...dto, schoolId });
  }

  public async getStudentEnrollmentHistory(ctx: ServiceContext, studentId: string): Promise<StudentEnrollment[]> {
    return structureRepository.getStudentEnrollmentHistory(studentId);
  }

  public async deleteStudent(ctx: ServiceContext, id: string): Promise<boolean> {
    return structureRepository.deleteStudent(id);
  }

  // ==========================================
  // 7. PARENTS & WARD LINKING
  // ==========================================

  public async getParents(ctx: ServiceContext, schoolId?: string): Promise<ParentProfile[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getParents(targetSchoolId);
  }

  public async createParent(ctx: ServiceContext, dto: CreateParentDTO): Promise<ParentProfile> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.fullName || !dto.email || !dto.phone) {
      const err: any = new Error('Parent full name, email, and phone number are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.createParent({ ...dto, schoolId });
  }

  public async linkParentToStudent(ctx: ServiceContext, dto: CreateParentStudentLinkDTO): Promise<ParentStudentLink> {
    const schoolId = this.resolveTargetSchoolId(ctx, dto.schoolId);
    if (!dto.parentId || !dto.studentId || !dto.relationship) {
      const err: any = new Error('Parent ID, Student ID, and Relationship type are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_FAILED';
      throw err;
    }
    return structureRepository.linkParentToStudent({ ...dto, schoolId });
  }

  public async unlinkParentFromStudent(ctx: ServiceContext, linkId: string): Promise<boolean> {
    return structureRepository.unlinkParentFromStudent(linkId);
  }

  // ==========================================
  // 8. STATS, HIERARCHY & TESTS
  // ==========================================

  public async getStructureStats(ctx: ServiceContext, schoolId?: string): Promise<SchoolStructureStats> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getStructureStats(targetSchoolId);
  }

  public async getSchoolHierarchy(ctx: ServiceContext, schoolId?: string): Promise<SchoolHierarchyNode[]> {
    const targetSchoolId = this.resolveTargetSchoolId(ctx, schoolId);
    return structureRepository.getSchoolHierarchy(targetSchoolId);
  }

  public async runStage6TestSuite(ctx: ServiceContext): Promise<StructureTestSuiteResponse> {
    return structureRepository.runStage6TestSuite();
  }
}

export const structureService = StructureService.getInstance();
