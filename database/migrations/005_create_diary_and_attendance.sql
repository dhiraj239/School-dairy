-- Migration: 005_create_diary_and_attendance
-- Description: Establishes Daily Diary Entries, Homework Attachments, Student Submissions, Attendance Records, and Leave Requests.
-- PRD: Sections 27-35, 65

CREATE TABLE IF NOT EXISTS diary_entries (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    entry_type VARCHAR(30) NOT NULL DEFAULT 'HOMEWORK',
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    due_date DATE NOT NULL,
    estimated_minutes INT DEFAULT 30,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_diary_section_date ON diary_entries(section_id, due_date);
CREATE INDEX IF NOT EXISTS idx_diary_teacher ON diary_entries(teacher_id);
CREATE INDEX IF NOT EXISTS idx_diary_school_year ON diary_entries(school_id, academic_year_id);

CREATE TABLE IF NOT EXISTS diary_attachments (
    id VARCHAR(36) PRIMARY KEY,
    diary_entry_id VARCHAR(36) NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_diary_attachments_entry ON diary_attachments(diary_entry_id);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id VARCHAR(36) PRIMARY KEY,
    diary_entry_id VARCHAR(36) NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    submission_notes TEXT,
    attachment_url VARCHAR(500),
    submitted_at TIMESTAMPTZ,
    teacher_feedback TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_diary_student_submission UNIQUE (diary_entry_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_diary ON assignment_submissions(diary_entry_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON assignment_submissions(student_id);

CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    section_id VARCHAR(36) NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    marked_by_teacher_id VARCHAR(36) NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    reason TEXT,
    marked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_student_attendance_date UNIQUE (academic_year_id, student_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_section_date ON attendance_records(section_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance_records(student_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_school_status ON attendance_records(school_id, status);

CREATE TABLE IF NOT EXISTS leave_requests (
    id VARCHAR(36) PRIMARY KEY,
    school_id VARCHAR(36) NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    academic_year_id VARCHAR(36) NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
    student_id VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    parentId VARCHAR(36) NOT NULL REFERENCES parents(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(30) NOT NULL DEFAULT 'MEDICAL',
    reason TEXT NOT NULL,
    document_url VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reviewed_by_user_id VARCHAR(36) REFERENCES users(id),
    review_remarks TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_leave_dates CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_leave_requests_student ON leave_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(school_id, status);
