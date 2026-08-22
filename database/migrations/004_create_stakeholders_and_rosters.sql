-- Migration: 004_create_stakeholders_and_rosters
-- Description: Establishes Teachers, Parents, Students, Roster Associations, and Teaching Allocations.
-- PRD: Sections 18, 19, 20, 25, 26, 65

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

CREATE INDEX IF NOT EXISTS idx_teachers_school ON teachers(school_id);
CREATE INDEX IF NOT EXISTS idx_teachers_emp_code ON teachers(employee_code);

CREATE TABLE IF NOT EXISTS parents (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    relationship VARCHAR(50) NOT NULL DEFAULT 'Father',
    occupation VARCHAR(100),
    alternate_phone VARCHAR(20),
    emergency_contact VARCHAR(20),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_parents_school ON parents(school_id);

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

CREATE INDEX IF NOT EXISTS idx_class_teachers_lookup ON class_teachers(section_id, teacher_id);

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

CREATE INDEX IF NOT EXISTS idx_teacher_assignments_sec_sub ON teacher_assignments(section_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_teacher ON teacher_assignments(teacher_id);

CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE RESTRICT,
    admission_number VARCHAR(50) NOT NULL,
    roll_number VARCHAR(30) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(10),
    admission_date DATE NOT NULL,
    enrollment_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ NULL,
    CONSTRAINT uk_school_admission_num UNIQUE (school_id, admission_number),
    CONSTRAINT uk_section_roll_num UNIQUE (academic_year_id, section_id, roll_number)
);

CREATE INDEX IF NOT EXISTS idx_students_school_year ON students(school_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_students_section ON students(section_id);
CREATE INDEX IF NOT EXISTS idx_students_admission ON students(admission_number);

CREATE TABLE IF NOT EXISTS parent_students (
    parent_id VARCHAR(36) NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    is_primary_contact BOOLEAN NOT NULL DEFAULT TRUE,
    can_pickup BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (parent_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_students_student ON parent_students(student_id);
