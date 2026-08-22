-- Rollback Migration: 005_create_diary_and_attendance
DROP TABLE IF EXISTS leave_requests CASCADE;
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS diary_attachments CASCADE;
DROP TABLE IF EXISTS diary_entries CASCADE;
