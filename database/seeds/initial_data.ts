/**
 * @file Structured Initial Seed Dataset
 * @module @school-diary/database/seeds/initial_data
 * @description Strongly-typed in-memory records matching SQL seeds for testing, frontend exploration, and migration verification.
 */

import {
  School,
  AcademicYear,
  Role,
  Permission,
  User,
  Teacher,
  Parent,
  Class,
  Section,
  Subject,
  ClassTeacher,
  TeacherAssignment,
  Student,
  ParentStudent,
  DiaryEntry,
  DiaryAttachment,
  AttendanceRecord,
  LeaveRequest,
  Circular,
  AuditLog
} from '../schema/schema.types.js';

export const SEED_SCHOOLS: School[] = [
  {
    id: 'sch-oakridge-001',
    name: 'Oakridge International Academy',
    code: 'OAK-2026',
    affiliationNumber: 'CBSE/AFF/2026/89412',
    board: 'CBSE',
    email: 'admin@oakridgeacademy.edu',
    phone: '+91-98765-43210',
    address: 'Plot 42, Knowledge Park III, Silicon Valley Boulevard',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560100',
    country: 'India',
    logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120',
    websiteUrl: 'https://oakridgeacademy.edu',
    timezone: 'Asia/Kolkata',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'sch-stmarys-002',
    name: 'St. Mary High School',
    code: 'STM-2026',
    affiliationNumber: 'ICSE/AFF/2025/11029',
    board: 'ICSE',
    email: 'principal@stmaryshigh.edu',
    phone: '+91-98123-45678',
    address: '14 Cathedral Crescent, Richmond Town',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560025',
    country: 'India',
    timezone: 'Asia/Kolkata',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
];

export const SEED_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay-2026-2027',
    schoolId: 'sch-oakridge-001',
    name: '2026-2027',
    startDate: '2026-04-01',
    endDate: '2027-03-31',
    isCurrent: true,
    isLocked: false,
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-01-10T00:00:00Z',
  },
  {
    id: 'ay-2025-2026',
    schoolId: 'sch-oakridge-001',
    name: '2025-2026',
    startDate: '2025-04-01',
    endDate: '2026-03-31',
    isCurrent: false,
    isLocked: true,
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2026-03-31T00:00:00Z',
  }
];

export const SEED_ROLES: Role[] = [
  { id: 'role-super-admin', code: 'SUPER_ADMIN', name: 'Super Administrator', description: 'Platform IT and global oversight', isSystemRole: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'role-school-admin', code: 'SCHOOL_ADMIN', name: 'School Principal', description: 'Institutional administrative leader', isSystemRole: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'role-teacher', code: 'TEACHER', name: 'Educator', description: 'Class coordinator and subject teacher', isSystemRole: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'role-parent', code: 'PARENT', name: 'Parent / Guardian', description: 'Student guardian with ward tracking', isSystemRole: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'role-student', code: 'STUDENT', name: 'Student', description: 'Enrolled academic pupil', isSystemRole: true, createdAt: '2026-01-01T00:00:00Z' },
];

export const SEED_USERS: User[] = [
  {
    id: 'usr-admin-01',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-super-admin',
    email: 'admin@oakridgeacademy.edu',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Dr. Rajesh',
    lastName: 'Sharma',
    phoneNumber: '+91-98111-22334',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    isActive: true,
    lastLoginAt: '2026-08-19T08:30:00Z',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-19T08:30:00Z',
  },
  {
    id: 'usr-tch-01',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-teacher',
    email: 'ananya.sen@oakridgeacademy.edu',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Ananya',
    lastName: 'Sen',
    phoneNumber: '+91-98222-33445',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    isActive: true,
    lastLoginAt: '2026-08-19T07:45:00Z',
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-08-19T07:45:00Z',
  },
  {
    id: 'usr-tch-02',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-teacher',
    email: 'vikram.mehta@oakridgeacademy.edu',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Vikram',
    lastName: 'Mehta',
    phoneNumber: '+91-98333-44556',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    isActive: true,
    lastLoginAt: '2026-08-18T14:10:00Z',
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-08-18T14:10:00Z',
  },
  {
    id: 'usr-par-01',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-parent',
    email: 'suresh.kumar@gmail.com',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Suresh',
    lastName: 'Kumar',
    phoneNumber: '+91-98444-55667',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    isActive: true,
    lastLoginAt: '2026-08-19T06:20:00Z',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-08-19T06:20:00Z',
  },
  {
    id: 'usr-stu-01',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-student',
    email: 'aarav.kumar@student.oakridge.edu',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Aarav',
    lastName: 'Kumar',
    phoneNumber: '+91-98444-55667',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    isActive: true,
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  },
  {
    id: 'usr-stu-02',
    schoolId: 'sch-oakridge-001',
    roleId: 'role-student',
    email: 'diya.kumar@student.oakridge.edu',
    passwordHash: '$2a$12$eG5o5YV11X.QJ9z3n3q1b.zQn5V5s1l0G1k1L3z6p4m2w1r0t9y8u',
    firstName: 'Diya',
    lastName: 'Kumar',
    phoneNumber: '+91-98444-55667',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    isActive: true,
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  }
];

export const SEED_TEACHERS: Teacher[] = [
  {
    id: 'tch-prof-01',
    userId: 'usr-tch-01',
    schoolId: 'sch-oakridge-001',
    employeeCode: 'EMP-OAK-089',
    qualification: 'M.Sc. Mathematics, B.Ed',
    specialization: 'Advanced Algebra & Geometry',
    joiningDate: '2021-06-15',
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'tch-prof-02',
    userId: 'usr-tch-02',
    schoolId: 'sch-oakridge-001',
    employeeCode: 'EMP-OAK-112',
    qualification: 'M.Sc. Physics, Ph.D.',
    specialization: 'Mechanics & Optics',
    joiningDate: '2022-07-01',
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-01-15T00:00:00Z',
  }
];

export const SEED_PARENTS: Parent[] = [
  {
    id: 'par-prof-01',
    userId: 'usr-par-01',
    schoolId: 'sch-oakridge-001',
    relationship: 'Father',
    occupation: 'Lead Cloud Architect',
    alternatePhone: '+91-98444-99887',
    emergencyContact: '+91-98444-11223',
    address: 'Flat 402, Prestige Palms, Whitefield, Bengaluru',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  }
];

export const SEED_CLASSES: Class[] = [
  { id: 'cls-gr4', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', name: 'Grade 4', displayOrder: 4, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'cls-gr5', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', name: 'Grade 5', displayOrder: 5, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'cls-gr6', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', name: 'Grade 6', displayOrder: 6, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'cls-gr10', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', name: 'Grade 10', displayOrder: 10, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' }
];

export const SEED_SECTIONS: Section[] = [
  { id: 'sec-gr5-a', schoolId: 'sch-oakridge-001', classId: 'cls-gr5', name: 'A', roomNumber: 'Room 201', capacity: 35, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'sec-gr5-b', schoolId: 'sch-oakridge-001', classId: 'cls-gr5', name: 'B', roomNumber: 'Room 202', capacity: 35, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'sec-gr6-a', schoolId: 'sch-oakridge-001', classId: 'cls-gr6', name: 'A', roomNumber: 'Room 301', capacity: 35, createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
];

export const SEED_SUBJECTS: Subject[] = [
  { id: 'sub-math', schoolId: 'sch-oakridge-001', name: 'Mathematics', code: 'MATH-101', type: 'THEORY', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sub-sci', schoolId: 'sch-oakridge-001', name: 'Science & Physics', code: 'SCI-101', type: 'THEORY', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sub-eng', schoolId: 'sch-oakridge-001', name: 'English Literature', code: 'ENG-101', type: 'THEORY', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sub-cs', schoolId: 'sch-oakridge-001', name: 'Computer Science & AI', code: 'CS-101', type: 'PRACTICAL', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
];

export const SEED_CLASS_TEACHERS: ClassTeacher[] = [
  { id: 'ct-gr5a', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', sectionId: 'sec-gr5-a', teacherId: 'tch-prof-01', isPrimary: true, createdAt: '2026-01-15T00:00:00Z' },
  { id: 'ct-gr6a', schoolId: 'sch-oakridge-001', academicYearId: 'ay-2026-2027', sectionId: 'sec-gr6-a', teacherId: 'tch-prof-02', isPrimary: true, createdAt: '2026-01-15T00:00:00Z' }
];

export const SEED_STUDENTS: Student[] = [
  {
    id: 'stu-prof-01',
    userId: 'usr-stu-01',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    admissionNumber: 'ADM-2024-0012',
    rollNumber: '05-A-01',
    dateOfBirth: '2016-03-12',
    gender: 'Male',
    bloodGroup: 'O+',
    admissionDate: '2024-04-01',
    enrollmentStatus: 'ACTIVE',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  },
  {
    id: 'stu-prof-02',
    userId: 'usr-stu-02',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr6-a',
    admissionNumber: 'ADM-2023-0045',
    rollNumber: '06-A-14',
    dateOfBirth: '2015-08-24',
    gender: 'Female',
    bloodGroup: 'B+',
    admissionDate: '2023-04-01',
    enrollmentStatus: 'ACTIVE',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  }
];

export const SEED_PARENT_STUDENTS: ParentStudent[] = [
  { parentId: 'par-prof-01', studentId: 'stu-prof-01', isPrimaryContact: true, canPickup: true, createdAt: '2026-02-01T00:00:00Z' },
  { parentId: 'par-prof-01', studentId: 'stu-prof-02', isPrimaryContact: true, canPickup: true, createdAt: '2026-02-01T00:00:00Z' }
];

export const SEED_DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: 'dry-001',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    subjectId: 'sub-math',
    teacherId: 'tch-prof-01',
    entryType: 'HOMEWORK',
    title: 'Fractions & Decimal Operations - Chapter 4 Exercises',
    content: 'Complete Question 1 through 12 from Page 84 of the NCERT/CBSE Textbook. Pay special attention to mixed fraction conversions and show step-by-step working in your green homework notebook.',
    dueDate: '2026-08-21',
    estimatedMinutes: 35,
    isPublished: true,
    publishedAt: '2026-08-19T14:30:00Z',
    createdAt: '2026-08-19T14:30:00Z',
    updatedAt: '2026-08-19T14:30:00Z',
  },
  {
    id: 'dry-002',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    subjectId: 'sub-sci',
    teacherId: 'tch-prof-02',
    entryType: 'PROJECT',
    title: 'Photosynthesis Solar Energy Diagram & Experiment Log',
    content: 'Draw and label the chlorophyll light absorption cycle on an A4 sheet. Record observation notes from the leaf iodine starch test conducted in yesterday laboratory period.',
    dueDate: '2026-08-24',
    estimatedMinutes: 45,
    isPublished: true,
    publishedAt: '2026-08-19T15:00:00Z',
    createdAt: '2026-08-19T15:00:00Z',
    updatedAt: '2026-08-19T15:00:00Z',
  }
];

export const SEED_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  {
    id: 'att-rec-01',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    studentId: 'stu-prof-01',
    markedByTeacherId: 'tch-prof-01',
    attendanceDate: '2026-08-19',
    status: 'PRESENT',
    markedAt: '2026-08-19T08:35:00Z',
    createdAt: '2026-08-19T08:35:00Z',
    updatedAt: '2026-08-19T08:35:00Z',
  },
  {
    id: 'att-rec-02',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    studentId: 'stu-prof-01',
    markedByTeacherId: 'tch-prof-01',
    attendanceDate: '2026-08-18',
    status: 'PRESENT',
    markedAt: '2026-08-18T08:35:00Z',
    createdAt: '2026-08-18T08:35:00Z',
    updatedAt: '2026-08-18T08:35:00Z',
  },
  {
    id: 'att-rec-03',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    sectionId: 'sec-gr5-a',
    studentId: 'stu-prof-01',
    markedByTeacherId: 'tch-prof-01',
    attendanceDate: '2026-08-17',
    status: 'EXCUSED',
    reason: 'Approved Medical leave - Apollo Dental Clinic checkup',
    markedAt: '2026-08-17T08:35:00Z',
    createdAt: '2026-08-17T08:35:00Z',
    updatedAt: '2026-08-17T08:35:00Z',
  }
];

export const SEED_CIRCULARS: Circular[] = [
  {
    id: 'circ-001',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    authorUserId: 'usr-admin-01',
    circularNumber: 'CIR-2026-08/42',
    title: 'Annual Science & Innovation Fair 2026 - Project Submissions Open',
    category: 'ACADEMIC',
    targetAudience: 'ALL',
    content: 'We are delighted to announce the Oakridge Annual Science & Innovation Fair scheduled for September 15th, 2026. Students from Grade 4 through 10 are encouraged to submit their project abstracts by August 30th.',
    isPinned: true,
    requiresParentAck: true,
    publishedAt: '2026-08-15T09:00:00Z',
    createdAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 'circ-002',
    schoolId: 'sch-oakridge-001',
    academicYearId: 'ay-2026-2027',
    authorUserId: 'usr-admin-01',
    circularNumber: 'CIR-2026-08/43',
    title: 'Upcoming National Holiday Schedule & Campus Advisory',
    category: 'HOLIDAY',
    targetAudience: 'ALL',
    content: 'The school campus will remain closed on Friday for national celebrations. Regular classes resume Monday at 08:00 AM sharp in full school uniform.',
    isPinned: false,
    requiresParentAck: false,
    publishedAt: '2026-08-18T11:00:00Z',
    createdAt: '2026-08-18T11:00:00Z',
  }
];
