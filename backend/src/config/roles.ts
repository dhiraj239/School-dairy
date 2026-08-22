/**
 * @file Role-Based Access Control (RBAC) Permission Matrix & Definitions
 * @module @school-diary/backend/config/roles
 * @description Master permissions, role assignments, and access control mappings (PRD Sections 7-13, 85, 88).
 */

import { UserRoleCode } from '../modules/auth/types.js';

export interface PermissionDefinition {
  code: string;
  module: string;
  action: string;
  name: string;
  description: string;
}

export interface RoleConfig {
  code: UserRoleCode;
  name: string;
  description: string;
  hierarchyLevel: number;
  permissions: string[];
}

/**
 * Master List of Granular System Permissions
 */
export const SYSTEM_PERMISSIONS: PermissionDefinition[] = [
  // 1. Authentication & Sessions
  { code: 'auth:sessions:read', module: 'Auth', action: 'read', name: 'View Active Sessions', description: 'View active sessions for own user or managed users' },
  { code: 'auth:sessions:revoke', module: 'Auth', action: 'revoke', name: 'Revoke Sessions', description: 'Revoke active sessions and force logout' },
  { code: 'auth:audit:read', module: 'Auth', action: 'read', name: 'View Auth Audit Logs', description: 'Access authentication and security audit trails' },
  { code: 'auth:password:reset_admin', module: 'Auth', action: 'reset', name: 'Admin Password Reset', description: 'Trigger password reset for any institutional user' },

  // 2. User Management (PRD Section 15)
  { code: 'users:create', module: 'Users', action: 'create', name: 'Create Users', description: 'Create and provision new school staff, teachers, students, parents' },
  { code: 'users:read', module: 'Users', action: 'read', name: 'View Users Directory', description: 'List and view profile details of school users' },
  { code: 'users:update', module: 'Users', action: 'update', name: 'Update User Profiles', description: 'Modify profile information, phone numbers, avatars' },
  { code: 'users:deactivate', module: 'Users', action: 'deactivate', name: 'Deactivate Accounts', description: 'Suspend or deactivate user accounts' },
  { code: 'users:assign_role', module: 'Users', action: 'assign_role', name: 'Assign User Roles', description: 'Change or assign roles to users' },

  // 3. School & Academic Year Management
  { code: 'schools:manage', module: 'Schools', action: 'manage', name: 'Manage School Profile', description: 'Update school branding, affiliation, address' },
  { code: 'schools:academic_years:manage', module: 'Schools', action: 'manage', name: 'Manage Academic Years', description: 'Create, lock, and transition academic sessions' },

  // 4. Academic Structure (Classes, Sections, Subjects)
  { code: 'academics:classes:manage', module: 'Academics', action: 'manage', name: 'Manage Classes & Grades', description: 'Create and modify classes (Grade 1 - Grade 12)' },
  { code: 'academics:sections:manage', module: 'Academics', action: 'manage', name: 'Manage Sections', description: 'Configure classroom sections (A, B, C) and capacities' },
  { code: 'academics:subjects:manage', module: 'Academics', action: 'manage', name: 'Manage Subject Catalog', description: 'Define subjects, course codes, and syllabus mappings' },
  { code: 'academics:structure:read', module: 'Academics', action: 'read', name: 'View Academic Structure', description: 'Browse classes, sections, and subject rosters' },

  // 5. Roster & Stakeholder Assignments
  { code: 'roster:assign_class_teacher', module: 'Roster', action: 'assign', name: 'Assign Class Coordinators', description: 'Designate class teachers to sections' },
  { code: 'roster:assign_subject_teacher', module: 'Roster', action: 'assign', name: 'Assign Subject Teachers', description: 'Map subject teachers to specific sections' },
  { code: 'roster:enroll_student', module: 'Roster', action: 'enroll', name: 'Enroll Students', description: 'Admit students into classes and assign roll numbers' },
  { code: 'roster:link_parent', module: 'Roster', action: 'link', name: 'Link Parent to Wards', description: 'Establish parent-student guardian associations' },
  { code: 'roster:view', module: 'Roster', action: 'read', name: 'View Class Rosters', description: 'View student rosters and assigned faculties' },

  // 6. Digital Diary & Homework (PRD Section 16)
  { code: 'diary:create', module: 'Diary', action: 'create', name: 'Create Diary / Homework', description: 'Post daily homework assignments, projects, notices' },
  { code: 'diary:edit', module: 'Diary', action: 'edit', name: 'Edit Diary Entries', description: 'Modify published or draft homework entries' },
  { code: 'diary:delete', module: 'Diary', action: 'delete', name: 'Delete Diary Entries', description: 'Remove homework entries from student diaries' },
  { code: 'diary:publish', module: 'Diary', action: 'publish', name: 'Publish Diary Entries', description: 'Publish homework for immediate student/parent visibility' },
  { code: 'diary:view', module: 'Diary', action: 'read', name: 'View Diary Entries', description: 'Read daily homework assignments and teacher remarks' },

  // 7. Attendance Tracking (PRD Section 17)
  { code: 'attendance:mark', module: 'Attendance', action: 'mark', name: 'Mark Daily Attendance', description: 'Record daily roll-call (Present, Absent, Late, Excused)' },
  { code: 'attendance:edit_past', module: 'Attendance', action: 'edit', name: 'Modify Past Attendance', description: 'Retroactively update previous attendance logs' },
  { code: 'attendance:view', module: 'Attendance', action: 'read', name: 'View Attendance Records', description: 'View daily and historical attendance registers' },
  { code: 'attendance:export', module: 'Attendance', action: 'export', name: 'Export Attendance Reports', description: 'Generate monthly institution-wide attendance summaries' },

  // 8. Leave Applications (PRD Section 18)
  { code: 'leaves:submit', module: 'Leaves', action: 'submit', name: 'Submit Leave Request', description: 'Submit digital student absence notice with reason' },
  { code: 'leaves:review_approve', module: 'Leaves', action: 'review', name: 'Review & Approve Leaves', description: 'Approve or reject submitted student leave requests' },
  { code: 'leaves:view', module: 'Leaves', action: 'read', name: 'View Leave Applications', description: 'Track status of student leave applications' },

  // 9. Circulars & Announcements (PRD Section 19)
  { code: 'circulars:create', module: 'Circulars', action: 'create', name: 'Create School Circulars', description: 'Draft institutional circulars and notices' },
  { code: 'circulars:publish', module: 'Circulars', action: 'publish', name: 'Publish Circulars', description: 'Broadcast circulars to teachers, parents, students' },
  { code: 'circulars:edit', module: 'Circulars', action: 'edit', name: 'Edit Circulars', description: 'Update existing circular content and attachments' },
  { code: 'circulars:pin', module: 'Circulars', action: 'pin', name: 'Pin Urgent Circulars', description: 'Pin emergency alerts to dashboard tops' },
  { code: 'circulars:view', module: 'Circulars', action: 'read', name: 'View Circulars', description: 'Read published school circulars' },
  { code: 'circulars:acknowledge', module: 'Circulars', action: 'acknowledge', name: 'Acknowledge Circulars', description: 'Mark circular as read and acknowledged by parent' },

  // 10. Audit & Compliance
  { code: 'audit:view', module: 'Audit', action: 'read', name: 'View System Audit Logs', description: 'Inspect RBAC denial logs, logins, modifications' },
  { code: 'audit:export', module: 'Audit', action: 'export', name: 'Export Audit Records', description: 'Download compliance audit trails' },
];

/**
 * Default Granular Role Configurations & Permission Assignments (PRD Sections 7-12)
 */
export const ROLE_CONFIGURATIONS: Record<UserRoleCode, RoleConfig> = {
  SUPER_ADMIN: {
    code: 'SUPER_ADMIN',
    name: 'Super Administrator',
    description: 'IT Systems Director & Global Administrator with unrestricted authority.',
    hierarchyLevel: 100,
    permissions: SYSTEM_PERMISSIONS.map((p) => p.code), // Wildcard / all permissions
  },

  SCHOOL_ADMIN: {
    code: 'SCHOOL_ADMIN',
    name: 'School Principal / Administrator',
    description: 'Institutional leader managing school operations, rosters, teachers, and circulars.',
    hierarchyLevel: 80,
    permissions: [
      'auth:sessions:read',
      'auth:sessions:revoke',
      'auth:audit:read',
      'auth:password:reset_admin',
      'users:create',
      'users:read',
      'users:update',
      'users:deactivate',
      'users:assign_role',
      'schools:manage',
      'schools:academic_years:manage',
      'academics:classes:manage',
      'academics:sections:manage',
      'academics:subjects:manage',
      'academics:structure:read',
      'roster:assign_class_teacher',
      'roster:assign_subject_teacher',
      'roster:enroll_student',
      'roster:link_parent',
      'roster:view',
      'diary:create',
      'diary:edit',
      'diary:delete',
      'diary:publish',
      'diary:view',
      'attendance:mark',
      'attendance:edit_past',
      'attendance:view',
      'attendance:export',
      'leaves:review_approve',
      'leaves:view',
      'circulars:create',
      'circulars:publish',
      'circulars:edit',
      'circulars:pin',
      'circulars:view',
      'audit:view',
      'audit:export',
    ],
  },

  CLASS_TEACHER: {
    code: 'CLASS_TEACHER',
    name: 'Class Teacher / Coordinator',
    description: 'Educator with daily roll-call, class diary, and leave approval authority for assigned class.',
    hierarchyLevel: 50,
    permissions: [
      'academics:structure:read',
      'roster:view',
      'diary:create',
      'diary:edit',
      'diary:delete',
      'diary:publish',
      'diary:view',
      'attendance:mark',
      'attendance:view',
      'leaves:review_approve',
      'leaves:view',
      'circulars:view',
      'circulars:acknowledge',
    ],
  },

  SUBJECT_TEACHER: {
    code: 'SUBJECT_TEACHER',
    name: 'Subject Teacher',
    description: 'Educator posting subject-specific homework and learning materials for designated courses.',
    hierarchyLevel: 40,
    permissions: [
      'academics:structure:read',
      'roster:view',
      'diary:create',
      'diary:edit',
      'diary:publish',
      'diary:view',
      'attendance:view',
      'circulars:view',
      'circulars:acknowledge',
    ],
  },

  PARENT: {
    code: 'PARENT',
    name: 'Parent / Guardian',
    description: 'Guardian viewing linked wards academic diaries, attendance, and submitting leave notes.',
    hierarchyLevel: 20,
    permissions: [
      'academics:structure:read',
      'diary:view',
      'attendance:view',
      'leaves:submit',
      'leaves:view',
      'circulars:view',
      'circulars:acknowledge',
    ],
  },

  STUDENT: {
    code: 'STUDENT',
    name: 'Student Pupil',
    description: 'Pupil accessing classroom diary, daily assignments, timetable, and personal attendance.',
    hierarchyLevel: 10,
    permissions: [
      'academics:structure:read',
      'diary:view',
      'attendance:view',
      'leaves:view',
      'circulars:view',
    ],
  },
};

/**
 * Retrieve all effective permissions for a role
 */
export function getPermissionsForRole(roleCode: UserRoleCode): string[] {
  const roleConfig = ROLE_CONFIGURATIONS[roleCode];
  return roleConfig ? [...roleConfig.permissions] : [];
}

/**
 * Check if a role possesses a specific permission code
 */
export function roleHasPermission(roleCode: UserRoleCode, permissionCode: string): boolean {
  if (roleCode === 'SUPER_ADMIN') return true; // Super admin has full wildcard rights
  const permissions = getPermissionsForRole(roleCode);
  return permissions.includes(permissionCode);
}
