-- ==============================================================================
-- SCHOOL DIARY DATABASE - MASTER DDL SCHEMA
-- Specification: PRD Sections 16-26, 44, 45, 55, 65, 66, 77
-- Engine: PostgreSQL 14+ / ANSI SQL
-- ==============================================================================

-- Enable UUID extension if available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 1. MIGRATION TRACKING TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    version VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    checksum VARCHAR(64) NOT NULL
);

-- ==============================================================================
-- 2. TENANT & SCHOOL MANAGEMENT (PRD Section 16, 55)
-- Multi-school tenant isolation with distinct configuration & branding
-- ==============================================================================
CREATE TABLE IF NOT EXISTS schools (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    affiliation_number VARCHAR(100),
    board VARCHAR(100) NOT NULL DEFAULT 'CBSE', -- CBSE, ICSE, IB, State
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    logo_url VARCHAR(500),
    website_url VARCHAR(255),
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ NULL -- Soft delete support (Section 72)
);

CREATE INDEX idx_schools_code ON schools(code);
CREATE INDEX idx_schools_active ON schools(is_active);

-- ==============================================================================
-- 3. ACADEMIC YEAR MANAGEMENT (PRD Section 17)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS academic_years (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    name VARCHAR(50) NOT NULL, -- e.g. "2026-2027"
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_academic_year UNIQUE (school_id, name),
    CONSTRAINT chk_academic_year_dates CHECK (end_date > start_date)
);

CREATE INDEX idx_academic_years_school ON academic_years(school_id);
CREATE INDEX idx_academic_years_current ON academic_years(school_id, is_current);

-- ==============================================================================
-- 4. ROLES & PERMISSIONS SYSTEM (PRD Section 2, 45, 62)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE, -- SUPER_ADMIN, SCHOOL_ADMIN, TEACHER, PARENT, STUDENT
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_system_role BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
    id VARCHAR(36) PRIMARY KEY,
    module VARCHAR(50) NOT NULL, -- DIARY, ATTENDANCE, ROSTER, CIRCULAR, EXAMS, USERS
    action VARCHAR(50) NOT NULL, -- CREATE, READ, UPDATE, DELETE, PUBLISH, APPROVE
    code VARCHAR(100) NOT NULL UNIQUE, -- e.g. DIARY:CREATE, ATTENDANCE:MARK
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id VARCHAR(36) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id VARCHAR(36) NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ==============================================================================
-- 5. USERS & AUTHENTICATION (PRD Section 18-20, 45)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    role_id VARCHAR(36) NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    avatar_url VARCHAR(500),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    password_changed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ NULL,
    CONSTRAINT uk_school_user_email UNIQUE (school_id, email)
);

CREATE INDEX idx_users_school_role ON users(school_id, role_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone_number);

-- User active session store
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_expiry ON user_sessions(expires_at);

-- ==============================================================================
-- 6. STAKEHOLDER PROFILES (PRD Section 18, 19, 20)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS teachers (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    employee_code VARCHAR(50) NOT NULL,
    qualification VARCHAR(255),
    specialization VARCHAR(255),
    joining_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_teacher_code UNIQUE (school_id, employee_code)
);

CREATE INDEX idx_teachers_school ON teachers(school_id);
CREATE INDEX idx_teachers_emp_code ON teachers(employee_code);

CREATE TABLE IF NOT EXISTS parents (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    relationship VARCHAR(50) NOT NULL DEFAULT 'Father', -- Father, Mother, Guardian
    occupation VARCHAR(100),
    alternate_phone VARCHAR(20),
    emergency_contact VARCHAR(20),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_parents_school ON parents(school_id);

-- ==============================================================================
-- 7. ACADEMIC STRUCTURE: CLASSES, SECTIONS, SUBJECTS (PRD Section 21-26)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    name VARCHAR(50) NOT NULL, -- e.g. "Grade 5", "Class 10"
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_year_class UNIQUE (school_id, academic_year_id, name)
);

CREATE INDEX idx_classes_school_year ON classes(school_id, academic_year_id);

CREATE TABLE IF NOT EXISTS sections (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    name VARCHAR(20) NOT NULL, -- e.g. "A", "B", "Sapphire"
    room_number VARCHAR(50),
    capacity INT NOT NULL DEFAULT 40,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_class_section UNIQUE (class_id, name)
);

CREATE INDEX idx_sections_class ON sections(class_id);

CREATE TABLE IF NOT EXISTS subjects (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    name VARCHAR(100) NOT NULL, -- Mathematics, Science, English Literature
    code VARCHAR(30) NOT NULL, -- MATH-01, SCI-01
    type VARCHAR(30) NOT NULL DEFAULT 'THEORY', -- THEORY, PRACTICAL, VOCATIONAL
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_subject_code UNIQUE (school_id, code)
);

CREATE INDEX idx_subjects_school ON subjects(school_id);

-- Class Teacher assignment per Section (PRD Section 26)
CREATE TABLE IF NOT EXISTS class_teachers (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_section_class_teacher UNIQUE (academic_year_id, section_id, is_primary)
);

CREATE INDEX idx_class_teachers_lookup ON class_teachers(section_id, teacher_id);

-- Subject Teacher allocations per section & subject (PRD Section 25, 26)
CREATE TABLE IF NOT EXISTS teacher_assignments (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    periods_per_week INT NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_section_subject_teacher UNIQUE (academic_year_id, section_id, subject_id, teacher_id)
);

CREATE INDEX idx_teacher_assignments_sec_sub ON teacher_assignments(section_id, subject_id);
CREATE INDEX idx_teacher_assignments_teacher ON teacher_assignments(teacher_id);

-- ==============================================================================
-- 8. STUDENTS & ROSTERS (PRD Section 18, 19, 20)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE RESTRICT,
    admission_number VARCHAR(50) NOT NULL,
    roll_number VARCHAR(30) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL, -- Male, Female, Other
    blood_group VARCHAR(10),
    admission_date DATE NOT NULL,
    enrollment_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, TRANSFERRED, GRADUATED, SUSPENDED
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ NULL,
    CONSTRAINT uk_school_admission_num UNIQUE (school_id, admission_number),
    CONSTRAINT uk_section_roll_num UNIQUE (academic_year_id, section_id, roll_number)
);

CREATE INDEX idx_students_school_year ON students(school_id, academic_year_id);
CREATE INDEX idx_students_section ON students(section_id);
CREATE INDEX idx_students_admission ON students(admission_number);

-- Parent-Student Mapping (PRD Section 19, 20)
CREATE TABLE IF NOT EXISTS parent_students (
    parent_id VARCHAR(36) NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    is_primary_contact BOOLEAN NOT NULL DEFAULT TRUE,
    can_pickup BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (parent_id, student_id)
);

CREATE INDEX idx_parent_students_student ON parent_students(student_id);

-- ==============================================================================
-- 9. DAILY DIARY & HOMEWORK MANAGEMENT (PRD Section 27-30)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS diary_entries (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    entry_type VARCHAR(30) NOT NULL DEFAULT 'HOMEWORK', -- HOMEWORK, CLASSWORK, ANNOUNCEMENT, PROJECT
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    due_date DATE NOT NULL,
    estimated_minutes INT DEFAULT 30,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_diary_section_date ON diary_entries(section_id, due_date);
CREATE INDEX idx_diary_teacher ON diary_entries(teacher_id);
CREATE INDEX idx_diary_school_year ON diary_entries(school_id, academic_year_id);

CREATE TABLE IF NOT EXISTS diary_attachments (
    id VARCHAR(36) PRIMARY KEY,
    diary_entry_id VARCHAR(36) NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_diary_attachments_entry ON diary_attachments(diary_entry_id);

-- Student submission/acknowledgment tracking
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id VARCHAR(36) PRIMARY KEY,
    diary_entry_id VARCHAR(36) NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, SUBMITTED, REVIEWED, LATE
    submission_notes TEXT,
    attachment_url VARCHAR(500),
    submitted_at TIMESTAMPTZ,
    teacher_feedback TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_diary_student_submission UNIQUE (diary_entry_id, student_id)
);

CREATE INDEX idx_submissions_diary ON assignment_submissions(diary_entry_id);
CREATE INDEX idx_submissions_student ON assignment_submissions(student_id);

-- ==============================================================================
-- 10. DAILY ATTENDANCE & LEAVE MANAGEMENT (PRD Section 31-35)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    marked_by_teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL, -- PRESENT, ABSENT, LATE, EXCUSED
    reason TEXT,
    marked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_student_attendance_date UNIQUE (academic_year_id, student_id, attendance_date)
);

CREATE INDEX idx_attendance_section_date ON attendance_records(section_id, attendance_date);
CREATE INDEX idx_attendance_student_date ON attendance_records(student_id, attendance_date);
CREATE INDEX idx_attendance_school_status ON attendance_records(school_id, status);

CREATE TABLE IF NOT EXISTS leave_requests (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    parent_id VARCHAR(36) NOT NULL REFERENCES parents(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(30) NOT NULL DEFAULT 'MEDICAL', -- MEDICAL, CASUAL, FAMILY, OTHER
    reason TEXT NOT NULL,
    document_url VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    reviewed_by_user_id VARCHAR(36) REFERENCES users(id),
    review_remarks TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_leave_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_leave_requests_student ON leave_requests(student_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(school_id, status);

-- ==============================================================================
-- 11. SCHOOL CIRCULARS & NOTICES (PRD Section 36-39)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS circulars (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    author_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    circular_number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(30) NOT NULL DEFAULT 'GENERAL', -- GENERAL, ACADEMIC, EXAM, HOLIDAY, EMERGENCY
    target_audience VARCHAR(30) NOT NULL DEFAULT 'ALL', -- ALL, TEACHERS, PARENTS, STUDENTS, SPECIFIC_CLASS
    target_class_id VARCHAR(36) REFERENCES classes(id),
    content TEXT NOT NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    requires_parent_ack BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_circular_number UNIQUE (school_id, circular_number)
);

CREATE INDEX idx_circulars_school_date ON circulars(school_id, published_at DESC);
CREATE INDEX idx_circulars_target ON circulars(target_audience, target_class_id);

CREATE TABLE IF NOT EXISTS circular_attachments (
    id VARCHAR(36) PRIMARY KEY,
    circular_id VARCHAR(36) NOT NULL REFERENCES circulars(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_circular_attachments_circ ON circular_attachments(circular_id);

CREATE TABLE IF NOT EXISTS circular_acknowledgments (
    id VARCHAR(36) PRIMARY KEY,
    circular_id VARCHAR(36) NOT NULL REFERENCES circulars(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_circular_ack UNIQUE (circular_id, user_id)
);

CREATE INDEX idx_circular_acks ON circular_acknowledgments(circular_id, user_id);

-- ==============================================================================
-- 12. EXAMINATIONS & RESULTS (PRD Section 40-43)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS examinations (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    name VARCHAR(100) NOT NULL, -- Mid-Term 1, Final Assessment
    exam_type VARCHAR(50) NOT NULL DEFAULT 'TERM_EXAM', -- UNIT_TEST, TERM_EXAM, PRACTICAL
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_exam_name UNIQUE (school_id, academic_year_id, name)
);

CREATE INDEX idx_exams_school_year ON examinations(school_id, academic_year_id);

CREATE TABLE IF NOT EXISTS exam_subjects (
    id VARCHAR(36) PRIMARY KEY,
    examination_id VARCHAR(36) NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
    class_id VARCHAR(36) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_marks NUMERIC(5, 2) NOT NULL DEFAULT 100.00,
    pass_marks NUMERIC(5, 2) NOT NULL DEFAULT 35.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_exam_class_subject UNIQUE (examination_id, class_id, subject_id)
);

CREATE INDEX idx_exam_subjects_exam ON exam_subjects(examination_id);

CREATE TABLE IF NOT EXISTS exam_results (
    id VARCHAR(36) PRIMARY KEY,
    exam_subject_id VARCHAR(36) NOT NULL REFERENCES exam_subjects(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    marks_obtained NUMERIC(5, 2) NOT NULL,
    grade VARCHAR(10),
    is_absent BOOLEAN NOT NULL DEFAULT FALSE,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_exam_sub_student UNIQUE (exam_subject_id, student_id)
);

CREATE INDEX idx_exam_results_student ON exam_results(student_id);

-- ==============================================================================
-- 13. TIMETABLE SLOTS (PRD Section 44)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS timetable_slots (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    day_of_week INT NOT NULL, -- 1=Monday, 2=Tuesday, ... 6=Saturday
    period_number INT NOT NULL, -- 1, 2, 3...
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_section_slot UNIQUE (academic_year_id, section_id, day_of_week, period_number),
    CONSTRAINT uk_teacher_slot UNIQUE (academic_year_id, teacher_id, day_of_week, period_number)
);

CREATE INDEX idx_timetable_section_day ON timetable_slots(section_id, day_of_week);
CREATE INDEX idx_timetable_teacher_day ON timetable_slots(teacher_id, day_of_week);

-- ==============================================================================
-- 14. AUDIT LOGS & SECURITY AUDITING (PRD Section 45, 72)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) REFERENCES schools(id) ON DELETE SET NULL,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- USER_LOGIN, ATTENDANCE_MARKED, DIARY_CREATED, ROLE_UPDATED
    entity_type VARCHAR(50) NOT NULL, -- USERS, ATTENDANCE, DIARY, ROLES, CLASSES
    entity_id VARCHAR(36),
    ip_address VARCHAR(45),
    user_agent TEXT,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_school_created ON audit_logs(school_id, created_at DESC);
CREATE INDEX idx_audit_user_action ON audit_logs(user_id, action);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
