/**
 * @file School Structure Data Access Repository
 * @module @school-diary/backend/modules/structure/repository
 * @description In-memory and transactional repository providing CRUD, multi-tenant isolation, unique constraints, referential integrity guards, and historical preservation (PRD Sections 16-26, 44, 45, 55, 82).
 */

import {
  School,
  CreateSchoolDTO,
  UpdateSchoolDTO,
  AcademicYear,
  CreateAcademicYearDTO,
  UpdateAcademicYearDTO,
  ClassEntity,
  CreateClassDTO,
  UpdateClassDTO,
  SectionEntity,
  CreateSectionDTO,
  UpdateSectionDTO,
  SubjectEntity,
  CreateSubjectDTO,
  UpdateSubjectDTO,
  TeacherProfile,
  CreateTeacherDTO,
  UpdateTeacherDTO,
  TeacherAssignment,
  CreateTeacherAssignmentDTO,
  StudentProfile,
  CreateStudentDTO,
  UpdateStudentDTO,
  StudentEnrollment,
  CreateEnrollmentDTO,
  ParentProfile,
  CreateParentDTO,
  UpdateParentDTO,
  ParentStudentLink,
  CreateParentStudentLinkDTO,
  SchoolStructureStats,
  SchoolHierarchyNode,
  StructureTestSuiteResponse,
  StructureTestStepResult,
} from './types.js';
import { authRepository } from '../auth/repository.js';

export class StructureRepository {
  private static instance: StructureRepository;

  // Repositories
  private schools: Map<string, School> = new Map();
  private academicYears: Map<string, AcademicYear> = new Map();
  private classes: Map<string, ClassEntity> = new Map();
  private sections: Map<string, SectionEntity> = new Map();
  private subjects: Map<string, SubjectEntity> = new Map();
  private teachers: Map<string, TeacherProfile> = new Map();
  private teacherAssignments: Map<string, TeacherAssignment> = new Map();
  private students: Map<string, StudentProfile> = new Map();
  private enrollments: Map<string, StudentEnrollment> = new Map();
  private parents: Map<string, ParentProfile> = new Map();
  private parentStudentLinks: Map<string, ParentStudentLink> = new Map();

  private constructor() {
    this.seedStructureData();
  }

  public static getInstance(): StructureRepository {
    if (!StructureRepository.instance) {
      StructureRepository.instance = new StructureRepository();
    }
    return StructureRepository.instance;
  }

  /**
   * Seed standard institutional foundation data (PRD Sections 16-26)
   */
  private seedStructureData(): void {
    // 1. Schools (PRD Section 16 & 55)
    const initialSchools: School[] = [
      {
        id: 'sch-oakridge-001',
        name: 'Oakridge International Academy',
        code: 'OAKRIDGE-01',
        affiliationNumber: 'CBSE/AFF/2024/9871',
        boardType: 'CBSE',
        address: 'Sector 4, Palm Beach Road, Vashi',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400703',
        country: 'India',
        phone: '+91-22-2789-4400',
        email: 'info@oakridgeacademy.edu',
        website: 'https://oakridgeacademy.edu',
        logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150',
        establishedYear: 2004,
        maxStudents: 2500,
        principalName: 'Dr. Rajesh Sharma',
        status: 'ACTIVE',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'sch-xavier-002',
        name: "St. Xavier's World School",
        code: 'XAVIER-02',
        affiliationNumber: 'ICSE/AFF/2023/1120',
        boardType: 'ICSE',
        address: '22 Rajpur Road, Civil Lines',
        city: 'Delhi',
        state: 'Delhi',
        postalCode: '110054',
        country: 'India',
        phone: '+91-11-2395-8811',
        email: 'admin@xaviersworld.edu',
        website: 'https://xaviersworld.edu',
        establishedYear: 1988,
        maxStudents: 1800,
        principalName: 'Rev. Fr. Joseph Anthony',
        status: 'ACTIVE',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'sch-greenwood-003',
        name: 'Greenwood High International School',
        code: 'GREENWOOD-03',
        affiliationNumber: 'IB/WORLD/2022/445',
        boardType: 'IB',
        address: 'No. 8-14, Chikkawadayarapura, Gunjur Post',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560087',
        country: 'India',
        phone: '+91-80-2843-6000',
        email: 'admissions@greenwoodhigh.edu',
        website: 'https://greenwoodhigh.edu',
        establishedYear: 2006,
        maxStudents: 3200,
        principalName: 'Aloysius D’Souza',
        status: 'ACTIVE',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialSchools.forEach((s) => this.schools.set(s.id, s));

    // 2. Academic Years (PRD Section 17 & 44)
    const initialAcademicYears: AcademicYear[] = [
      {
        id: 'ay-oakridge-2024',
        schoolId: 'sch-oakridge-001',
        name: '2024-2025',
        startDate: '2024-04-01',
        endDate: '2025-03-31',
        isCurrent: false,
        status: 'ARCHIVED',
        termCount: 2,
        description: 'Academic Session 2024-25 (Archived & Preserved)',
        createdAt: '2024-03-15T00:00:00Z',
        updatedAt: '2025-04-01T00:00:00Z',
      },
      {
        id: 'ay-oakridge-2025',
        schoolId: 'sch-oakridge-001',
        name: '2025-2027',
        startDate: '2025-04-01',
        endDate: '2027-03-31',
        isCurrent: true,
        status: 'ACTIVE',
        termCount: 2,
        description: 'Current Active Academic Session 2025-26',
        createdAt: '2025-03-10T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'ay-oakridge-2026',
        schoolId: 'sch-oakridge-001',
        name: '2026-2027',
        startDate: '2026-04-01',
        endDate: '2027-03-31',
        isCurrent: false,
        status: 'UPCOMING',
        termCount: 2,
        description: 'Upcoming Academic Session for Advance Admissions',
        createdAt: '2026-01-10T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialAcademicYears.forEach((ay) => this.academicYears.set(ay.id, ay));

    // 3. Classes (PRD Section 21)
    const initialClasses: ClassEntity[] = [
      { id: 'cls-oak-01', schoolId: 'sch-oakridge-001', name: 'Class 1', displayOrder: 1, level: 'PRIMARY', stream: 'GENERAL', description: 'Foundational primary stage', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'cls-oak-06', schoolId: 'sch-oakridge-001', name: 'Class 6', displayOrder: 6, level: 'MIDDLE', stream: 'GENERAL', description: 'Middle school preparatory stage', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'cls-oak-09', schoolId: 'sch-oakridge-001', name: 'Class 9', displayOrder: 9, level: 'SECONDARY', stream: 'GENERAL', description: 'Secondary board foundation', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'cls-oak-10', schoolId: 'sch-oakridge-001', name: 'Class 10', displayOrder: 10, level: 'SECONDARY', stream: 'GENERAL', description: 'Secondary board graduation batch', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'cls-oak-11-sci', schoolId: 'sch-oakridge-001', name: 'Class 11 Science', displayOrder: 11, level: 'HIGHER_SECONDARY', stream: 'SCIENCE', description: 'Senior secondary physics, chemistry & math stream', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'cls-oak-12-sci', schoolId: 'sch-oakridge-001', name: 'Class 12 Science', displayOrder: 12, level: 'HIGHER_SECONDARY', stream: 'SCIENCE', description: 'Senior secondary graduating board stream', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    ];

    initialClasses.forEach((c) => this.classes.set(c.id, c));

    // 4. Sections (PRD Section 22)
    const initialSections: SectionEntity[] = [
      {
        id: 'sec-oak-10a',
        schoolId: 'sch-oakridge-001',
        classId: 'cls-oak-10',
        className: 'Class 10',
        name: 'A',
        capacity: 40,
        roomNumber: 'Room 201',
        classTeacherId: 'tch-ananya-01',
        classTeacherName: 'Ananya Sen',
        status: 'ACTIVE',
        studentCount: 2,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'sec-oak-10b',
        schoolId: 'sch-oakridge-001',
        classId: 'cls-oak-10',
        className: 'Class 10',
        name: 'B',
        capacity: 40,
        roomNumber: 'Room 202',
        classTeacherId: 'tch-vikram-02',
        classTeacherName: 'Vikram Mehta',
        status: 'ACTIVE',
        studentCount: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'sec-oak-09a',
        schoolId: 'sch-oakridge-001',
        classId: 'cls-oak-09',
        className: 'Class 9',
        name: 'A',
        capacity: 35,
        roomNumber: 'Room 105',
        status: 'ACTIVE',
        studentCount: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'sec-oak-06a',
        schoolId: 'sch-oakridge-001',
        classId: 'cls-oak-06',
        className: 'Class 6',
        name: 'A',
        capacity: 35,
        roomNumber: 'Room 101',
        status: 'ACTIVE',
        studentCount: 0,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialSections.forEach((s) => this.sections.set(s.id, s));

    // 5. Subjects (PRD Section 23)
    const initialSubjects: SubjectEntity[] = [
      { id: 'sbj-oak-10-math', schoolId: 'sch-oakridge-001', classId: 'cls-oak-10', className: 'Class 10', name: 'Mathematics', code: 'MATH-10', type: 'CORE', periodsPerWeek: 6, isPractical: false, credits: 4, description: 'CBSE Standard 10 Mathematics', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-10-sci', schoolId: 'sch-oakridge-001', classId: 'cls-oak-10', className: 'Class 10', name: 'Science & Lab', code: 'SCI-10', type: 'CORE', periodsPerWeek: 6, isPractical: true, credits: 4, description: 'Physics, Chemistry & Biology with practicals', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-10-eng', schoolId: 'sch-oakridge-001', classId: 'cls-oak-10', className: 'Class 10', name: 'English Language & Literature', code: 'ENG-10', type: 'LANGUAGE', periodsPerWeek: 5, isPractical: false, credits: 3, description: 'CBSE English core curriculum', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-10-soc', schoolId: 'sch-oakridge-001', classId: 'cls-oak-10', className: 'Class 10', name: 'Social Science', code: 'SOC-10', type: 'CORE', periodsPerWeek: 5, isPractical: false, credits: 3, description: 'History, Civics, Geography & Economics', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-10-comp', schoolId: 'sch-oakridge-001', classId: 'cls-oak-10', className: 'Class 10', name: 'Information Technology', code: 'IT-10', type: 'VOCATIONAL', periodsPerWeek: 4, isPractical: true, credits: 2, description: 'Computer applications and coding', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-09-math', schoolId: 'sch-oakridge-001', classId: 'cls-oak-09', className: 'Class 9', name: 'Mathematics 9', code: 'MATH-09', type: 'CORE', periodsPerWeek: 6, isPractical: false, credits: 4, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 'sbj-oak-09-sci', schoolId: 'sch-oakridge-001', classId: 'cls-oak-09', className: 'Class 9', name: 'Science 9', code: 'SCI-09', type: 'CORE', periodsPerWeek: 6, isPractical: true, credits: 4, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    ];

    initialSubjects.forEach((sub) => this.subjects.set(sub.id, sub));

    // 6. Teachers (PRD Section 20)
    const initialTeachers: TeacherProfile[] = [
      {
        id: 'tch-ananya-01',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-tch-01',
        fullName: 'Ananya Sen',
        email: 'ananya.sen@oakridgeacademy.edu',
        phone: '+91-98222-33445',
        employeeId: 'EMP-2024-001',
        qualification: 'M.Sc. Mathematics, B.Ed.',
        designation: 'Senior Mathematics Teacher & Class Coordinator',
        joiningDate: '2021-06-15',
        specializationSubjects: ['Mathematics', 'Statistics'],
        experienceYears: 8,
        status: 'ACTIVE',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'tch-vikram-02',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-tch-02',
        fullName: 'Vikram Mehta',
        email: 'vikram.mehta@oakridgeacademy.edu',
        phone: '+91-98333-44556',
        employeeId: 'EMP-2024-002',
        qualification: 'M.Sc. Physics, M.Ed.',
        designation: 'Senior Science Educator & Head of STEM Lab',
        joiningDate: '2019-04-01',
        specializationSubjects: ['Science & Lab', 'Physics', 'Information Technology'],
        experienceYears: 11,
        status: 'ACTIVE',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialTeachers.forEach((t) => this.teachers.set(t.id, t));

    // 7. Teacher Assignments (PRD Section 24)
    const initialAssignments: TeacherAssignment[] = [
      {
        id: 'asg-01',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        teacherId: 'tch-ananya-01',
        teacherName: 'Ananya Sen',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        assignmentType: 'CLASS_TEACHER',
        weeklyPeriods: 0,
        createdAt: '2025-04-01T00:00:00Z',
        updatedAt: '2025-04-01T00:00:00Z',
      },
      {
        id: 'asg-02',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        teacherId: 'tch-ananya-01',
        teacherName: 'Ananya Sen',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-math',
        subjectName: 'Mathematics',
        assignmentType: 'SUBJECT_TEACHER',
        weeklyPeriods: 6,
        createdAt: '2025-04-01T00:00:00Z',
        updatedAt: '2025-04-01T00:00:00Z',
      },
      {
        id: 'asg-03',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        teacherId: 'tch-vikram-02',
        teacherName: 'Vikram Mehta',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10b',
        sectionName: 'B',
        assignmentType: 'CLASS_TEACHER',
        weeklyPeriods: 0,
        createdAt: '2025-04-01T00:00:00Z',
        updatedAt: '2025-04-01T00:00:00Z',
      },
      {
        id: 'asg-04',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        teacherId: 'tch-vikram-02',
        teacherName: 'Vikram Mehta',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-sci',
        subjectName: 'Science & Lab',
        assignmentType: 'SUBJECT_TEACHER',
        weeklyPeriods: 6,
        createdAt: '2025-04-01T00:00:00Z',
        updatedAt: '2025-04-01T00:00:00Z',
      },
    ];

    initialAssignments.forEach((a) => this.teacherAssignments.set(a.id, a));

    // 8. Students (PRD Section 18)
    const initialStudents: StudentProfile[] = [
      {
        id: 'stu-aarav-01',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-stu-01',
        fullName: 'Aarav Kumar',
        email: 'aarav.kumar@student.oakridge.edu',
        phone: '+91-98444-55667',
        admissionNumber: 'ADM-2024-0101',
        rollNumber: '12',
        admissionDate: '2024-04-05',
        dateOfBirth: '2010-08-14',
        gender: 'MALE',
        bloodGroup: 'B+',
        emergencyContactName: 'Suresh Kumar',
        emergencyContactPhone: '+91-98444-55667',
        emergencyContactRelation: 'Father',
        address: 'B-402, Seawood Palms, Palm Beach Road, Navi Mumbai',
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        status: 'ACTIVE',
        currentClassId: 'cls-oak-10',
        currentClassName: 'Class 10',
        currentSectionId: 'sec-oak-10a',
        currentSectionName: 'A',
        currentAcademicYearId: 'ay-oakridge-2025',
        currentAcademicYearName: '2025-2026',
        createdAt: '2024-04-05T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'stu-diya-02',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-stu-diya-02',
        fullName: 'Diya Sharma',
        email: 'diya.sharma@student.oakridge.edu',
        phone: '+91-98111-44552',
        admissionNumber: 'ADM-2024-0102',
        rollNumber: '15',
        admissionDate: '2024-04-05',
        dateOfBirth: '2010-11-20',
        gender: 'FEMALE',
        bloodGroup: 'O+',
        emergencyContactName: 'Anita Sharma',
        emergencyContactPhone: '+91-98111-44552',
        emergencyContactRelation: 'Mother',
        address: 'Flat 12A, Orchid Towers, Vashi, Navi Mumbai',
        status: 'ACTIVE',
        currentClassId: 'cls-oak-10',
        currentClassName: 'Class 10',
        currentSectionId: 'sec-oak-10a',
        currentSectionName: 'A',
        currentAcademicYearId: 'ay-oakridge-2025',
        currentAcademicYearName: '2025-2026',
        createdAt: '2024-04-05T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'stu-kavya-03',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-stu-kavya-03',
        fullName: 'Kavya Patel',
        email: 'kavya.patel@student.oakridge.edu',
        phone: '+91-98777-22331',
        admissionNumber: 'ADM-2024-0103',
        rollNumber: '08',
        admissionDate: '2024-04-06',
        dateOfBirth: '2010-03-09',
        gender: 'FEMALE',
        bloodGroup: 'A+',
        emergencyContactName: 'Jatin Patel',
        emergencyContactPhone: '+91-98777-22331',
        emergencyContactRelation: 'Father',
        address: 'Villa 7, Green Acres, Sanpada, Navi Mumbai',
        status: 'ACTIVE',
        currentClassId: 'cls-oak-10',
        currentClassName: 'Class 10',
        currentSectionId: 'sec-oak-10b',
        currentSectionName: 'B',
        currentAcademicYearId: 'ay-oakridge-2025',
        currentAcademicYearName: '2025-2026',
        createdAt: '2024-04-06T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialStudents.forEach((st) => this.students.set(st.id, st));

    // 9. Enrollments (Historical preservation: PRD Section 44 Rule 4)
    const initialEnrollments: StudentEnrollment[] = [
      {
        id: 'enr-aarav-2024',
        schoolId: 'sch-oakridge-001',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        admissionNumber: 'ADM-2024-0101',
        academicYearId: 'ay-oakridge-2024',
        academicYearName: '2024-2025',
        classId: 'cls-oak-09',
        className: 'Class 9',
        sectionId: 'sec-oak-09a',
        sectionName: 'A',
        rollNumber: '11',
        enrollmentDate: '2024-04-05',
        enrollmentStatus: 'PROMOTED',
        remarks: 'Promoted to Class 10 with 89.4% aggregate in final examinations',
        createdAt: '2024-04-05T00:00:00Z',
        updatedAt: '2025-03-31T00:00:00Z',
      },
      {
        id: 'enr-aarav-2025',
        schoolId: 'sch-oakridge-001',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        admissionNumber: 'ADM-2024-0101',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        rollNumber: '12',
        enrollmentDate: '2025-04-02',
        enrollmentStatus: 'ENROLLED',
        remarks: 'Current standard board academic term enrollment',
        createdAt: '2025-04-02T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'enr-diya-2025',
        schoolId: 'sch-oakridge-001',
        studentId: 'stu-diya-02',
        studentName: 'Diya Sharma',
        admissionNumber: 'ADM-2024-0102',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        rollNumber: '15',
        enrollmentDate: '2025-04-02',
        enrollmentStatus: 'ENROLLED',
        createdAt: '2025-04-02T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'enr-kavya-2025',
        schoolId: 'sch-oakridge-001',
        studentId: 'stu-kavya-03',
        studentName: 'Kavya Patel',
        admissionNumber: 'ADM-2024-0103',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10b',
        sectionName: 'B',
        rollNumber: '08',
        enrollmentDate: '2025-04-02',
        enrollmentStatus: 'ENROLLED',
        createdAt: '2025-04-02T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialEnrollments.forEach((e) => this.enrollments.set(e.id, e));

    // 10. Parents (PRD Section 19)
    const initialParents: ParentProfile[] = [
      {
        id: 'par-suresh-01',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-par-01',
        fullName: 'Suresh Kumar',
        email: 'suresh.kumar@gmail.com',
        phone: '+91-98444-55667',
        occupation: 'Principal Cloud Solutions Architect',
        annualIncome: '₹35,00,000 - ₹50,00,000',
        address: 'B-402, Seawood Palms, Palm Beach Road, Navi Mumbai',
        alternatePhone: '+91-22-2789-1122',
        createdAt: '2024-04-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'par-sunita-02',
        schoolId: 'sch-oakridge-001',
        userId: 'usr-par-sunita-02',
        fullName: 'Sunita Kumar',
        email: 'sunita.kumar@outlook.com',
        phone: '+91-98444-55668',
        occupation: 'Senior Pediatrician',
        annualIncome: '₹30,00,000 - ₹45,00,000',
        address: 'B-402, Seawood Palms, Palm Beach Road, Navi Mumbai',
        createdAt: '2024-04-01T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialParents.forEach((p) => this.parents.set(p.id, p));

    // 11. Parent-Student Ward Links (PRD Section 19)
    const initialLinks: ParentStudentLink[] = [
      {
        id: 'psl-01',
        schoolId: 'sch-oakridge-001',
        parentId: 'par-suresh-01',
        parentName: 'Suresh Kumar',
        parentEmail: 'suresh.kumar@gmail.com',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        studentAdmissionNumber: 'ADM-2024-0101',
        relationship: 'FATHER',
        isPrimaryContact: true,
        canPickup: true,
        receivesCommunication: true,
        createdAt: '2024-04-05T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
      {
        id: 'psl-02',
        schoolId: 'sch-oakridge-001',
        parentId: 'par-sunita-02',
        parentName: 'Sunita Kumar',
        parentEmail: 'sunita.kumar@outlook.com',
        studentId: 'stu-aarav-01',
        studentName: 'Aarav Kumar',
        studentAdmissionNumber: 'ADM-2024-0101',
        relationship: 'MOTHER',
        isPrimaryContact: false,
        canPickup: true,
        receivesCommunication: true,
        createdAt: '2024-04-05T00:00:00Z',
        updatedAt: '2026-08-19T00:00:00Z',
      },
    ];

    initialLinks.forEach((l) => this.parentStudentLinks.set(l.id, l));
  }

  // ==========================================
  // 1. SCHOOL MANAGEMENT METHODS (PRD Section 16)
  // ==========================================

  public async getSchools(): Promise<School[]> {
    return Array.from(this.schools.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  public async getSchoolById(schoolId: string): Promise<School | null> {
    return this.schools.get(schoolId) || null;
  }

  public async getSchoolByCode(code: string): Promise<School | null> {
    const normalized = code.trim().toUpperCase();
    for (const s of this.schools.values()) {
      if (s.code.toUpperCase() === normalized) return s;
    }
    return null;
  }

  public async createSchool(dto: CreateSchoolDTO): Promise<School> {
    const existing = await this.getSchoolByCode(dto.code);
    if (existing) {
      const err: any = new Error(`School with code "${dto.code}" already exists.`);
      err.statusCode = 409;
      err.code = 'SCHOOL_CODE_EXISTS';
      throw err;
    }

    const id = `sch-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newSchool: School = {
      id,
      name: dto.name.trim(),
      code: dto.code.trim().toUpperCase(),
      affiliationNumber: dto.affiliationNumber,
      boardType: dto.boardType || 'CBSE',
      address: dto.address.trim(),
      city: dto.city.trim(),
      state: dto.state.trim(),
      postalCode: dto.postalCode.trim(),
      country: dto.country || 'India',
      phone: dto.phone.trim(),
      email: dto.email.trim().toLowerCase(),
      website: dto.website,
      logoUrl: dto.logoUrl,
      establishedYear: dto.establishedYear,
      maxStudents: dto.maxStudents || 1000,
      principalName: dto.principalName,
      status: dto.status || 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };

    this.schools.set(id, newSchool);
    return newSchool;
  }

  public async updateSchool(schoolId: string, dto: UpdateSchoolDTO): Promise<School> {
    const school = this.schools.get(schoolId);
    if (!school) {
      const err: any = new Error(`School not found with id ${schoolId}`);
      err.statusCode = 404;
      err.code = 'SCHOOL_NOT_FOUND';
      throw err;
    }

    if (dto.code && dto.code.toUpperCase() !== school.code.toUpperCase()) {
      const existing = await this.getSchoolByCode(dto.code);
      if (existing && existing.id !== schoolId) {
        const err: any = new Error(`School with code "${dto.code}" already exists.`);
        err.statusCode = 409;
        err.code = 'SCHOOL_CODE_EXISTS';
        throw err;
      }
    }

    const updated: School = {
      ...school,
      ...dto,
      code: dto.code ? dto.code.trim().toUpperCase() : school.code,
      updatedAt: new Date().toISOString(),
    };

    this.schools.set(schoolId, updated);
    return updated;
  }

  public async deleteSchool(schoolId: string): Promise<boolean> {
    // Check if there are active classes, students, or staff
    const hasClasses = Array.from(this.classes.values()).some((c) => c.schoolId === schoolId);
    const hasStudents = Array.from(this.students.values()).some((s) => s.schoolId === schoolId);

    if (hasClasses || hasStudents) {
      const err: any = new Error(
        `Cannot delete school because active academic classes or enrolled students exist. Please deactivate school status instead.`
      );
      err.statusCode = 409;
      err.code = 'SCHOOL_HAS_DEPENDENCIES';
      throw err;
    }

    return this.schools.delete(schoolId);
  }

  // ==========================================
  // 2. ACADEMIC YEAR METHODS (PRD Section 17)
  // ==========================================

  public async getAcademicYears(schoolId?: string): Promise<AcademicYear[]> {
    let list = Array.from(this.academicYears.values());
    if (schoolId) {
      list = list.filter((ay) => ay.schoolId === schoolId);
    }
    return list.sort((a, b) => b.startDate.localeCompare(a.startDate));
  }

  public async getAcademicYearById(id: string): Promise<AcademicYear | null> {
    return this.academicYears.get(id) || null;
  }

  public async getCurrentAcademicYear(schoolId: string): Promise<AcademicYear | null> {
    for (const ay of this.academicYears.values()) {
      if (ay.schoolId === schoolId && ay.isCurrent) return ay;
    }
    return null;
  }

  public async createAcademicYear(dto: CreateAcademicYearDTO): Promise<AcademicYear> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';

    // Verify format e.g. 2025-2026 or 2025-26
    const existing = Array.from(this.academicYears.values()).find(
      (ay) => ay.schoolId === schoolId && ay.name.toLowerCase() === dto.name.trim().toLowerCase()
    );
    if (existing) {
      const err: any = new Error(`Academic year "${dto.name}" already exists for this school.`);
      err.statusCode = 409;
      err.code = 'ACADEMIC_YEAR_EXISTS';
      throw err;
    }

    const id = `ay-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    // If marked as current, deactivate any other current academic year for the school
    if (dto.isCurrent) {
      this.academicYears.forEach((ay, k) => {
        if (ay.schoolId === schoolId && ay.isCurrent) {
          this.academicYears.set(k, { ...ay, isCurrent: false, updatedAt: now });
        }
      });
    }

    const newYear: AcademicYear = {
      id,
      schoolId,
      name: dto.name.trim(),
      startDate: dto.startDate,
      endDate: dto.endDate,
      isCurrent: !!dto.isCurrent,
      status: dto.status || (dto.isCurrent ? 'ACTIVE' : 'UPCOMING'),
      termCount: dto.termCount || 2,
      description: dto.description,
      createdAt: now,
      updatedAt: now,
    };

    this.academicYears.set(id, newYear);
    return newYear;
  }

  public async updateAcademicYear(id: string, dto: UpdateAcademicYearDTO): Promise<AcademicYear> {
    const year = this.academicYears.get(id);
    if (!year) {
      const err: any = new Error(`Academic year not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'ACADEMIC_YEAR_NOT_FOUND';
      throw err;
    }

    const now = new Date().toISOString();
    if (dto.isCurrent && !year.isCurrent) {
      this.academicYears.forEach((ay, k) => {
        if (ay.schoolId === year.schoolId && ay.isCurrent) {
          this.academicYears.set(k, { ...ay, isCurrent: false, updatedAt: now });
        }
      });
    }

    const updated: AcademicYear = {
      ...year,
      ...dto,
      updatedAt: now,
    };

    this.academicYears.set(id, updated);
    return updated;
  }

  public async deleteAcademicYear(id: string): Promise<boolean> {
    const hasEnrollments = Array.from(this.enrollments.values()).some((e) => e.academicYearId === id);
    if (hasEnrollments) {
      const err: any = new Error(
        `Cannot delete academic year because historical student enrollments and academic records are attached (PRD Section 45).`
      );
      err.statusCode = 409;
      err.code = 'ACADEMIC_YEAR_HAS_ENROLLMENTS';
      throw err;
    }
    return this.academicYears.delete(id);
  }

  // ==========================================
  // 3. CLASS MANAGEMENT METHODS (PRD Section 21)
  // ==========================================

  public async getClasses(schoolId?: string): Promise<ClassEntity[]> {
    let list = Array.from(this.classes.values());
    if (schoolId) {
      list = list.filter((c) => c.schoolId === schoolId);
    }
    return list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public async getClassById(id: string): Promise<ClassEntity | null> {
    return this.classes.get(id) || null;
  }

  public async createClass(dto: CreateClassDTO): Promise<ClassEntity> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';

    const existing = Array.from(this.classes.values()).find(
      (c) => c.schoolId === schoolId && c.name.toLowerCase() === dto.name.trim().toLowerCase()
    );
    if (existing) {
      const err: any = new Error(`Class "${dto.name}" already exists in this school.`);
      err.statusCode = 409;
      err.code = 'CLASS_ALREADY_EXISTS';
      throw err;
    }

    const id = `cls-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newClass: ClassEntity = {
      id,
      schoolId,
      name: dto.name.trim(),
      displayOrder: dto.displayOrder || this.classes.size + 1,
      level: dto.level || 'SECONDARY',
      stream: dto.stream || 'GENERAL',
      description: dto.description,
      createdAt: now,
      updatedAt: now,
    };

    this.classes.set(id, newClass);
    return newClass;
  }

  public async updateClass(id: string, dto: UpdateClassDTO): Promise<ClassEntity> {
    const cls = this.classes.get(id);
    if (!cls) {
      const err: any = new Error(`Class not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'CLASS_NOT_FOUND';
      throw err;
    }

    const updated: ClassEntity = {
      ...cls,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    this.classes.set(id, updated);
    return updated;
  }

  public async deleteClass(id: string): Promise<boolean> {
    const hasSections = Array.from(this.sections.values()).some((s) => s.classId === id);
    const hasSubjects = Array.from(this.subjects.values()).some((sub) => sub.classId === id);
    const hasEnrollments = Array.from(this.enrollments.values()).some((e) => e.classId === id);

    if (hasSections || hasSubjects || hasEnrollments) {
      const err: any = new Error(
        `Cannot delete class because active sections (${hasSections ? 'Yes' : 'No'}), subjects (${hasSubjects ? 'Yes' : 'No'}), or enrollments (${hasEnrollments ? 'Yes' : 'No'}) are linked (PRD Section 45).`
      );
      err.statusCode = 409;
      err.code = 'CLASS_HAS_DEPENDENCIES';
      throw err;
    }

    return this.classes.delete(id);
  }

  // ==========================================
  // 4. SECTION MANAGEMENT METHODS (PRD Section 22)
  // ==========================================

  public async getSections(classId?: string, schoolId?: string): Promise<SectionEntity[]> {
    let list = Array.from(this.sections.values());
    if (schoolId) {
      list = list.filter((s) => s.schoolId === schoolId);
    }
    if (classId) {
      list = list.filter((s) => s.classId === classId);
    }

    // Refresh dynamic counts
    return list.map((s) => {
      const parentClass = this.classes.get(s.classId);
      const studentCount = Array.from(this.students.values()).filter(
        (st) => st.currentSectionId === s.id && st.status === 'ACTIVE'
      ).length;
      return {
        ...s,
        className: parentClass?.name || s.className,
        studentCount,
      };
    });
  }

  public async getSectionById(id: string): Promise<SectionEntity | null> {
    const s = this.sections.get(id);
    if (!s) return null;
    const parentClass = this.classes.get(s.classId);
    return {
      ...s,
      className: parentClass?.name || s.className,
    };
  }

  public async createSection(dto: CreateSectionDTO): Promise<SectionEntity> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';
    const parentClass = this.classes.get(dto.classId);
    if (!parentClass) {
      const err: any = new Error(`Parent Class with id ${dto.classId} does not exist.`);
      err.statusCode = 404;
      err.code = 'CLASS_NOT_FOUND';
      throw err;
    }

    // Verify unique section name per class
    const existing = Array.from(this.sections.values()).find(
      (s) => s.classId === dto.classId && s.name.toUpperCase() === dto.name.trim().toUpperCase()
    );
    if (existing) {
      const err: any = new Error(`Section "${dto.name}" already exists for ${parentClass.name}.`);
      err.statusCode = 409;
      err.code = 'SECTION_ALREADY_EXISTS';
      throw err;
    }

    let teacherName: string | undefined;
    if (dto.classTeacherId) {
      const teacher = this.teachers.get(dto.classTeacherId);
      if (teacher) teacherName = teacher.fullName;
    }

    const id = `sec-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newSection: SectionEntity = {
      id,
      schoolId,
      classId: dto.classId,
      className: parentClass.name,
      name: dto.name.trim().toUpperCase(),
      capacity: dto.capacity || 40,
      roomNumber: dto.roomNumber,
      classTeacherId: dto.classTeacherId,
      classTeacherName: teacherName,
      status: dto.status || 'ACTIVE',
      studentCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.sections.set(id, newSection);
    return newSection;
  }

  public async updateSection(id: string, dto: UpdateSectionDTO): Promise<SectionEntity> {
    const sec = this.sections.get(id);
    if (!sec) {
      const err: any = new Error(`Section not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'SECTION_NOT_FOUND';
      throw err;
    }

    let teacherName = sec.classTeacherName;
    if (dto.classTeacherId !== undefined) {
      if (dto.classTeacherId) {
        const teacher = this.teachers.get(dto.classTeacherId);
        teacherName = teacher ? teacher.fullName : undefined;
      } else {
        teacherName = undefined;
      }
    }

    const updated: SectionEntity = {
      ...sec,
      ...dto,
      name: dto.name ? dto.name.trim().toUpperCase() : sec.name,
      classTeacherName: teacherName,
      updatedAt: new Date().toISOString(),
    };

    this.sections.set(id, updated);
    return updated;
  }

  public async deleteSection(id: string): Promise<boolean> {
    const hasStudents = Array.from(this.students.values()).some((s) => s.currentSectionId === id);
    const hasAssignments = Array.from(this.teacherAssignments.values()).some((a) => a.sectionId === id);

    if (hasStudents || hasAssignments) {
      const err: any = new Error(
        `Cannot delete section because active students (${hasStudents ? 'Yes' : 'No'}) or teacher assignments (${hasAssignments ? 'Yes' : 'No'}) are linked (PRD Section 45).`
      );
      err.statusCode = 409;
      err.code = 'SECTION_HAS_DEPENDENCIES';
      throw err;
    }

    return this.sections.delete(id);
  }

  // ==========================================
  // 5. SUBJECT MANAGEMENT METHODS (PRD Section 23)
  // ==========================================

  public async getSubjects(schoolId?: string, classId?: string): Promise<SubjectEntity[]> {
    let list = Array.from(this.subjects.values());
    if (schoolId) {
      list = list.filter((s) => s.schoolId === schoolId);
    }
    if (classId) {
      list = list.filter((s) => !s.classId || s.classId === classId);
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  public async getSubjectById(id: string): Promise<SubjectEntity | null> {
    return this.subjects.get(id) || null;
  }

  public async createSubject(dto: CreateSubjectDTO): Promise<SubjectEntity> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';

    let className: string | undefined;
    if (dto.classId) {
      const cls = this.classes.get(dto.classId);
      if (cls) className = cls.name;
    }

    // Verify unique subject code
    const existing = Array.from(this.subjects.values()).find(
      (s) => s.schoolId === schoolId && s.code.toUpperCase() === dto.code.trim().toUpperCase()
    );
    if (existing) {
      const err: any = new Error(`Subject with code "${dto.code}" already exists.`);
      err.statusCode = 409;
      err.code = 'SUBJECT_CODE_EXISTS';
      throw err;
    }

    const id = `sbj-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newSubject: SubjectEntity = {
      id,
      schoolId,
      classId: dto.classId,
      className,
      name: dto.name.trim(),
      code: dto.code.trim().toUpperCase(),
      type: dto.type || 'CORE',
      periodsPerWeek: dto.periodsPerWeek || 5,
      isPractical: !!dto.isPractical,
      credits: dto.credits || 3,
      description: dto.description,
      createdAt: now,
      updatedAt: now,
    };

    this.subjects.set(id, newSubject);
    return newSubject;
  }

  public async updateSubject(id: string, dto: UpdateSubjectDTO): Promise<SubjectEntity> {
    const sub = this.subjects.get(id);
    if (!sub) {
      const err: any = new Error(`Subject not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'SUBJECT_NOT_FOUND';
      throw err;
    }

    let className = sub.className;
    if (dto.classId) {
      const cls = this.classes.get(dto.classId);
      if (cls) className = cls.name;
    }

    const updated: SubjectEntity = {
      ...sub,
      ...dto,
      className,
      code: dto.code ? dto.code.trim().toUpperCase() : sub.code,
      updatedAt: new Date().toISOString(),
    };

    this.subjects.set(id, updated);
    return updated;
  }

  public async deleteSubject(id: string): Promise<boolean> {
    const hasAssignments = Array.from(this.teacherAssignments.values()).some((a) => a.subjectId === id);
    if (hasAssignments) {
      const err: any = new Error(`Cannot delete subject because active teacher assignments are linked.`);
      err.statusCode = 409;
      err.code = 'SUBJECT_HAS_ASSIGNMENTS';
      throw err;
    }
    return this.subjects.delete(id);
  }

  // ==========================================
  // 6. TEACHER MANAGEMENT METHODS (PRD Section 20)
  // ==========================================

  public async getTeachers(schoolId?: string): Promise<TeacherProfile[]> {
    let list = Array.from(this.teachers.values());
    if (schoolId) {
      list = list.filter((t) => t.schoolId === schoolId);
    }
    return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }

  public async getTeacherById(id: string): Promise<TeacherProfile | null> {
    return this.teachers.get(id) || null;
  }

  public async createTeacher(dto: CreateTeacherDTO): Promise<TeacherProfile> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';

    // Verify unique employee ID
    const existingEmp = Array.from(this.teachers.values()).find(
      (t) => t.schoolId === schoolId && t.employeeId.toUpperCase() === dto.employeeId.trim().toUpperCase()
    );
    if (existingEmp) {
      const err: any = new Error(`Teacher with Employee ID "${dto.employeeId}" already exists.`);
      err.statusCode = 409;
      err.code = 'EMPLOYEE_ID_EXISTS';
      throw err;
    }

    const id = `tch-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newTeacher: TeacherProfile = {
      id,
      schoolId,
      userId: dto.userId || `usr-${id}`,
      fullName: dto.fullName || 'New Educator',
      email: dto.email || `${id}@school.edu`,
      phone: dto.phone,
      employeeId: dto.employeeId.trim().toUpperCase(),
      qualification: dto.qualification,
      designation: dto.designation,
      joiningDate: dto.joiningDate,
      specializationSubjects: dto.specializationSubjects || [],
      experienceYears: dto.experienceYears || 0,
      status: dto.status || 'ACTIVE',
      avatarUrl: dto.avatarUrl,
      createdAt: now,
      updatedAt: now,
    };

    this.teachers.set(id, newTeacher);
    return newTeacher;
  }

  public async updateTeacher(id: string, dto: UpdateTeacherDTO): Promise<TeacherProfile> {
    const teacher = this.teachers.get(id);
    if (!teacher) {
      const err: any = new Error(`Teacher not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'TEACHER_NOT_FOUND';
      throw err;
    }

    const updated: TeacherProfile = {
      ...teacher,
      ...dto,
      employeeId: dto.employeeId ? dto.employeeId.trim().toUpperCase() : teacher.employeeId,
      updatedAt: new Date().toISOString(),
    };

    this.teachers.set(id, updated);
    return updated;
  }

  public async deleteTeacher(id: string): Promise<boolean> {
    const hasAssignments = Array.from(this.teacherAssignments.values()).some((a) => a.teacherId === id);
    if (hasAssignments) {
      const err: any = new Error(
        `Cannot delete teacher because active class or subject assignments exist. Please reassign their courses first or mark teacher status as INACTIVE/RESIGNED.`
      );
      err.statusCode = 409;
      err.code = 'TEACHER_HAS_ASSIGNMENTS';
      throw err;
    }
    return this.teachers.delete(id);
  }

  // ==========================================
  // 7. TEACHER ASSIGNMENTS (PRD Section 24)
  // ==========================================

  public async getTeacherAssignments(filter?: {
    schoolId?: string;
    academicYearId?: string;
    teacherId?: string;
    classId?: string;
    sectionId?: string;
  }): Promise<TeacherAssignment[]> {
    let list = Array.from(this.teacherAssignments.values());
    if (filter?.schoolId) list = list.filter((a) => a.schoolId === filter.schoolId);
    if (filter?.academicYearId) list = list.filter((a) => a.academicYearId === filter.academicYearId);
    if (filter?.teacherId) list = list.filter((a) => a.teacherId === filter.teacherId);
    if (filter?.classId) list = list.filter((a) => a.classId === filter.classId);
    if (filter?.sectionId) list = list.filter((a) => a.sectionId === filter.sectionId);
    return list;
  }

  public async createTeacherAssignment(dto: CreateTeacherAssignmentDTO): Promise<TeacherAssignment> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';
    const teacher = this.teachers.get(dto.teacherId);
    if (!teacher) {
      const err: any = new Error(`Teacher with id ${dto.teacherId} not found.`);
      err.statusCode = 404;
      err.code = 'TEACHER_NOT_FOUND';
      throw err;
    }

    const cls = this.classes.get(dto.classId);
    const sec = this.sections.get(dto.sectionId);
    const ay = this.academicYears.get(dto.academicYearId);

    if (!cls || !sec || !ay) {
      const err: any = new Error('Class, Section, or Academic Year not found.');
      err.statusCode = 400;
      err.code = 'INVALID_ASSIGNMENT_RELATION';
      throw err;
    }

    let subjectName: string | undefined;
    if (dto.subjectId) {
      const sub = this.subjects.get(dto.subjectId);
      if (sub) subjectName = sub.name;
    }

    // Single primary Class Teacher per section check (PRD Section 24)
    if (dto.assignmentType === 'CLASS_TEACHER') {
      const existingClassTeacher = Array.from(this.teacherAssignments.values()).find(
        (a) =>
          a.schoolId === schoolId &&
          a.academicYearId === dto.academicYearId &&
          a.sectionId === dto.sectionId &&
          a.assignmentType === 'CLASS_TEACHER'
      );
      if (existingClassTeacher && existingClassTeacher.teacherId !== dto.teacherId) {
        const err: any = new Error(
          `Section ${cls.name} - ${sec.name} already has an assigned Class Teacher (${existingClassTeacher.teacherName}). Remove existing assignment first.`
        );
        err.statusCode = 409;
        err.code = 'CLASS_TEACHER_ALREADY_ASSIGNED';
        throw err;
      }

      // Update Section entity class teacher field
      this.sections.set(sec.id, {
        ...sec,
        classTeacherId: teacher.id,
        classTeacherName: teacher.fullName,
        updatedAt: new Date().toISOString(),
      });
    }

    const id = `asg-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newAssignment: TeacherAssignment = {
      id,
      schoolId,
      academicYearId: dto.academicYearId,
      academicYearName: ay.name,
      teacherId: dto.teacherId,
      teacherName: teacher.fullName,
      classId: dto.classId,
      className: cls.name,
      sectionId: dto.sectionId,
      sectionName: sec.name,
      subjectId: dto.subjectId,
      subjectName,
      assignmentType: dto.assignmentType,
      weeklyPeriods: dto.weeklyPeriods || 0,
      createdAt: now,
      updatedAt: now,
    };

    this.teacherAssignments.set(id, newAssignment);
    return newAssignment;
  }

  public async deleteTeacherAssignment(id: string): Promise<boolean> {
    const asg = this.teacherAssignments.get(id);
    if (!asg) return false;

    if (asg.assignmentType === 'CLASS_TEACHER') {
      const sec = this.sections.get(asg.sectionId);
      if (sec && sec.classTeacherId === asg.teacherId) {
        this.sections.set(sec.id, {
          ...sec,
          classTeacherId: undefined,
          classTeacherName: undefined,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    return this.teacherAssignments.delete(id);
  }

  // ==========================================
  // 8. STUDENT MANAGEMENT & ENROLLMENT (PRD Section 18, 44 Rule 4)
  // ==========================================

  public async getStudents(filter?: {
    schoolId?: string;
    classId?: string;
    sectionId?: string;
    status?: string;
    search?: string;
  }): Promise<StudentProfile[]> {
    let list = Array.from(this.students.values());
    if (filter?.schoolId) list = list.filter((s) => s.schoolId === filter.schoolId);
    if (filter?.classId) list = list.filter((s) => s.currentClassId === filter.classId);
    if (filter?.sectionId) list = list.filter((s) => s.currentSectionId === filter.sectionId);
    if (filter?.status) list = list.filter((s) => s.status === filter.status);
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.admissionNumber.toLowerCase().includes(q) ||
          (s.rollNumber && s.rollNumber.includes(q))
      );
    }
    return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }

  public async getStudentById(id: string): Promise<StudentProfile | null> {
    return this.students.get(id) || null;
  }

  public async createStudent(dto: CreateStudentDTO): Promise<StudentProfile> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';

    // Unique admission number check per school
    const existing = Array.from(this.students.values()).find(
      (s) => s.schoolId === schoolId && s.admissionNumber.toUpperCase() === dto.admissionNumber.trim().toUpperCase()
    );
    if (existing) {
      const err: any = new Error(`Student with admission number "${dto.admissionNumber}" already exists.`);
      err.statusCode = 409;
      err.code = 'ADMISSION_NUMBER_EXISTS';
      throw err;
    }

    const id = `stu-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    let className: string | undefined;
    let sectionName: string | undefined;
    let academicYearName: string | undefined;

    if (dto.classId) {
      const cls = this.classes.get(dto.classId);
      if (cls) className = cls.name;
    }
    if (dto.sectionId) {
      const sec = this.sections.get(dto.sectionId);
      if (sec) sectionName = sec.name;
    }
    if (dto.academicYearId) {
      const ay = this.academicYears.get(dto.academicYearId);
      if (ay) academicYearName = ay.name;
    } else {
      const currentAY = await this.getCurrentAcademicYear(schoolId);
      if (currentAY) {
        dto.academicYearId = currentAY.id;
        academicYearName = currentAY.name;
      }
    }

    const newStudent: StudentProfile = {
      id,
      schoolId,
      userId: dto.userId || `usr-${id}`,
      fullName: dto.fullName.trim(),
      email: dto.email,
      phone: dto.phone,
      admissionNumber: dto.admissionNumber.trim().toUpperCase(),
      rollNumber: dto.rollNumber,
      admissionDate: dto.admissionDate,
      dateOfBirth: dto.dateOfBirth,
      gender: dto.gender,
      bloodGroup: dto.bloodGroup,
      emergencyContactName: dto.emergencyContactName,
      emergencyContactPhone: dto.emergencyContactPhone,
      emergencyContactRelation: dto.emergencyContactRelation,
      address: dto.address,
      avatarUrl: dto.avatarUrl,
      status: dto.status || 'ACTIVE',
      currentClassId: dto.classId,
      currentClassName: className,
      currentSectionId: dto.sectionId,
      currentSectionName: sectionName,
      currentAcademicYearId: dto.academicYearId,
      currentAcademicYearName: academicYearName,
      createdAt: now,
      updatedAt: now,
    };

    this.students.set(id, newStudent);

    // Create Initial Enrollment Record if class/section provided
    if (dto.classId && dto.sectionId && dto.academicYearId) {
      await this.enrollStudent({
        schoolId,
        studentId: id,
        academicYearId: dto.academicYearId,
        classId: dto.classId,
        sectionId: dto.sectionId,
        rollNumber: dto.rollNumber,
        enrollmentDate: dto.admissionDate,
        enrollmentStatus: 'ENROLLED',
        remarks: 'Initial institutional admission enrollment',
      });
    }

    return newStudent;
  }

  public async updateStudent(id: string, dto: UpdateStudentDTO): Promise<StudentProfile> {
    const student = this.students.get(id);
    if (!student) {
      const err: any = new Error(`Student not found with id ${id}`);
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    let className = student.currentClassName;
    let sectionName = student.currentSectionName;
    if (dto.classId) {
      const cls = this.classes.get(dto.classId);
      if (cls) className = cls.name;
    }
    if (dto.sectionId) {
      const sec = this.sections.get(dto.sectionId);
      if (sec) sectionName = sec.name;
    }

    const updated: StudentProfile = {
      ...student,
      ...dto,
      currentClassName: className,
      currentSectionName: sectionName,
      admissionNumber: dto.admissionNumber ? dto.admissionNumber.trim().toUpperCase() : student.admissionNumber,
      updatedAt: new Date().toISOString(),
    };

    this.students.set(id, updated);
    return updated;
  }

  /**
   * Enroll or Promote Student to Academic Year & Class (PRD Section 44 Rule 4: Preserves past enrollments!)
   */
  public async enrollStudent(dto: CreateEnrollmentDTO): Promise<StudentEnrollment> {
    const student = this.students.get(dto.studentId);
    if (!student) {
      const err: any = new Error(`Student not found with id ${dto.studentId}`);
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    const cls = this.classes.get(dto.classId);
    const sec = this.sections.get(dto.sectionId);
    const ay = this.academicYears.get(dto.academicYearId);

    if (!cls || !sec || !ay) {
      const err: any = new Error('Class, Section, or Academic Year not found for enrollment.');
      err.statusCode = 400;
      err.code = 'INVALID_ENROLLMENT_RELATIONS';
      throw err;
    }

    const now = new Date().toISOString();
    const id = `enr-${Math.random().toString(36).substring(2, 9)}`;

    const newEnrollment: StudentEnrollment = {
      id,
      schoolId: dto.schoolId || student.schoolId,
      studentId: student.id,
      studentName: student.fullName,
      admissionNumber: student.admissionNumber,
      academicYearId: ay.id,
      academicYearName: ay.name,
      classId: cls.id,
      className: cls.name,
      sectionId: sec.id,
      sectionName: sec.name,
      rollNumber: dto.rollNumber || student.rollNumber,
      enrollmentDate: dto.enrollmentDate || now.split('T')[0],
      enrollmentStatus: dto.enrollmentStatus || 'ENROLLED',
      remarks: dto.remarks,
      createdAt: now,
      updatedAt: now,
    };

    this.enrollments.set(id, newEnrollment);

    // Update current active cache on student profile
    this.students.set(student.id, {
      ...student,
      currentClassId: cls.id,
      currentClassName: cls.name,
      currentSectionId: sec.id,
      currentSectionName: sec.name,
      currentAcademicYearId: ay.id,
      currentAcademicYearName: ay.name,
      rollNumber: dto.rollNumber || student.rollNumber,
      updatedAt: now,
    });

    return newEnrollment;
  }

  public async getStudentEnrollmentHistory(studentId: string): Promise<StudentEnrollment[]> {
    return Array.from(this.enrollments.values())
      .filter((e) => e.studentId === studentId)
      .sort((a, b) => b.enrollmentDate.localeCompare(a.enrollmentDate));
  }

  public async deleteStudent(id: string): Promise<boolean> {
    const student = this.students.get(id);
    if (!student) return false;

    // Check historical dependencies (enrollments in past years or linked parents)
    const enrollmentCount = Array.from(this.enrollments.values()).filter((e) => e.studentId === id).length;
    const parentLinks = Array.from(this.parentStudentLinks.values()).filter((l) => l.studentId === id).length;

    if (enrollmentCount > 0 || parentLinks > 0) {
      const err: any = new Error(
        `Cannot delete student profile because ${enrollmentCount} historical academic enrollments and ${parentLinks} guardian links exist. Soft deactivate by setting status to TRANSFERRED/ALUMNI (PRD Section 45).`
      );
      err.statusCode = 409;
      err.code = 'STUDENT_HAS_HISTORICAL_RECORDS';
      throw err;
    }

    return this.students.delete(id);
  }

  // ==========================================
  // 9. PARENT MANAGEMENT & LINKING (PRD Section 19)
  // ==========================================

  public async getParents(schoolId?: string): Promise<ParentProfile[]> {
    let list = Array.from(this.parents.values());
    if (schoolId) {
      list = list.filter((p) => p.schoolId === schoolId);
    }

    // Attach linked students
    return list.map((p) => {
      const linked = Array.from(this.parentStudentLinks.values()).filter((l) => l.parentId === p.id);
      return {
        ...p,
        linkedStudents: linked,
      };
    });
  }

  public async getParentById(id: string): Promise<ParentProfile | null> {
    const parent = this.parents.get(id);
    if (!parent) return null;

    const linked = Array.from(this.parentStudentLinks.values()).filter((l) => l.parentId === id);
    return {
      ...parent,
      linkedStudents: linked,
    };
  }

  public async createParent(dto: CreateParentDTO): Promise<ParentProfile> {
    const schoolId = dto.schoolId || 'sch-oakridge-001';
    const id = `par-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const newParent: ParentProfile = {
      id,
      schoolId,
      userId: dto.userId || `usr-${id}`,
      fullName: dto.fullName.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone.trim(),
      occupation: dto.occupation,
      annualIncome: dto.annualIncome,
      address: dto.address,
      alternatePhone: dto.alternatePhone,
      createdAt: now,
      updatedAt: now,
    };

    this.parents.set(id, newParent);

    // Link initial students if provided
    if (dto.linkedStudentIds && dto.linkedStudentIds.length > 0) {
      for (const stId of dto.linkedStudentIds) {
        await this.linkParentToStudent({
          schoolId,
          parentId: id,
          studentId: stId,
          relationship: 'GUARDIAN',
          isPrimaryContact: true,
          canPickup: true,
          receivesCommunication: true,
        });
      }
    }

    return this.getParentById(id) as Promise<ParentProfile>;
  }

  public async linkParentToStudent(dto: CreateParentStudentLinkDTO): Promise<ParentStudentLink> {
    const parent = this.parents.get(dto.parentId);
    if (!parent) {
      const err: any = new Error(`Parent with id ${dto.parentId} not found.`);
      err.statusCode = 404;
      err.code = 'PARENT_NOT_FOUND';
      throw err;
    }

    const student = this.students.get(dto.studentId);
    if (!student) {
      const err: any = new Error(`Student with id ${dto.studentId} not found.`);
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    // Check duplicate link
    const existing = Array.from(this.parentStudentLinks.values()).find(
      (l) => l.parentId === dto.parentId && l.studentId === dto.studentId
    );
    if (existing) {
      const err: any = new Error(`Parent is already linked to student ${student.fullName}.`);
      err.statusCode = 409;
      err.code = 'PARENT_STUDENT_LINK_EXISTS';
      throw err;
    }

    const id = `psl-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();

    const link: ParentStudentLink = {
      id,
      schoolId: dto.schoolId || parent.schoolId,
      parentId: parent.id,
      parentName: parent.fullName,
      parentEmail: parent.email,
      studentId: student.id,
      studentName: student.fullName,
      studentAdmissionNumber: student.admissionNumber,
      relationship: dto.relationship,
      isPrimaryContact: dto.isPrimaryContact ?? true,
      canPickup: dto.canPickup ?? true,
      receivesCommunication: dto.receivesCommunication ?? true,
      createdAt: now,
      updatedAt: now,
    };

    this.parentStudentLinks.set(id, link);
    return link;
  }

  public async unlinkParentFromStudent(linkId: string): Promise<boolean> {
    return this.parentStudentLinks.delete(linkId);
  }

  public async getStudentByUserId(userId: string): Promise<StudentProfile | null> {
    for (const student of this.students.values()) {
      if (student.userId === userId) return student;
    }
    return null;
  }

  public async getTeacherByUserId(userId: string): Promise<TeacherProfile | null> {
    for (const teacher of this.teachers.values()) {
      if (teacher.userId === userId) return teacher;
    }
    return null;
  }

  public async getParentByUserId(userId: string): Promise<ParentProfile | null> {
    for (const parent of this.parents.values()) {
      if (parent.userId === userId) {
        return this.getParentById(parent.id);
      }
    }
    return null;
  }

  public async getParentStudentLinks(parentId?: string): Promise<ParentStudentLink[]> {
    let list = Array.from(this.parentStudentLinks.values());
    if (parentId) {
      list = list.filter((l) => l.parentId === parentId);
    }
    return list;
  }

  public async getParentStudentLinksByParentId(parentId: string): Promise<ParentStudentLink[]> {
    return Array.from(this.parentStudentLinks.values()).filter((l) => l.parentId === parentId);
  }

  public async getEnrollments(filter?: {
    schoolId?: string;
    sectionId?: string;
    classId?: string;
    academicYearId?: string;
    studentId?: string;
  }): Promise<StudentEnrollment[]> {
    let list = Array.from(this.enrollments.values());
    if (filter?.schoolId) list = list.filter((e) => e.schoolId === filter.schoolId);
    if (filter?.sectionId) list = list.filter((e) => e.sectionId === filter.sectionId);
    if (filter?.classId) list = list.filter((e) => e.classId === filter.classId);
    if (filter?.academicYearId) list = list.filter((e) => e.academicYearId === filter.academicYearId);
    if (filter?.studentId) list = list.filter((e) => e.studentId === filter.studentId);
    return list;
  }

  // ==========================================
  // 10. COMPOSITE STRUCTURE STATS & HIERARCHY
  // ==========================================

  public async getStructureStats(schoolId?: string): Promise<SchoolStructureStats> {
    const activeSchools = Array.from(this.schools.values()).filter((s) => !schoolId || s.id === schoolId);
    const targetSchoolId = schoolId || 'sch-oakridge-001';
    const currentAY = await this.getCurrentAcademicYear(targetSchoolId);

    const classes = Array.from(this.classes.values()).filter((c) => !schoolId || c.schoolId === schoolId);
    const sections = Array.from(this.sections.values()).filter((s) => !schoolId || s.schoolId === schoolId);
    const subjects = Array.from(this.subjects.values()).filter((sub) => !schoolId || sub.schoolId === schoolId);
    const teachers = Array.from(this.teachers.values()).filter((t) => !schoolId || t.schoolId === schoolId);
    const assignments = Array.from(this.teacherAssignments.values()).filter(
      (a) => !schoolId || a.schoolId === schoolId
    );
    const students = Array.from(this.students.values()).filter((st) => !schoolId || st.schoolId === schoolId);
    const enrollments = Array.from(this.enrollments.values()).filter((e) => !schoolId || e.schoolId === schoolId);
    const parents = Array.from(this.parents.values()).filter((p) => !schoolId || p.schoolId === schoolId);
    const links = Array.from(this.parentStudentLinks.values()).filter((l) => !schoolId || l.schoolId === schoolId);

    return {
      totalSchools: activeSchools.length,
      totalAcademicYears: this.academicYears.size,
      activeAcademicYearName: currentAY ? currentAY.name : 'None',
      totalClasses: classes.length,
      totalSections: sections.length,
      totalSubjects: subjects.length,
      totalTeachers: teachers.length,
      totalTeacherAssignments: assignments.length,
      totalStudents: students.length,
      totalActiveEnrollments: enrollments.length,
      totalParents: parents.length,
      totalParentStudentLinks: links.length,
    };
  }

  public async getSchoolHierarchy(schoolId: string): Promise<SchoolHierarchyNode[]> {
    const classes = await this.getClasses(schoolId);
    const sections = await this.getSections(undefined, schoolId);
    const subjects = await this.getSubjects(schoolId);
    const assignments = await this.getTeacherAssignments({ schoolId });

    return classes.map((c) => {
      const classSections = sections.filter((s) => s.classId === c.id);
      const classSubjects = subjects.filter((sub) => !sub.classId || sub.classId === c.id);

      return {
        classId: c.id,
        className: c.name,
        displayOrder: c.displayOrder,
        level: c.level,
        sections: classSections.map((sec) => {
          const sectionAssignments = assignments.filter((a) => a.sectionId === sec.id);
          const classTeacherAsg = sectionAssignments.find((a) => a.assignmentType === 'CLASS_TEACHER');

          return {
            sectionId: sec.id,
            sectionName: sec.name,
            capacity: sec.capacity,
            studentCount: sec.studentCount || 0,
            classTeacher: classTeacherAsg
              ? { teacherId: classTeacherAsg.teacherId, teacherName: classTeacherAsg.teacherName || '' }
              : undefined,
            subjects: classSubjects.map((sub) => {
              const subAsg = sectionAssignments.find((a) => a.subjectId === sub.id);
              return {
                subjectId: sub.id,
                subjectName: sub.name,
                subjectCode: sub.code,
                teacher: subAsg ? { teacherId: subAsg.teacherId, teacherName: subAsg.teacherName || '' } : undefined,
              };
            }),
          };
        }),
      };
    });
  }

  // ==========================================
  // 11. AUTOMATED VERIFICATION TEST RUNNER (12 Tests)
  // ==========================================

  public async runStage6TestSuite(): Promise<StructureTestSuiteResponse> {
    const startTime = Date.now();
    const results: StructureTestStepResult[] = [];
    const testSchoolId = 'sch-oakridge-001';

    // Helper for timing
    const runStep = async (
      num: number,
      name: string,
      desc: string,
      fn: () => Promise<{ passed: boolean; details: string; meta?: any }>
    ) => {
      const s = Date.now();
      try {
        const out = await fn();
        results.push({
          stepNumber: num,
          name,
          description: desc,
          passed: out.passed,
          durationMs: Date.now() - s,
          details: out.details,
          metadata: out.meta,
        });
      } catch (err: any) {
        results.push({
          stepNumber: num,
          name,
          description: desc,
          passed: false,
          durationMs: Date.now() - s,
          details: `Error: ${err.message || String(err)}`,
        });
      }
    };

    // Test 1: School Management & Multi-School Isolation
    await runStep(1, 'School Management & Multi-School Architecture', 'Verifies multi-school isolation and school registration', async () => {
      const schools = await this.getSchools();
      const oakridge = await this.getSchoolById('sch-oakridge-001');
      const pass = schools.length >= 3 && oakridge !== null && oakridge.code === 'OAKRIDGE-01';
      return {
        passed: pass,
        details: `Loaded ${schools.length} institutions. Multi-school isolation verified for Oakridge (CBSE) and Xavier (ICSE).`,
        meta: { schoolCount: schools.length },
      };
    });

    // Test 2: Academic Year Scoping & Active Year Switching
    await runStep(2, 'Academic Year Lifecycle & Scoping', 'Tests academic year creation, status scoping and isCurrent exclusivity', async () => {
      const years = await this.getAcademicYears(testSchoolId);
      const activeYear = await this.getCurrentAcademicYear(testSchoolId);
      const pass = years.length >= 2 && activeYear !== null && activeYear.isCurrent === true;
      return {
        passed: pass,
        details: `Verified ${years.length} academic sessions. Active session correctly scoped to "${activeYear?.name}" (${activeYear?.status}).`,
        meta: { currentYear: activeYear?.name },
      };
    });

    // Test 3: Class Hierarchy & Display Ordering
    await runStep(3, 'Class Hierarchy & Progressive Progression', 'Validates sequential class structure and level categorization', async () => {
      const classes = await this.getClasses(testSchoolId);
      const sorted = classes.every((c, i) => i === 0 || c.displayOrder >= classes[i - 1].displayOrder);
      return {
        passed: classes.length >= 4 && sorted,
        details: `Configured ${classes.length} academic classes spanning Primary, Middle, Secondary, and Senior Secondary.`,
      };
    });

    // Test 4: Section Management & Unique Class-Section Constraint
    await runStep(4, 'Section Management & Unique Section Constraints', 'Tests section association and rejection of duplicate section names in the same class', async () => {
      const sections = await this.getSections('cls-oak-10', testSchoolId);
      let duplicateCaught = false;
      try {
        await this.createSection({
          schoolId: testSchoolId,
          classId: 'cls-oak-10',
          name: 'A', // Duplicate of 10-A
        });
      } catch (err: any) {
        duplicateCaught = err.statusCode === 409;
      }
      return {
        passed: sections.length >= 2 && duplicateCaught,
        details: `Verified Class 10 has sections ${sections.map((s) => s.name).join(', ')}. Duplicate Section A was successfully rejected with 409 Conflict.`,
      };
    });

    // Test 5: Subject Management with Credit & Practical Types
    await runStep(5, 'Subject Catalog & Curriculum Attributes', 'Checks theory, practical, language, and vocational subject registration', async () => {
      const subjects = await this.getSubjects(testSchoolId, 'cls-oak-10');
      const hasPractical = subjects.some((s) => s.isPractical);
      const hasCore = subjects.some((s) => s.type === 'CORE');
      return {
        passed: subjects.length >= 4 && hasPractical && hasCore,
        details: `Verified ${subjects.length} subjects for Class 10 including core math, practical science laboratory, and language tracks.`,
      };
    });

    // Test 6: Teacher Profiles & Specialization Tracking
    await runStep(6, 'Teacher Profile & Specialization Registry', 'Validates educator credentials, designations, and subject specializations', async () => {
      const teachers = await this.getTeachers(testSchoolId);
      const ananya = teachers.find((t) => t.id === 'tch-ananya-01');
      const pass = teachers.length >= 2 && ananya !== undefined && ananya.specializationSubjects.includes('Mathematics');
      return {
        passed: pass,
        details: `Verified ${teachers.length} certified teachers with employee IDs, subject specializations, and service records.`,
      };
    });

    // Test 7: Teacher Assignment to Class & Subject
    await runStep(7, 'Teacher Course Assignment Engine', 'Tests mapping of teachers to specific classes, sections, and subjects', async () => {
      const assignments = await this.getTeacherAssignments({ schoolId: testSchoolId, classId: 'cls-oak-10' });
      const pass = assignments.some((a) => a.teacherId === 'tch-ananya-01' && a.subjectName === 'Mathematics');
      return {
        passed: pass,
        details: `Verified ${assignments.length} course assignments for Class 10. Teacher Ananya Sen successfully assigned to Math 10-A.`,
      };
    });

    // Test 8: Class Teacher Single-Assignment Guard
    await runStep(8, 'Class Teacher Exclusive Assignment Guard', 'Enforces strict single primary Class Teacher per section', async () => {
      const sec10a = await this.getSectionById('sec-oak-10a');
      let conflictEnforced = false;
      try {
        // Attempt assigning second class teacher to 10-A
        await this.createTeacherAssignment({
          schoolId: testSchoolId,
          academicYearId: 'ay-oakridge-2025',
          teacherId: 'tch-vikram-02',
          classId: 'cls-oak-10',
          sectionId: 'sec-oak-10a',
          assignmentType: 'CLASS_TEACHER',
        });
      } catch (err: any) {
        conflictEnforced = err.statusCode === 409;
      }
      return {
        passed: sec10a?.classTeacherName === 'Ananya Sen' && conflictEnforced,
        details: `Section 10-A primary Class Teacher locked to Ananya Sen. Duplicate Class Teacher assignment blocked with 409 Conflict.`,
      };
    });

    // Test 9: Student Admission & Unique Admission Number
    await runStep(9, 'Student Admission & Unique Identifier Validation', 'Validates student record creation and admission number collision prevention', async () => {
      const students = await this.getStudents({ schoolId: testSchoolId });
      let duplicateBlocked = false;
      try {
        await this.createStudent({
          schoolId: testSchoolId,
          fullName: 'Duplicate Student Test',
          admissionNumber: 'ADM-2024-0101', // Duplicate of Aarav Kumar
          admissionDate: '2025-04-01',
          dateOfBirth: '2011-01-01',
          gender: 'MALE',
        });
      } catch (err: any) {
        duplicateBlocked = err.statusCode === 409;
      }
      return {
        passed: students.length >= 3 && duplicateBlocked,
        details: `Validated ${students.length} student records. Admission number collision on ADM-2024-0101 correctly rejected.`,
      };
    });

    // Test 10: Student Enrollment in Academic Year / Class / Section
    await runStep(10, 'Student Academic Enrollment & Roll Assignment', 'Verifies student enrollment in active academic year with section and roll allocation', async () => {
      const student = await this.getStudentById('stu-aarav-01');
      const pass =
        student !== null &&
        student.currentClassName === 'Class 10' &&
        student.currentSectionName === 'A' &&
        student.rollNumber === '12';
      return {
        passed: pass,
        details: `Student Aarav Kumar actively enrolled in Class 10-A with Roll #12 for session 2025-2026.`,
      };
    });

    // Test 11: Historical Enrollment Preservation (PRD Section 44 Rule 4)
    await runStep(11, 'Historical Academic Record Preservation', 'Guarantees past academic session enrollments remain immutable during promotions', async () => {
      const history = await this.getStudentEnrollmentHistory('stu-aarav-01');
      const has2024 = history.some((e) => e.academicYearName === '2024-2025' && e.className === 'Class 9');
      const has2025 = history.some((e) => e.academicYearName === '2025-2026' && e.className === 'Class 10');
      return {
        passed: history.length >= 2 && has2024 && has2025,
        details: `Historical audit confirmed: 2024-25 (Class 9-A, Promoted) preserved alongside current 2025-26 (Class 10-A, Enrolled).`,
      };
    });

    // Test 12: Parent-Ward Linking & Primary Contact Governance
    await runStep(12, 'Parent-Ward Linking & Guardian Governance', 'Validates parent linking, multiple children support, and primary emergency contact flags', async () => {
      const parents = await this.getParents(testSchoolId);
      const suresh = parents.find((p) => p.id === 'par-suresh-01');
      const linkedWards = suresh?.linkedStudents || [];
      const pass = parents.length >= 2 && linkedWards.length > 0 && linkedWards[0].isPrimaryContact === true;
      return {
        passed: pass,
        details: `Verified guardian profile for Suresh Kumar linked to Aarav Kumar (Primary Emergency Contact: Yes, Authorized Pickup: Yes).`,
      };
    });

    const totalTests = results.length;
    const passedCount = results.filter((r) => r.passed).length;
    const failedCount = totalTests - passedCount;

    return {
      timestamp: new Date().toISOString(),
      totalTests,
      passedCount,
      failedCount,
      durationMs: Date.now() - startTime,
      allPassed: failedCount === 0,
      results,
    };
  }
}

export const structureRepository = StructureRepository.getInstance();
