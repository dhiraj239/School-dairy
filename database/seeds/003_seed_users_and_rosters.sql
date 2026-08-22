-- Seed: 003_seed_users_and_rosters
-- Description: Seeds Administrator, Educator, Parent, and Student accounts with relational mappings.

-- 1. Users (Bcrypt hash for "Admin#2026" / "Password#123")
INSERT INTO users (id, school_id, role_id, email, password_hash, first_name, last_name, phone_number, avatar_url, is_active) VALUES
-- Admin
('usr-admin-01', 'sch-oakridge-001', 'role-super-admin', 'admin@oakridgeacademy.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Dr. Rajesh', 'Sharma', '+91-98111-22334', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', TRUE),

-- Teachers
('usr-tch-01', 'sch-oakridge-001', 'role-teacher', 'ananya.sen@oakridgeacademy.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Ananya', 'Sen', '+91-98222-33445', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', TRUE),
('usr-tch-02', 'sch-oakridge-001', 'role-teacher', 'vikram.mehta@oakridgeacademy.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Vikram', 'Mehta', '+91-98333-44556', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', TRUE),

-- Parents
('usr-par-01', 'sch-oakridge-001', 'role-parent', 'suresh.kumar@gmail.com', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Suresh', 'Kumar', '+91-98444-55667', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', TRUE),
('usr-par-02', 'sch-oakridge-001', 'role-parent', 'priya.nair@outlook.com', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Priya', 'Nair', '+91-98555-66778', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', TRUE),

-- Students
('usr-stu-01', 'sch-oakridge-001', 'role-student', 'aarav.kumar@student.oakridge.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Aarav', 'Kumar', '+91-98444-55667', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', TRUE),
('usr-stu-02', 'sch-oakridge-001', 'role-student', 'diya.kumar@student.oakridge.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Diya', 'Kumar', '+91-98444-55667', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', TRUE),
('usr-stu-03', 'sch-oakridge-001', 'role-student', 'rohan.nair@student.oakridge.edu', '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u', 'Rohan', 'Nair', '+91-98555-66778', 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150', TRUE)
ON CONFLICT (school_id, email) DO NOTHING;

-- 2. Teacher Profiles
INSERT INTO teachers (id, user_id, school_id, employee_code, qualification, specialization, joining_date) VALUES
('tch-prof-01', 'usr-tch-01', 'sch-oakridge-001', 'EMP-OAK-089', 'M.Sc. Mathematics, B.Ed', 'Advanced Algebra & Calculus', '2021-06-15'),
('tch-prof-02', 'usr-tch-02', 'sch-oakridge-001', 'EMP-OAK-112', 'M.Sc. Physics, Ph.D.', 'Mechanics & Thermodynamics', '2022-07-01')
ON CONFLICT (user_id) DO NOTHING;

-- 3. Class Teacher Assignments
INSERT INTO class_teachers (id, school_id, academic_year_id, section_id, teacher_id, is_primary) VALUES
('ct-gr5a', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'tch-prof-01', TRUE),
('ct-gr6a', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr6-a', 'tch-prof-02', TRUE)
ON CONFLICT (academic_year_id, section_id, is_primary) DO NOTHING;

-- 4. Teacher Subject Assignments
INSERT INTO teacher_assignments (id, school_id, academic_year_id, section_id, subject_id, teacher_id, periods_per_week) VALUES
('ta-01', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'sub-math', 'tch-prof-01', 6),
('ta-02', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'sub-sci', 'tch-prof-02', 5),
('ta-03', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr6-a', 'sub-math', 'tch-prof-01', 6)
ON CONFLICT (academic_year_id, section_id, subject_id, teacher_id) DO NOTHING;

-- 5. Parent Profiles
INSERT INTO parents (id, user_id, school_id, relationship, occupation, alternate_phone, address) VALUES
('par-prof-01', 'usr-par-01', 'sch-oakridge-001', 'Father', 'Software Architect', '+91-98444-99887', 'Flat 402, Prestige Palms, Whitefield, Bengaluru'),
('par-prof-02', 'usr-par-02', 'sch-oakridge-001', 'Mother', 'Pediatric Surgeon', '+91-98555-11223', 'Villa 12, Windmills of Your Mind, Bengaluru')
ON CONFLICT (user_id) DO NOTHING;

-- 6. Students
INSERT INTO students (id, user_id, school_id, academic_year_id, section_id, admission_number, roll_number, date_of_birth, gender, blood_group, admission_date, enrollment_status) VALUES
('stu-prof-01', 'usr-stu-01', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'ADM-2024-0012', '05-A-01', '2016-03-12', 'Male', 'O+', '2024-04-01', 'ACTIVE'),
('stu-prof-02', 'usr-stu-02', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr6-a', 'ADM-2023-0045', '06-A-14', '2015-08-24', 'Female', 'B+', '2023-04-01', 'ACTIVE'),
('stu-prof-03', 'usr-stu-03', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'ADM-2024-0089', '05-A-02', '2016-11-05', 'Male', 'A+', '2024-04-01', 'ACTIVE')
ON CONFLICT (school_id, admission_number) DO NOTHING;

-- 7. Parent-Student Links (Suresh has 2 wards: Aarav in Gr 5-A, Diya in Gr 6-A)
INSERT INTO parent_students (parent_id, student_id, is_primary_contact, can_pickup) VALUES
('par-prof-01', 'stu-prof-01', TRUE, TRUE),
('par-prof-01', 'stu-prof-02', TRUE, TRUE),
('par-prof-02', 'stu-prof-03', TRUE, TRUE)
ON CONFLICT (parent_id, student_id) DO NOTHING;
