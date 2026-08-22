-- Seed: 002_seed_academic_structure
-- Description: Seeds Classes (Grade 1 to 10), Sections (A, B), and Core Academic Subjects.

-- 1. Classes
INSERT INTO classes (id, school_id, academic_year_id, name, display_order) VALUES
('cls-gr4', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 4', 4),
('cls-gr5', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 5', 5),
('cls-gr6', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 6', 6),
('cls-gr7', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 7', 7),
('cls-gr8', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 8', 8),
('cls-gr9', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 9', 9),
('cls-gr10', 'sch-oakridge-001', 'ay-2026-2027', 'Grade 10', 10)
ON CONFLICT (school_id, academic_year_id, name) DO NOTHING;

-- 2. Sections
INSERT INTO sections (id, school_id, class_id, name, room_number, capacity) VALUES
('sec-gr5-a', 'sch-oakridge-001', 'cls-gr5', 'A', 'Room 201', 35),
('sec-gr5-b', 'sch-oakridge-001', 'cls-gr5', 'B', 'Room 202', 35),
('sec-gr6-a', 'sch-oakridge-001', 'cls-gr6', 'A', 'Room 301', 35),
('sec-gr6-b', 'sch-oakridge-001', 'cls-gr6', 'B', 'Room 302', 35),
('sec-gr10-a', 'sch-oakridge-001', 'cls-gr10', 'A', 'Senior Block 101', 40)
ON CONFLICT (class_id, name) DO NOTHING;

-- 3. Core Academic Subjects
INSERT INTO subjects (id, school_id, name, code, type) VALUES
('sub-math', 'sch-oakridge-001', 'Mathematics', 'MATH-101', 'THEORY'),
('sub-sci', 'sch-oakridge-001', 'Science & Physics', 'SCI-101', 'THEORY'),
('sub-eng', 'sch-oakridge-001', 'English Literature', 'ENG-101', 'THEORY'),
('sub-soc', 'sch-oakridge-001', 'Social Studies & History', 'SOC-101', 'THEORY'),
('sub-cs', 'sch-oakridge-001', 'Computer Science & AI', 'CS-101', 'PRACTICAL'),
('sub-art', 'sch-oakridge-001', 'Visual Arts & Design', 'ART-101', 'VOCATIONAL')
ON CONFLICT (school_id, code) DO NOTHING;
