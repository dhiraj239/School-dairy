-- Seed: 004_seed_diary_attendance_records
-- Description: Seeds Realistic Diary Entries, Homework Attachments, Attendance Roll Calls, Leave Requests, and Circulars.

-- 1. Daily Diary & Homework Entries
INSERT INTO diary_entries (
    id, school_id, academic_year_id, section_id, subject_id, teacher_id, entry_type, title, content, due_date, estimated_minutes, is_published
) VALUES 
(
    'dry-001',
    'sch-oakridge-001',
    'ay-2026-2027',
    'sec-gr5-a',
    'sub-math',
    'tch-prof-01',
    'HOMEWORK',
    'Fractions & Decimal Operations - Chapter 4 Exercises',
    'Complete Question 1 through 12 from Page 84 of the NCERT/CBSE Textbook. Pay special attention to mixed fraction conversions and show step-by-step working in your green homework notebook.',
    '2026-08-21',
    35,
    TRUE
),
(
    'dry-002',
    'sch-oakridge-001',
    'ay-2026-2027',
    'sec-gr5-a',
    'sub-sci',
    'tch-prof-02',
    'PROJECT',
    'Photosynthesis Solar Energy Diagram & Experiment Log',
    'Draw and label the chlorophyll light absorption cycle on an A4 sheet. Record observation notes from the leaf iodine starch test conducted in yesterday laboratory period.',
    '2026-08-24',
    45,
    TRUE
),
(
    'dry-003',
    'sch-oakridge-001',
    'ay-2026-2027',
    'sec-gr6-a',
    'sub-math',
    'tch-prof-01',
    'HOMEWORK',
    'Linear Equations in One Variable - Problem Set 3',
    'Solve Exercise 3.2 problems 1 to 15. Verify solutions by substituting x values back into the primary algebraic expression.',
    '2026-08-22',
    40,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 2. Diary Attachments
INSERT INTO diary_attachments (id, diary_entry_id, file_name, file_url, file_type, file_size_bytes) VALUES
('att-dry-01', 'dry-001', 'Fractions_Practice_Worksheet_Ch4.pdf', '/uploads/assignments/Fractions_Practice_Worksheet_Ch4.pdf', 'application/pdf', 1048576),
('att-dry-02', 'dry-002', 'Photosynthesis_Lab_Guide.pdf', '/uploads/assignments/Photosynthesis_Lab_Guide.pdf', 'application/pdf', 2097152)
ON CONFLICT (id) DO NOTHING;

-- 3. Attendance Records for Grade 5-A (Current & Recent Dates)
INSERT INTO attendance_records (
    id, school_id, academic_year_id, section_id, student_id, marked_by_teacher_id, attendance_date, status, reason
) VALUES 
-- 2026-08-19
('att-rec-01', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-01', 'tch-prof-01', '2026-08-19', 'PRESENT', NULL),
('att-rec-02', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-03', 'tch-prof-01', '2026-08-19', 'PRESENT', NULL),
-- 2026-08-18
('att-rec-03', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-01', 'tch-prof-01', '2026-08-18', 'PRESENT', NULL),
('att-rec-04', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-03', 'tch-prof-01', '2026-08-18', 'LATE', 'Arrived 15 minutes late due to metro transit delay'),
-- 2026-08-17
('att-rec-05', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-01', 'tch-prof-01', '2026-08-17', 'EXCUSED', 'Medical appointment with pediatric dentist'),
('att-rec-06', 'sch-oakridge-001', 'ay-2026-2027', 'sec-gr5-a', 'stu-prof-03', 'tch-prof-01', '2026-08-17', 'PRESENT', NULL)
ON CONFLICT (academic_year_id, student_id, attendance_date) DO NOTHING;

-- 4. Leave Request
INSERT INTO leave_requests (
    id, school_id, academic_year_id, student_id, parent_id, start_date, end_date, leave_type, reason, status, reviewed_by_user_id, review_remarks
) VALUES (
    'lv-req-001',
    'sch-oakridge-001',
    'ay-2026-2027',
    'stu-prof-01',
    'par-prof-01',
    '2026-08-17',
    '2026-08-17',
    'MEDICAL',
    'Aarav needs to visit Apollo Dental Clinic for mandatory orthodontic checkup.',
    'APPROVED',
    'usr-tch-01',
    'Leave approved. Please ensure homework from missed classes is submitted by Friday.'
) ON CONFLICT (id) DO NOTHING;

-- 5. Circulars
INSERT INTO circulars (
    id, school_id, academic_year_id, author_user_id, circular_number, title, category, target_audience, content, is_pinned, requires_parent_ack
) VALUES 
(
    'circ-001',
    'sch-oakridge-001',
    'ay-2026-2027',
    'usr-admin-01',
    'CIR-2026-08/42',
    'Annual Science & Innovation Fair 2026 - Registration Open',
    'ACADEMIC',
    'ALL',
    'We are delighted to announce the Oakridge Annual Science & Innovation Fair scheduled for September 15th, 2026. Students from Grade 4 through 10 are encouraged to submit their project abstracts by August 30th.',
    TRUE,
    TRUE
),
(
    'circ-002',
    'sch-oakridge-001',
    'ay-2026-2027',
    'usr-admin-01',
    'CIR-2026-08/43',
    'Independence Day & National Holiday Schedule',
    'HOLIDAY',
    'ALL',
    'The school campus will remain closed on Friday for national celebrations. Regular classes resume Monday at 08:00 AM sharp in full school uniform.',
    FALSE,
    FALSE
) ON CONFLICT (school_id, circular_number) DO NOTHING;

-- 6. Audit Trail
INSERT INTO audit_logs (id, school_id, user_id, action, entity_type, entity_id, ip_address) VALUES
('aud-01', 'sch-oakridge-001', 'usr-admin-01', 'SYSTEM_INITIALIZATION', 'SYSTEM', 'sch-oakridge-001', '127.0.0.1'),
('aud-02', 'sch-oakridge-001', 'usr-tch-01', 'ATTENDANCE_MARKED', 'ATTENDANCE', 'sec-gr5-a', '192.168.1.45'),
('aud-03', 'sch-oakridge-001', 'usr-tch-01', 'DIARY_POSTED', 'DIARY', 'dry-001', '192.168.1.45')
ON CONFLICT (id) DO NOTHING;
