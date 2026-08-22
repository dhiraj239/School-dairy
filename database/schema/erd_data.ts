/**
 * @file Entity Relationship & Schema Metadata Model
 * @module @school-diary/database/schema/erd_data
 * @description Machine-readable schema metadata used for ERD visualizer, SQL generator, and migration verification.
 */

export interface SchemaField {
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
  foreignTable?: string;
  foreignField?: string;
  isNullable?: boolean;
  isUnique?: boolean;
  defaultValue?: string;
  description?: string;
}

export interface SchemaIndex {
  name: string;
  columns: string[];
  isUnique?: boolean;
  purpose: string;
}

export interface SchemaTable {
  name: string;
  category: 'Tenancy' | 'Auth & RBAC' | 'Academic Structure' | 'Rosters' | 'Diary & Homework' | 'Attendance' | 'Communication' | 'Exams & Audit';
  prdSection: string;
  description: string;
  fields: SchemaField[];
  indexes: SchemaIndex[];
}

export const SCHEMA_TABLES: SchemaTable[] = [
  {
    name: 'schools',
    category: 'Tenancy',
    prdSection: 'Section 16, 55',
    description: 'Multi-school tenant isolation record storing institute profiles and branding.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true, description: 'UUID primary key' },
      { name: 'name', type: 'VARCHAR(255)', isNullable: false, description: 'School official name' },
      { name: 'code', type: 'VARCHAR(50)', isUnique: true, isNullable: false, description: 'Unique school short code (e.g. DPS-DEL)' },
      { name: 'affiliation_number', type: 'VARCHAR(100)', isNullable: true },
      { name: 'board', type: 'VARCHAR(100)', defaultValue: "'CBSE'", isNullable: false },
      { name: 'email', type: 'VARCHAR(255)', isNullable: false },
      { name: 'phone', type: 'VARCHAR(50)', isNullable: false },
      { name: 'address', type: 'TEXT', isNullable: false },
      { name: 'city', type: 'VARCHAR(100)', isNullable: false },
      { name: 'state', type: 'VARCHAR(100)', isNullable: false },
      { name: 'postal_code', type: 'VARCHAR(20)', isNullable: false },
      { name: 'country', type: 'VARCHAR(100)', defaultValue: "'India'" },
      { name: 'logo_url', type: 'VARCHAR(500)', isNullable: true },
      { name: 'timezone', type: 'VARCHAR(50)', defaultValue: "'Asia/Kolkata'" },
      { name: 'is_active', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'deleted_at', type: 'TIMESTAMPTZ', isNullable: true, description: 'Soft delete timestamp' },
    ],
    indexes: [
      { name: 'idx_schools_code', columns: ['code'], isUnique: true, purpose: 'Fast tenant resolution by subdomain/slug' },
      { name: 'idx_schools_active', columns: ['is_active'], purpose: 'Filter active institutes' },
    ],
  },
  {
    name: 'academic_years',
    category: 'Academic Structure',
    prdSection: 'Section 17',
    description: 'Academic sessions per school (e.g. 2026-2027) with lock and active flags.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'name', type: 'VARCHAR(50)', isNullable: false, description: 'Session label (e.g. 2026-2027)' },
      { name: 'start_date', type: 'DATE', isNullable: false },
      { name: 'end_date', type: 'DATE', isNullable: false },
      { name: 'is_current', type: 'BOOLEAN', defaultValue: 'FALSE' },
      { name: 'is_locked', type: 'BOOLEAN', defaultValue: 'FALSE' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_academic_years_school', columns: ['school_id'], purpose: 'Filter school academic history' },
      { name: 'idx_academic_years_current', columns: ['school_id', 'is_current'], purpose: 'Rapid active year lookup' },
    ],
  },
  {
    name: 'roles',
    category: 'Auth & RBAC',
    prdSection: 'Section 2, 45',
    description: 'System and tenant user role definitions.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'code', type: 'VARCHAR(50)', isUnique: true, isNullable: false, description: 'SUPER_ADMIN, TEACHER, PARENT, STUDENT' },
      { name: 'name', type: 'VARCHAR(100)', isNullable: false },
      { name: 'description', type: 'TEXT', isNullable: true },
      { name: 'is_system_role', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_roles_code', columns: ['code'], isUnique: true, purpose: 'Role code lookup' },
    ],
  },
  {
    name: 'users',
    category: 'Auth & RBAC',
    prdSection: 'Section 18-20, 45',
    description: 'Primary identity and credential entity for all system users across all roles.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'role_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'roles', foreignField: 'id' },
      { name: 'email', type: 'VARCHAR(255)', isNullable: false },
      { name: 'password_hash', type: 'VARCHAR(255)', isNullable: false },
      { name: 'first_name', type: 'VARCHAR(100)', isNullable: false },
      { name: 'last_name', type: 'VARCHAR(100)', isNullable: false },
      { name: 'phone_number', type: 'VARCHAR(20)', isNullable: true },
      { name: 'avatar_url', type: 'VARCHAR(500)', isNullable: true },
      { name: 'is_active', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'last_login_at', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'deleted_at', type: 'TIMESTAMPTZ', isNullable: true },
    ],
    indexes: [
      { name: 'idx_users_school_role', columns: ['school_id', 'role_id'], purpose: 'Role filtering per school tenant' },
      { name: 'idx_users_email', columns: ['email'], purpose: 'Fast authentication lookup' },
      { name: 'idx_users_phone', columns: ['phone_number'], purpose: 'SMS/lookup index' },
    ],
  },
  {
    name: 'teachers',
    category: 'Rosters',
    prdSection: 'Section 19',
    description: 'Teacher staff profile linked to User identity.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'user_id', type: 'VARCHAR(36)', isUnique: true, isForeign: true, foreignTable: 'users', foreignField: 'id' },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'employee_code', type: 'VARCHAR(50)', isNullable: false },
      { name: 'qualification', type: 'VARCHAR(255)', isNullable: true },
      { name: 'specialization', type: 'VARCHAR(255)', isNullable: true },
      { name: 'joining_date', type: 'DATE', isNullable: false },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_teachers_school', columns: ['school_id'], purpose: 'School teacher directory' },
      { name: 'idx_teachers_emp_code', columns: ['employee_code'], purpose: 'Employee ID resolution' },
    ],
  },
  {
    name: 'parents',
    category: 'Rosters',
    prdSection: 'Section 20',
    description: 'Parent/Guardian profile record associated with child wards.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'user_id', type: 'VARCHAR(36)', isUnique: true, isForeign: true, foreignTable: 'users', foreignField: 'id' },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'relationship', type: 'VARCHAR(50)', defaultValue: "'Father'" },
      { name: 'occupation', type: 'VARCHAR(100)', isNullable: true },
      { name: 'alternate_phone', type: 'VARCHAR(20)', isNullable: true },
      { name: 'emergency_contact', type: 'VARCHAR(20)', isNullable: true },
      { name: 'address', type: 'TEXT', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_parents_school', columns: ['school_id'], purpose: 'Filter parents by school' },
    ],
  },
  {
    name: 'classes',
    category: 'Academic Structure',
    prdSection: 'Section 21',
    description: 'Grade levels (e.g. Grade 5, Class 10) bound to an Academic Year.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'name', type: 'VARCHAR(50)', isNullable: false },
      { name: 'display_order', type: 'INT', defaultValue: '0' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_classes_school_year', columns: ['school_id', 'academic_year_id'], purpose: 'List school grades for active session' },
    ],
  },
  {
    name: 'sections',
    category: 'Academic Structure',
    prdSection: 'Section 22',
    description: 'Class divisions/sections (e.g. Section A, Section B).',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'class_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'classes', foreignField: 'id' },
      { name: 'name', type: 'VARCHAR(20)', isNullable: false },
      { name: 'room_number', type: 'VARCHAR(50)', isNullable: true },
      { name: 'capacity', type: 'INT', defaultValue: '40' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_sections_class', columns: ['class_id'], purpose: 'Class sections lookup' },
    ],
  },
  {
    name: 'subjects',
    category: 'Academic Structure',
    prdSection: 'Section 23',
    description: 'Academic courses/subjects (e.g. Mathematics, Science).',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'name', type: 'VARCHAR(100)', isNullable: false },
      { name: 'code', type: 'VARCHAR(30)', isNullable: false },
      { name: 'type', type: 'VARCHAR(30)', defaultValue: "'THEORY'" },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_subjects_school', columns: ['school_id'], purpose: 'School subject catalog' },
    ],
  },
  {
    name: 'class_teachers',
    category: 'Academic Structure',
    prdSection: 'Section 26',
    description: 'Head/Primary class teacher assignment per section.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'section_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'sections', foreignField: 'id' },
      { name: 'teacher_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'teachers', foreignField: 'id' },
      { name: 'is_primary', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_class_teachers_lookup', columns: ['section_id', 'teacher_id'], purpose: 'Section coordinator resolution' },
    ],
  },
  {
    name: 'teacher_assignments',
    category: 'Academic Structure',
    prdSection: 'Section 25, 26',
    description: 'Subject teacher mapping for specific sections and workload.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'section_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'sections', foreignField: 'id' },
      { name: 'subject_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'subjects', foreignField: 'id' },
      { name: 'teacher_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'teachers', foreignField: 'id' },
      { name: 'periods_per_week', type: 'INT', defaultValue: '5' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_teacher_assignments_sec_sub', columns: ['section_id', 'subject_id'], purpose: 'Find teacher for subject in section' },
      { name: 'idx_teacher_assignments_teacher', columns: ['teacher_id'], purpose: 'Teacher timetable & assignment workload' },
    ],
  },
  {
    name: 'students',
    category: 'Rosters',
    prdSection: 'Section 18',
    description: 'Enrolled student record with admission number, roll number, and section link.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'user_id', type: 'VARCHAR(36)', isUnique: true, isForeign: true, foreignTable: 'users', foreignField: 'id' },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'section_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'sections', foreignField: 'id' },
      { name: 'admission_number', type: 'VARCHAR(50)', isNullable: false },
      { name: 'roll_number', type: 'VARCHAR(30)', isNullable: false },
      { name: 'date_of_birth', type: 'DATE', isNullable: false },
      { name: 'gender', type: 'VARCHAR(20)', isNullable: false },
      { name: 'blood_group', type: 'VARCHAR(10)', isNullable: true },
      { name: 'admission_date', type: 'DATE', isNullable: false },
      { name: 'enrollment_status', type: 'VARCHAR(30)', defaultValue: "'ACTIVE'" },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'deleted_at', type: 'TIMESTAMPTZ', isNullable: true },
    ],
    indexes: [
      { name: 'idx_students_school_year', columns: ['school_id', 'academic_year_id'], purpose: 'Active school year roster' },
      { name: 'idx_students_section', columns: ['section_id'], purpose: 'Class section roll-call' },
      { name: 'idx_students_admission', columns: ['admission_number'], purpose: 'Instant student admission search' },
    ],
  },
  {
    name: 'parent_students',
    category: 'Rosters',
    prdSection: 'Section 19, 20',
    description: 'M:N junction connecting Parents/Guardians to their Student wards.',
    fields: [
      { name: 'parent_id', type: 'VARCHAR(36)', isPrimary: true, isForeign: true, foreignTable: 'parents', foreignField: 'id' },
      { name: 'student_id', type: 'VARCHAR(36)', isPrimary: true, isForeign: true, foreignTable: 'students', foreignField: 'id' },
      { name: 'is_primary_contact', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'can_pickup', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_parent_students_student', columns: ['student_id'], purpose: 'Resolve parents for student' },
    ],
  },
  {
    name: 'diary_entries',
    category: 'Diary & Homework',
    prdSection: 'Section 27-30',
    description: 'Daily homework, classwork, and project broadcasts from teachers.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'section_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'sections', foreignField: 'id' },
      { name: 'subject_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'subjects', foreignField: 'id' },
      { name: 'teacher_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'teachers', foreignField: 'id' },
      { name: 'entry_type', type: 'VARCHAR(30)', defaultValue: "'HOMEWORK'" },
      { name: 'title', type: 'VARCHAR(255)', isNullable: false },
      { name: 'content', type: 'TEXT', isNullable: false },
      { name: 'due_date', type: 'DATE', isNullable: false },
      { name: 'estimated_minutes', type: 'INT', defaultValue: '30' },
      { name: 'is_published', type: 'BOOLEAN', defaultValue: 'TRUE' },
      { name: 'published_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_diary_section_date', columns: ['section_id', 'due_date'], purpose: 'Section daily diary timeline (Section 65)' },
      { name: 'idx_diary_teacher', columns: ['teacher_id'], purpose: 'Teacher post history' },
      { name: 'idx_diary_school_year', columns: ['school_id', 'academic_year_id'], purpose: 'Institution academic search' },
    ],
  },
  {
    name: 'diary_attachments',
    category: 'Diary & Homework',
    prdSection: 'Section 29',
    description: 'Worksheet and document attachments uploaded with homework.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'diary_entry_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'diary_entries', foreignField: 'id' },
      { name: 'file_name', type: 'VARCHAR(255)', isNullable: false },
      { name: 'file_url', type: 'VARCHAR(500)', isNullable: false },
      { name: 'file_type', type: 'VARCHAR(100)', isNullable: false },
      { name: 'file_size_bytes', type: 'BIGINT', isNullable: false },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_diary_attachments_entry', columns: ['diary_entry_id'], purpose: 'Fetch attachments for homework' },
    ],
  },
  {
    name: 'attendance_records',
    category: 'Attendance',
    prdSection: 'Section 31-35',
    description: 'Daily roll-call attendance entries with status (Present, Absent, Late, Excused).',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'section_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'sections', foreignField: 'id' },
      { name: 'student_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'students', foreignField: 'id' },
      { name: 'marked_by_teacher_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'teachers', foreignField: 'id' },
      { name: 'attendance_date', type: 'DATE', isNullable: false },
      { name: 'status', type: 'VARCHAR(20)', isNullable: false },
      { name: 'reason', type: 'TEXT', isNullable: true },
      { name: 'marked_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_attendance_section_date', columns: ['section_id', 'attendance_date'], purpose: 'Class daily roll sheet lookup (Section 65)' },
      { name: 'idx_attendance_student_date', columns: ['student_id', 'attendance_date'], purpose: 'Student attendance history lookup' },
      { name: 'idx_attendance_school_status', columns: ['school_id', 'status'], purpose: 'Institution attendance aggregate reports' },
    ],
  },
  {
    name: 'circulars',
    category: 'Communication',
    prdSection: 'Section 36-39',
    description: 'Institutional notices, emergency alerts, and holiday circulars.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'academic_year_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'academic_years', foreignField: 'id' },
      { name: 'author_user_id', type: 'VARCHAR(36)', isForeign: true, foreignTable: 'users', foreignField: 'id' },
      { name: 'circular_number', type: 'VARCHAR(50)', isNullable: false },
      { name: 'title', type: 'VARCHAR(255)', isNullable: false },
      { name: 'category', type: 'VARCHAR(30)', defaultValue: "'GENERAL'" },
      { name: 'target_audience', type: 'VARCHAR(30)', defaultValue: "'ALL'" },
      { name: 'target_class_id', type: 'VARCHAR(36)', isNullable: true, isForeign: true, foreignTable: 'classes', foreignField: 'id' },
      { name: 'content', type: 'TEXT', isNullable: false },
      { name: 'is_pinned', type: 'BOOLEAN', defaultValue: 'FALSE' },
      { name: 'requires_parent_ack', type: 'BOOLEAN', defaultValue: 'FALSE' },
      { name: 'published_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
      { name: 'expires_at', type: 'DATE', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_circulars_school_date', columns: ['school_id', 'published_at'], purpose: 'Recent notice feed' },
      { name: 'idx_circulars_target', columns: ['target_audience', 'target_class_id'], purpose: 'Audience targeted filtering' },
    ],
  },
  {
    name: 'audit_logs',
    category: 'Exams & Audit',
    prdSection: 'Section 45, 72',
    description: 'Immutable security and compliance audit trail of critical system actions.',
    fields: [
      { name: 'id', type: 'VARCHAR(36)', isPrimary: true },
      { name: 'school_id', type: 'VARCHAR(36)', isNullable: true, isForeign: true, foreignTable: 'schools', foreignField: 'id' },
      { name: 'user_id', type: 'VARCHAR(36)', isNullable: true, isForeign: true, foreignTable: 'users', foreignField: 'id' },
      { name: 'action', type: 'VARCHAR(100)', isNullable: false },
      { name: 'entity_type', type: 'VARCHAR(50)', isNullable: false },
      { name: 'entity_id', type: 'VARCHAR(36)', isNullable: true },
      { name: 'ip_address', type: 'VARCHAR(45)', isNullable: true },
      { name: 'old_values', type: 'JSONB', isNullable: true },
      { name: 'new_values', type: 'JSONB', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()' },
    ],
    indexes: [
      { name: 'idx_audit_school_created', columns: ['school_id', 'created_at'], purpose: 'Time-series audit search' },
      { name: 'idx_audit_user_action', columns: ['user_id', 'action'], purpose: 'User activity forensics' },
      { name: 'idx_audit_entity', columns: ['entity_type', 'entity_id'], purpose: 'Entity change history' },
    ],
  },
];
