/**
 * @file RBAC Data & Authorization Repository
 * @module @school-diary/backend/modules/rbac/repository
 * @description In-memory store and helper methods for Role-Based Access Control, resource assignment scopes, and security denial logs.
 */

import { UserRoleCode } from '../auth/types.js';
import {
  SYSTEM_PERMISSIONS,
  ROLE_CONFIGURATIONS,
  RoleConfig,
  PermissionDefinition,
} from '../../config/roles.js';
import {
  AuthorizationDenialLog,
  UserEffectivePermissions,
  RolePermissionMatrixItem,
} from './types.js';

export interface ClassTeacherLink {
  teacherUserId: string;
  sectionId: string;
  sectionName: string;
  className: string;
  isPrimary: boolean;
}

export interface SubjectTeacherLink {
  teacherUserId: string;
  sectionId: string;
  sectionName: string;
  className: string;
  subjectId: string;
  subjectName: string;
}

export interface ParentStudentLink {
  parentUserId: string;
  studentUserId: string;
  studentName: string;
  grade: string;
  section: string;
  relationship: string;
}

export interface StudentEnrollment {
  studentUserId: string;
  sectionId: string;
  className: string;
  sectionName: string;
}

export class RbacRepository {
  private static instance: RbacRepository;

  private denialLogs: AuthorizationDenialLog[] = [];

  // Resource linkage graphs (matching initial seed data)
  private classTeachers: ClassTeacherLink[] = [
    {
      teacherUserId: 'usr-tch-01',
      sectionId: 'sec-gr5-a',
      sectionName: 'Section A',
      className: 'Grade 5',
      isPrimary: true,
    },
  ];

  private subjectTeachers: SubjectTeacherLink[] = [
    {
      teacherUserId: 'usr-tch-01',
      sectionId: 'sec-gr5-a',
      sectionName: 'Section A',
      className: 'Grade 5',
      subjectId: 'sub-math',
      subjectName: 'Mathematics',
    },
    {
      teacherUserId: 'usr-tch-02',
      sectionId: 'sec-gr5-a',
      sectionName: 'Section A',
      className: 'Grade 5',
      subjectId: 'sub-sci',
      subjectName: 'Science & Physics',
    },
    {
      teacherUserId: 'usr-tch-02',
      sectionId: 'sec-gr6-a',
      sectionName: 'Section A',
      className: 'Grade 6',
      subjectId: 'sub-sci',
      subjectName: 'Science & Physics',
    },
  ];

  private parentStudents: ParentStudentLink[] = [
    {
      parentUserId: 'usr-par-01',
      studentUserId: 'usr-stu-01',
      studentName: 'Aarav Kumar',
      grade: 'Grade 5',
      section: 'A',
      relationship: 'Father',
    },
    {
      parentUserId: 'usr-par-01',
      studentUserId: 'usr-stu-02',
      studentName: 'Diya Kumar',
      grade: 'Grade 6',
      section: 'A',
      relationship: 'Father',
    },
  ];

  private studentEnrollments: StudentEnrollment[] = [
    {
      studentUserId: 'usr-stu-01',
      sectionId: 'sec-gr5-a',
      className: 'Grade 5',
      sectionName: 'Section A',
    },
    {
      studentUserId: 'usr-stu-02',
      sectionId: 'sec-gr6-a',
      className: 'Grade 6',
      sectionName: 'Section A',
    },
  ];

  private constructor() {
    this.seedInitialDenials();
  }

  public static getInstance(): RbacRepository {
    if (!RbacRepository.instance) {
      RbacRepository.instance = new RbacRepository();
    }
    return RbacRepository.instance;
  }

  private seedInitialDenials(): void {
    // Initial baseline security audit record
    this.recordDenial({
      userId: 'usr-stu-01',
      userEmail: 'aarav.kumar@student.oakridge.edu',
      roleCode: 'STUDENT',
      ipAddress: '192.168.1.45',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      attemptedUrl: '/api/v1/attendance/mark',
      httpMethod: 'POST',
      requiredPermission: 'attendance:mark',
      requiredRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER'],
      denialReason: 'Role STUDENT does not possess permission [attendance:mark]',
      businessRule: 'Rule 1: Attendance marking restricted to assigned teachers and administrators.',
    });
  }

  // --- Master Matrix Operations ---

  public getAllPermissions(): PermissionDefinition[] {
    return [...SYSTEM_PERMISSIONS];
  }

  public getAllRoles(): RoleConfig[] {
    return Object.values(ROLE_CONFIGURATIONS);
  }

  public getRoleConfig(roleCode: UserRoleCode): RoleConfig | undefined {
    return ROLE_CONFIGURATIONS[roleCode];
  }

  public getPermissionMatrix(): RolePermissionMatrixItem[] {
    const roles: UserRoleCode[] = [
      'SUPER_ADMIN',
      'SCHOOL_ADMIN',
      'CLASS_TEACHER',
      'SUBJECT_TEACHER',
      'PARENT',
      'STUDENT',
    ];

    return SYSTEM_PERMISSIONS.map((perm) => {
      const roleMap: Record<UserRoleCode, boolean> = {
        SUPER_ADMIN: true,
        SCHOOL_ADMIN: false,
        CLASS_TEACHER: false,
        SUBJECT_TEACHER: false,
        PARENT: false,
        STUDENT: false,
      };

      roles.forEach((r) => {
        if (r === 'SUPER_ADMIN') {
          roleMap[r] = true;
        } else {
          const roleConfig = ROLE_CONFIGURATIONS[r];
          roleMap[r] = roleConfig.permissions.includes(perm.code);
        }
      });

      return {
        permissionCode: perm.code,
        module: perm.module,
        action: perm.action,
        name: perm.name,
        description: perm.description,
        roles: roleMap,
      };
    });
  }

  // --- Resource Scope Lookups ---

  public isClassTeacherForSection(teacherUserId: string, sectionId: string): boolean {
    return this.classTeachers.some(
      (ct) => ct.teacherUserId === teacherUserId && ct.sectionId === sectionId
    );
  }

  public isSubjectTeacherForSection(
    teacherUserId: string,
    sectionId: string,
    subjectId?: string
  ): boolean {
    return this.subjectTeachers.some((st) => {
      if (st.teacherUserId !== teacherUserId || st.sectionId !== sectionId) return false;
      if (subjectId && st.subjectId !== subjectId) return false;
      return true;
    });
  }

  public isParentLinkedToWard(parentUserId: string, studentUserId: string): boolean {
    return this.parentStudents.some(
      (ps) => ps.parentUserId === parentUserId && ps.studentUserId === studentUserId
    );
  }

  public getStudentEnrollment(studentUserId: string): StudentEnrollment | undefined {
    return this.studentEnrollments.find((se) => se.studentUserId === studentUserId);
  }

  public getParentWards(parentUserId: string): ParentStudentLink[] {
    return this.parentStudents.filter((ps) => ps.parentUserId === parentUserId);
  }

  public getTeacherAssignedSections(teacherUserId: string): string[] {
    const fromClassTeacher = this.classTeachers
      .filter((ct) => ct.teacherUserId === teacherUserId)
      .map((ct) => ct.sectionId);
    const fromSubjectTeacher = this.subjectTeachers
      .filter((st) => st.teacherUserId === teacherUserId)
      .map((st) => st.sectionId);
    return Array.from(new Set([...fromClassTeacher, ...fromSubjectTeacher]));
  }

  public getTeacherAssignedSubjects(
    teacherUserId: string
  ): Array<{ sectionId: string; subjectId: string; subjectName: string }> {
    return this.subjectTeachers
      .filter((st) => st.teacherUserId === teacherUserId)
      .map((st) => ({
        sectionId: st.sectionId,
        subjectId: st.subjectId,
        subjectName: st.subjectName,
      }));
  }

  // --- Effective User Permissions Resolution ---

  public getUserEffectivePermissions(
    userId: string,
    roleCode: UserRoleCode
  ): UserEffectivePermissions {
    const roleConfig = ROLE_CONFIGURATIONS[roleCode];
    const permissions =
      roleCode === 'SUPER_ADMIN'
        ? SYSTEM_PERMISSIONS.map((p) => p.code)
        : roleConfig ? [...roleConfig.permissions] : [];

    const assignedSections = this.getTeacherAssignedSections(userId);
    const assignedSubjects = this.getTeacherAssignedSubjects(userId);
    const accessibleWards = this.getParentWards(userId).map((w) => w.studentUserId);

    return {
      userId,
      roleCode,
      roleName: roleConfig ? roleConfig.name : roleCode,
      hierarchyLevel: roleConfig ? roleConfig.hierarchyLevel : 0,
      permissions,
      assignedSections,
      assignedSubjects,
      accessibleWards,
    };
  }

  // --- Audit Denial Logging (PRD Section 51 & Section 88 Rule 8) ---

  public recordDenial(
    entry: Omit<AuthorizationDenialLog, 'id' | 'timestamp'>
  ): AuthorizationDenialLog {
    const log: AuthorizationDenialLog = {
      ...entry,
      id: `den-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    this.denialLogs.unshift(log);
    if (this.denialLogs.length > 500) {
      this.denialLogs.pop();
    }
    return log;
  }

  public getDenialLogs(limit = 100): AuthorizationDenialLog[] {
    return this.denialLogs.slice(0, limit);
  }

  public clearDenialLogs(): void {
    this.denialLogs = [];
  }
}

export const rbacRepository = RbacRepository.getInstance();
