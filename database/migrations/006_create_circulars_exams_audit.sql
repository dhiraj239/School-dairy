-- Migration: 006_create_circulars_exams_audit
-- Description: Establishes School Circulars, Exam Assessments & Results, Timetables, and Security Audit Logs.
-- PRD: Sections 36-45, 65, 72

CREATE TABLE IF NOT EXISTS circulars (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    author_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    circular_number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(30) NOT NULL DEFAULT 'GENERAL',
    target_audience VARCHAR(30) NOT NULL DEFAULT 'ALL',
    target_class_id VARCHAR(36) REFERENCES classes(id),
    content TEXT NOT NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    requires_parent_ack BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_circular_number UNIQUE (school_id, circular_number)
);

CREATE INDEX IF NOT EXISTS idx_circulars_school_date ON circulars(school_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_circulars_target ON circulars(target_audience, target_class_id);

CREATE TABLE IF NOT EXISTS circular_attachments (
    id VARCHAR(36) PRIMARY KEY,
    circular_id VARCHAR(36) NOT NULL REFERENCES circulars(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_circular_attachments_circ ON circular_attachments(circular_id);

CREATE TABLE IF NOT EXISTS circular_acknowledgments (
    id VARCHAR(36) PRIMARY KEY,
    circular_id VARCHAR(36) NOT NULL REFERENCES circulars(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_circular_ack UNIQUE (circular_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_circular_acks ON circular_acknowledgments(circular_id, user_id);

CREATE TABLE IF NOT EXISTS examinations (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    name VARCHAR(100) NOT NULL,
    exam_type VARCHAR(50) NOT NULL DEFAULT 'TERM_EXAM',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_school_exam_name UNIQUE (school_id, academic_year_id, name)
);

CREATE INDEX IF NOT EXISTS idx_exams_school_year ON examinations(school_id, academic_year_id);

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

CREATE INDEX IF NOT EXISTS idx_exam_subjects_exam ON exam_subjects(examination_id);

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

CREATE INDEX IF NOT EXISTS idx_exam_results_student ON exam_results(student_id);

CREATE TABLE IF NOT EXISTS timetable_slots (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    day_of_week INT NOT NULL,
    period_number INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_section_slot UNIQUE (academic_year_id, section_id, day_of_week, period_number),
    CONSTRAINT uk_teacher_slot UNIQUE (academic_year_id, teacher_id, day_of_week, period_number)
);

CREATE INDEX IF NOT EXISTS idx_timetable_section_day ON timetable_slots(section_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_teacher_day ON timetable_slots(teacher_id, day_of_week);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) REFERENCES schools(id) ON DELETE SET NULL,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(36),
    ip_address VARCHAR(45),
    user_agent TEXT,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_school_created ON audit_logs(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_user_action ON audit_logs(user_id, action);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
