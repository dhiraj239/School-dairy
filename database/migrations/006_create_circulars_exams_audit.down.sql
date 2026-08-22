-- Rollback Migration: 006_create_circulars_exams_audit
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS timetable_slots CASCADE;
DROP TABLE IF EXISTS exam_results CASCADE;
DROP TABLE IF EXISTS exam_subjects CASCADE;
DROP TABLE IF EXISTS examinations CASCADE;
DROP TABLE IF EXISTS circular_acknowledgments CASCADE;
DROP TABLE IF EXISTS circular_attachments CASCADE;
DROP TABLE IF EXISTS circulars CASCADE;
