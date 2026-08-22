-- Seed: 001_seed_master_tenants
-- Description: Seeds initial default school, academic sessions, system roles, and baseline permissions.

-- 1. Master School Tenant
INSERT INTO schools (
    id, name, code, affiliation_number, board, email, phone, address, city, state, postal_code, country, timezone, is_active
) VALUES (
    'sch-oakridge-001',
    'Oakridge International Academy',
    'OAK-2026',
    'CBSE/AFF/2026/89412',
    'CBSE',
    'admin@oakridgeacademy.edu',
    '+91-98765-43210',
    'Plot 42, Knowledge Park III, Silicon Valley Boulevard',
    'Bengaluru',
    'Karnataka',
    '560100',
    'India',
    'Asia/Kolkata',
    TRUE
) ON CONFLICT (code) DO NOTHING;

-- 2. Academic Years
INSERT INTO academic_years (
    id, school_id, name, start_date, end_date, is_current, is_locked
) VALUES 
(
    'ay-2026-2027',
    'sch-oakridge-001',
    '2026-2027',
    '2026-04-01',
    '2027-03-31',
    TRUE,
    FALSE
),
(
    'ay-2025-2026',
    'sch-oakridge-001',
    '2025-2026',
    '2025-04-01',
    '2026-03-31',
    FALSE,
    TRUE
) ON CONFLICT (school_id, name) DO NOTHING;

-- 3. System Roles
INSERT INTO roles (id, code, name, description, is_system_role) VALUES
('role-super-admin', 'SUPER_ADMIN', 'Super Administrator', 'Institutional IT and Platform Oversight', TRUE),
('role-school-admin', 'SCHOOL_ADMIN', 'School Principal / Administrator', 'Institute administration, timetable, circulars', TRUE),
('role-teacher', 'TEACHER', 'Class & Subject Educator', 'Daily diary, homework, attendance marking, student remarks', TRUE),
('role-parent', 'PARENT', 'Parent / Legal Guardian', 'View ward diary, attendance, leave submissions, circulars', TRUE),
('role-student', 'STUDENT', 'Enrolled Scholar', 'View homework, download worksheets, timetable', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 4. Granular Permissions
INSERT INTO permissions (id, module, action, code, description) VALUES
('p-diary-create', 'DIARY', 'CREATE', 'DIARY:CREATE', 'Post new homework and diary entries'),
('p-diary-read', 'DIARY', 'READ', 'DIARY:READ', 'Read homework and daily diary'),
('p-diary-edit', 'DIARY', 'UPDATE', 'DIARY:UPDATE', 'Edit existing diary entries'),
('p-att-mark', 'ATTENDANCE', 'CREATE', 'ATTENDANCE:MARK', 'Mark daily class roll call'),
('p-att-read', 'ATTENDANCE', 'READ', 'ATTENDANCE:READ', 'View student attendance logs'),
('p-leave-apply', 'ATTENDANCE', 'CREATE', 'LEAVE:APPLY', 'Submit student leave request'),
('p-leave-approve', 'ATTENDANCE', 'APPROVE', 'LEAVE:APPROVE', 'Approve/Reject student leave'),
('p-circ-pub', 'CIRCULAR', 'PUBLISH', 'CIRCULAR:PUBLISH', 'Publish institute notices'),
('p-roster-admin', 'ROSTER', 'ADMIN', 'ROSTER:ADMIN', 'Manage student and staff directory')
ON CONFLICT (code) DO NOTHING;
