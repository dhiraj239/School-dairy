/**
 * @file Examinations Data Access Repository
 * @module @school-diary/backend/modules/examinations/repository
 * @description Multi-tenant transactional repository for Examination and Schedule management (PRD Sections 34, 39, 40, 45, 51, 66, 68, 85, 88).
 */

import {
  Examination,
  SubjectScheduleItem,
  CreateExaminationDTO,
  UpdateExaminationDTO,
  CreateSubjectScheduleDTO,
  ExaminationFilterQuery,
  ExaminationStats,
  PaginatedExaminationsResponse,
  HallTicketItem,
  ExamStatus,
} from './types.js';
import { StructureRepository } from '../structure/repository.js';
import { ExaminationValidator } from './validator.js';

export class ExaminationRepository {
  private static instance: ExaminationRepository;

  private examinations: Map<string, Examination> = new Map();

  private constructor() {
    this.seedExaminationsData();
  }

  public static getInstance(): ExaminationRepository {
    if (!ExaminationRepository.instance) {
      ExaminationRepository.instance = new ExaminationRepository();
    }
    return ExaminationRepository.instance;
  }

  /**
   * Seed comprehensive realistic examination datasets across grades and statuses
   */
  private seedExaminationsData(): void {
    const initialExams: Examination[] = [
      {
        id: 'exam-oak-10-midterm-2026',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2027',
        name: 'Class 10 Mid-Term Examination 2026',
        examType: 'TERM_EXAM',
        description: 'Comprehensive mid-term evaluation covering Term 1 syllabus for CBSE Class 10 candidates.',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionIds: ['sec-oak-10a', 'sec-oak-10b'],
        sectionNames: ['10-A', '10-B'],
        startDate: '2026-09-10',
        endDate: '2026-09-22',
        status: 'SCHEDULED',
        isPublished: true,
        publishedAt: '2026-08-15T09:00:00Z',
        instructions:
          '1. Students must arrive at the examination hall 20 minutes prior to paper commencement.\n2. Standard school uniform and ID badges are mandatory.\n3. Electronic devices and smart watches are strictly prohibited.\n4. Reading time of 15 minutes is allotted before writing.',
        generalRules: [
          'Mandatory School Uniform and ID Card',
          'Only transparent pencil pouches and clipboards allowed',
          'No exchange of stationery items inside the examination hall',
          'Minimum 75% overall attendance prerequisite',
        ],
        passingPercentage: 33,
        totalSubjects: 5,
        totalMaxMarks: 370,
        createdBy: 'usr-admin-01',
        createdByName: 'Institutional Admin',
        createdAt: '2026-08-15T08:30:00Z',
        updatedAt: '2026-08-15T08:30:00Z',
        schedule: [
          {
            id: 'sch-10-math',
            examinationId: 'exam-oak-10-midterm-2026',
            subjectId: 'sbj-oak-10-math',
            subjectName: 'Mathematics',
            subjectCode: 'MATH-10',
            examDate: '2026-09-10',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Examination Hall A (Rooms 201-204)',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Chapters 1-6: Real Numbers, Polynomials, Linear Equations, Quadratic Equations, Arithmetic Progressions, Triangles.',
            allowedMaterials: ['Geometry Box', 'Transparent 30cm Ruler', 'Pencils (HB/2B)', 'Blue/Black Ballpoint Pens'],
            notes: 'Graph paper will be provided in the examination hall.',
            isCancelled: false,
            createdAt: '2026-08-15T08:30:00Z',
            updatedAt: '2026-08-15T08:30:00Z',
          },
          {
            id: 'sch-10-sci',
            examinationId: 'exam-oak-10-midterm-2026',
            subjectId: 'sbj-oak-10-sci',
            subjectName: 'Science & Lab',
            subjectCode: 'SCI-10',
            examDate: '2026-09-14',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Examination Hall A (Rooms 201-204)',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Physics: Light, Human Eye; Chemistry: Chemical Reactions, Acids & Bases; Biology: Life Processes, Control & Coordination.',
            allowedMaterials: ['Blue/Black Ballpoint Pens', 'Pencil and Eraser for Circuit Diagrams'],
            notes: 'Practical marks (20) already evaluated in STEM Lab.',
            isCancelled: false,
            createdAt: '2026-08-15T08:30:00Z',
            updatedAt: '2026-08-15T08:30:00Z',
          },
          {
            id: 'sch-10-eng',
            examinationId: 'exam-oak-10-midterm-2026',
            subjectId: 'sbj-oak-10-eng',
            subjectName: 'English Language & Literature',
            subjectCode: 'ENG-10',
            examDate: '2026-09-17',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Examination Hall A',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Section A (Reading Comprehension: 20 marks), Section B (Writing & Grammar: 20 marks), Section C (Literature: 40 marks).',
            allowedMaterials: ['Blue/Black Ballpoint Pens'],
            notes: 'Extra focus on analytical paragraph structuring.',
            isCancelled: false,
            createdAt: '2026-08-15T08:30:00Z',
            updatedAt: '2026-08-15T08:30:00Z',
          },
          {
            id: 'sch-10-soc',
            examinationId: 'exam-oak-10-midterm-2026',
            subjectId: 'sbj-oak-10-soc',
            subjectName: 'Social Science',
            subjectCode: 'SOC-10',
            examDate: '2026-09-19',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Examination Hall A',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'History: Nationalism in Europe & India; Geography: Resources, Agriculture; Civics: Federalism, Power Sharing; Economics: Development.',
            allowedMaterials: ['Map Pointer Pencils', 'Blue/Black Ballpoint Pens'],
            notes: 'Outline map of India will be attached inside question booklet.',
            isCancelled: false,
            createdAt: '2026-08-15T08:30:00Z',
            updatedAt: '2026-08-15T08:30:00Z',
          },
          {
            id: 'sch-10-comp',
            examinationId: 'exam-oak-10-midterm-2026',
            subjectId: 'sbj-oak-10-comp',
            subjectName: 'Information Technology',
            subjectCode: 'IT-10',
            examDate: '2026-09-22',
            startTime: '09:30',
            endTime: '11:30',
            durationMinutes: 120,
            roomNumber: 'Computer Lab 1 & 2',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 50,
            passingMarks: 17,
            syllabusDescription: 'Part A: Communication Skills & ICT; Part B: Electronic Spreadsheet (Advanced) and Database Management System (DBMS).',
            allowedMaterials: ['Blue/Black Pens'],
            notes: 'Hands-on practical evaluation follows on 23rd Sept.',
            isCancelled: false,
            createdAt: '2026-08-15T08:30:00Z',
            updatedAt: '2026-08-15T08:30:00Z',
          },
        ],
      },
      {
        id: 'exam-oak-10-ut1-2026',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2027',
        name: 'Class 10 Unit Test 1 - July 2026',
        examType: 'UNIT_TEST',
        description: 'First cycle periodic evaluation for Class 10 formative benchmarking.',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionIds: ['sec-oak-10a', 'sec-oak-10b'],
        sectionNames: ['10-A', '10-B'],
        startDate: '2026-07-20',
        endDate: '2026-07-24',
        status: 'RESULTS_PUBLISHED',
        isPublished: true,
        publishedAt: '2026-07-05T09:00:00Z',
        instructions: 'Duration of each paper is 60 minutes. Maximum marks per paper is 25.',
        generalRules: ['Mandatory ID card', 'Pencil and pen kit only'],
        passingPercentage: 35,
        totalSubjects: 4,
        totalMaxMarks: 100,
        createdBy: 'usr-admin-01',
        createdByName: 'Institutional Admin',
        createdAt: '2026-07-05T08:00:00Z',
        updatedAt: '2026-08-01T10:00:00Z',
        schedule: [
          {
            id: 'sch-ut1-10-math',
            examinationId: 'exam-oak-10-ut1-2026',
            subjectId: 'sbj-oak-10-math',
            subjectName: 'Mathematics',
            subjectCode: 'MATH-10',
            examDate: '2026-07-20',
            startTime: '08:30',
            endTime: '09:30',
            durationMinutes: 60,
            roomNumber: 'Classroom 201',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 25,
            passingMarks: 9,
            syllabusDescription: 'Real Numbers & Polynomials',
            allowedMaterials: ['Basic Geometry Instruments'],
            isCancelled: false,
            createdAt: '2026-07-05T08:00:00Z',
            updatedAt: '2026-07-05T08:00:00Z',
          },
          {
            id: 'sch-ut1-10-sci',
            examinationId: 'exam-oak-10-ut1-2026',
            subjectId: 'sbj-oak-10-sci',
            subjectName: 'Science & Lab',
            subjectCode: 'SCI-10',
            examDate: '2026-07-21',
            startTime: '08:30',
            endTime: '09:30',
            durationMinutes: 60,
            roomNumber: 'Classroom 201',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 25,
            passingMarks: 9,
            syllabusDescription: 'Chemical Reactions and Equations & Life Processes',
            allowedMaterials: ['Pens'],
            isCancelled: false,
            createdAt: '2026-07-05T08:00:00Z',
            updatedAt: '2026-07-05T08:00:00Z',
          },
          {
            id: 'sch-ut1-10-eng',
            examinationId: 'exam-oak-10-ut1-2026',
            subjectId: 'sbj-oak-10-eng',
            subjectName: 'English Language & Literature',
            subjectCode: 'ENG-10',
            examDate: '2026-07-22',
            startTime: '08:30',
            endTime: '09:30',
            durationMinutes: 60,
            roomNumber: 'Classroom 201',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 25,
            passingMarks: 9,
            syllabusDescription: 'Reading Comprehension & Letter to the Editor',
            allowedMaterials: ['Pens'],
            isCancelled: false,
            createdAt: '2026-07-05T08:00:00Z',
            updatedAt: '2026-07-05T08:00:00Z',
          },
          {
            id: 'sch-ut1-10-soc',
            examinationId: 'exam-oak-10-ut1-2026',
            subjectId: 'sbj-oak-10-soc',
            subjectName: 'Social Science',
            subjectCode: 'SOC-10',
            examDate: '2026-07-24',
            startTime: '08:30',
            endTime: '09:30',
            durationMinutes: 60,
            roomNumber: 'Classroom 201',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 25,
            passingMarks: 9,
            syllabusDescription: 'Rise of Nationalism in Europe & Resources',
            allowedMaterials: ['Pens'],
            isCancelled: false,
            createdAt: '2026-07-05T08:00:00Z',
            updatedAt: '2026-07-05T08:00:00Z',
          },
        ],
      },
      {
        id: 'exam-oak-09-midterm-2026',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2027',
        name: 'Class 9 Half-Yearly Assessment 2026',
        examType: 'HALF_YEARLY',
        description: 'Mid-session summative evaluation for Secondary Grade 9.',
        classId: 'cls-oak-09',
        className: 'Class 9',
        sectionIds: ['sec-oak-09a'],
        sectionNames: ['9-A'],
        startDate: '2026-09-12',
        endDate: '2026-09-24',
        status: 'SCHEDULED',
        isPublished: true,
        publishedAt: '2026-08-18T10:00:00Z',
        instructions: 'Formal exam rules apply. Report 15 minutes before 09:30 AM.',
        generalRules: ['Uniform mandatory', 'Stationery kit'],
        passingPercentage: 33,
        totalSubjects: 2,
        totalMaxMarks: 160,
        createdBy: 'usr-admin-01',
        createdByName: 'Institutional Admin',
        createdAt: '2026-08-18T09:00:00Z',
        updatedAt: '2026-08-18T09:00:00Z',
        schedule: [
          {
            id: 'sch-09-math',
            examinationId: 'exam-oak-09-midterm-2026',
            subjectId: 'sbj-oak-09-math',
            subjectName: 'Mathematics 9',
            subjectCode: 'MATH-09',
            examDate: '2026-09-12',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Room 105',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Number Systems, Polynomials, Coordinate Geometry, Linear Equations in Two Variables.',
            allowedMaterials: ['Geometry Instruments'],
            isCancelled: false,
            createdAt: '2026-08-18T09:00:00Z',
            updatedAt: '2026-08-18T09:00:00Z',
          },
          {
            id: 'sch-09-sci',
            examinationId: 'exam-oak-09-midterm-2026',
            subjectId: 'sbj-oak-09-sci',
            subjectName: 'Science 9',
            subjectCode: 'SCI-09',
            examDate: '2026-09-16',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Room 105',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Matter in Our Surroundings, Is Matter Around Us Pure, Fundamental Unit of Life, Motion.',
            allowedMaterials: ['Pens, Ruler'],
            isCancelled: false,
            createdAt: '2026-08-18T09:00:00Z',
            updatedAt: '2026-08-18T09:00:00Z',
          },
        ],
      },
      {
        id: 'exam-oak-10-preboard-2027',
        schoolId: 'sch-oakridge-001',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2027',
        name: 'Class 10 Pre-Board Mock Examination 2027',
        examType: 'MOCK_EXAM',
        description: 'Comprehensive full-syllabus board simulator examination.',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionIds: ['sec-oak-10a', 'sec-oak-10b'],
        sectionNames: ['10-A', '10-B'],
        startDate: '2027-01-15',
        endDate: '2027-01-28',
        status: 'SCHEDULED',
        isPublished: false, // Draft
        instructions: 'Pre-board simulation matching strict CBSE board guidelines.',
        generalRules: ['Board style answer booklets', 'Strict invigilation protocols'],
        passingPercentage: 33,
        totalSubjects: 2,
        totalMaxMarks: 160,
        createdBy: 'usr-admin-01',
        createdByName: 'Institutional Admin',
        createdAt: '2026-08-19T10:00:00Z',
        updatedAt: '2026-08-19T10:00:00Z',
        schedule: [
          {
            id: 'sch-pre-10-math',
            examinationId: 'exam-oak-10-preboard-2027',
            subjectId: 'sbj-oak-10-math',
            subjectName: 'Mathematics',
            subjectCode: 'MATH-10',
            examDate: '2027-01-15',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Main Hall',
            invigilatorTeacherId: 'tch-vikram-02',
            invigilatorTeacherName: 'Vikram Mehta',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Complete 100% CBSE Standard 10 Mathematics Syllabus',
            allowedMaterials: ['Full Geometry Set'],
            isCancelled: false,
            createdAt: '2026-08-19T10:00:00Z',
            updatedAt: '2026-08-19T10:00:00Z',
          },
          {
            id: 'sch-pre-10-sci',
            examinationId: 'exam-oak-10-preboard-2027',
            subjectId: 'sbj-oak-10-sci',
            subjectName: 'Science & Lab',
            subjectCode: 'SCI-10',
            examDate: '2027-01-18',
            startTime: '09:30',
            endTime: '12:30',
            durationMinutes: 180,
            roomNumber: 'Main Hall',
            invigilatorTeacherId: 'tch-ananya-01',
            invigilatorTeacherName: 'Ananya Sen',
            maxMarks: 80,
            passingMarks: 27,
            syllabusDescription: 'Complete 100% CBSE Standard 10 Science Syllabus',
            allowedMaterials: ['Pens'],
            isCancelled: false,
            createdAt: '2026-08-19T10:00:00Z',
            updatedAt: '2026-08-19T10:00:00Z',
          },
        ],
      },
    ];

    initialExams.forEach((ex) => this.examinations.set(ex.id, ex));
  }

  /**
   * Find examinations with authorization and multi-field filters (PRD Section 34, 39, 40, 88)
   */
  public async findAll(
    filters: ExaminationFilterQuery = {},
    userContext?: {
      id: string;
      roleCode: string;
      schoolId?: string;
      assignedSubjectIds?: string[];
      assignedClassIds?: string[];
      enrolledClassId?: string;
      enrolledSectionId?: string;
      linkedStudentClassIds?: string[];
    }
  ): Promise<PaginatedExaminationsResponse> {
    let result = Array.from(this.examinations.values()).filter((e) => !e.deletedAt);

    // Multi-tenant school isolation
    const schoolId = userContext?.schoolId || 'sch-oakridge-001';
    result = result.filter((e) => e.schoolId === schoolId);

    // -------------------------------------------------------------
    // Authorization Boundaries (PRD Section 88: Rule 2, Rule 3)
    // -------------------------------------------------------------
    const role = userContext?.roleCode || 'SCHOOL_ADMIN';

    if (role === 'TEACHER') {
      // Rule 2: Teachers can only view examinations for their assigned classes/subjects
      const assignedSubjects = userContext?.assignedSubjectIds || ['sbj-oak-10-math', 'sbj-oak-10-sci'];
      const assignedClasses = userContext?.assignedClassIds || ['cls-oak-10', 'cls-oak-09'];

      result = result.filter((exam) => {
        // Teacher is eligible if exam is for their assigned class OR contains papers for their subjects
        const matchesClass = assignedClasses.includes(exam.classId);
        const hasAssignedSubject = exam.schedule.some((paper) => assignedSubjects.includes(paper.subjectId));
        return matchesClass || hasAssignedSubject;
      });
    } else if (role === 'STUDENT') {
      // Rule 3: Students can only view published examinations for their enrolled class
      const studentClassId = userContext?.enrolledClassId || 'cls-oak-10';
      result = result.filter((exam) => exam.isPublished && exam.classId === studentClassId);
    } else if (role === 'PARENT') {
      // Parents can view published examinations for their linked children's classes
      const linkedClasses = userContext?.linkedStudentClassIds || ['cls-oak-10'];
      result = result.filter((exam) => exam.isPublished && linkedClasses.includes(exam.classId));
    }

    // -------------------------------------------------------------
    // Query Filters (PRD Section 40)
    // -------------------------------------------------------------
    if (filters.classId && filters.classId !== 'ALL') {
      result = result.filter((e) => e.classId === filters.classId);
    }

    if (filters.academicYearId && filters.academicYearId !== 'ALL') {
      result = result.filter((e) => e.academicYearId === filters.academicYearId);
    }

    if (filters.examType && filters.examType !== 'ALL') {
      result = result.filter((e) => e.examType === filters.examType);
    }

    if (filters.status && filters.status !== 'ALL') {
      result = result.filter((e) => e.status === filters.status);
    }

    if (filters.subjectId && filters.subjectId !== 'ALL') {
      result = result.filter((e) => e.schedule.some((p) => p.subjectId === filters.subjectId));
    }

    // Date bounds
    if (filters.startDate) {
      result = result.filter((e) => e.startDate >= filters.startDate!);
    }
    if (filters.endDate) {
      result = result.filter((e) => e.endDate <= filters.endDate!);
    }

    // Timeframe filter
    const todayStr = new Date().toISOString().split('T')[0];
    if (filters.timeframe && filters.timeframe !== 'all') {
      if (filters.timeframe === 'upcoming') {
        result = result.filter((e) => e.startDate > todayStr && e.status !== 'CANCELLED');
      } else if (filters.timeframe === 'ongoing') {
        result = result.filter(
          (e) => e.startDate <= todayStr && e.endDate >= todayStr && e.status !== 'CANCELLED'
        );
      } else if (filters.timeframe === 'completed' || filters.timeframe === 'past') {
        result = result.filter((e) => e.endDate < todayStr || e.status === 'COMPLETED' || e.status === 'RESULTS_PUBLISHED');
      }
    }

    // Authorization-Aware Multi-Field Search (PRD Section 39)
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      result = result.filter((e) => {
        const inName = e.name.toLowerCase().includes(q);
        const inClassName = e.className.toLowerCase().includes(q);
        const inType = e.examType.toLowerCase().includes(q);
        const inDesc = (e.description || '').toLowerCase().includes(q);
        const inInstructions = (e.instructions || '').toLowerCase().includes(q);
        const inSchedules = e.schedule.some(
          (p) =>
            p.subjectName.toLowerCase().includes(q) ||
            p.subjectCode.toLowerCase().includes(q) ||
            (p.roomNumber || '').toLowerCase().includes(q) ||
            (p.invigilatorTeacherName || '').toLowerCase().includes(q) ||
            (p.syllabusDescription || '').toLowerCase().includes(q)
        );
        return inName || inClassName || inType || inDesc || inInstructions || inSchedules;
      });
    }

    // Sorting
    const sortBy = filters.sortBy || 'startDate';
    const sortOrder = filters.sortOrder || 'asc';
    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'startDate') {
        cmp = a.startDate.localeCompare(b.startDate);
      } else if (sortBy === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortBy === 'createdAt') {
        cmp = a.createdAt.localeCompare(b.createdAt);
      } else if (sortBy === 'status') {
        cmp = a.status.localeCompare(b.status);
      }
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    // Compute institution stats
    const allActiveExams = Array.from(this.examinations.values()).filter(
      (e) => !e.deletedAt && e.schoolId === schoolId
    );
    const scheduledExams = allActiveExams.filter((e) => e.status === 'SCHEDULED').length;
    const inProgressExams = allActiveExams.filter((e) => e.status === 'IN_PROGRESS').length;
    const completedExams = allActiveExams.filter((e) => e.status === 'COMPLETED').length;
    const resultsPublishedExams = allActiveExams.filter((e) => e.status === 'RESULTS_PUBLISHED').length;
    const totalPapersScheduled = allActiveExams.reduce((acc, curr) => acc + curr.schedule.length, 0);
    const activeClassesSet = new Set(allActiveExams.map((e) => e.classId));

    const stats: ExaminationStats = {
      totalExams: allActiveExams.length,
      scheduledExams,
      inProgressExams,
      completedExams,
      resultsPublishedExams,
      totalPapersScheduled,
      activeClassesCount: activeClassesSet.size,
    };

    // Pagination
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Number(filters.limit) || 50);
    const total = result.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const paginatedExaminations = result.slice((page - 1) * limit, page * limit);

    return {
      examinations: paginatedExaminations,
      stats,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  /**
   * Find single examination by ID
   */
  public async findById(id: string): Promise<Examination | null> {
    const exam = this.examinations.get(id);
    if (!exam || exam.deletedAt) return null;
    return exam;
  }

  /**
   * Check for schedule overlaps/conflicts on the same class and date (Conflict Detection PRD Section 45)
   */
  public async checkScheduleConflicts(
    classId: string,
    examDate: string,
    startTime: string,
    endTime: string,
    excludeExamId?: string,
    excludeScheduleId?: string
  ): Promise<{ hasConflict: boolean; conflictDescription?: string }> {
    for (const exam of this.examinations.values()) {
      if (exam.deletedAt || exam.status === 'CANCELLED' || exam.classId !== classId) continue;
      if (excludeExamId && exam.id === excludeExamId) continue;

      for (const paper of exam.schedule) {
        if (excludeScheduleId && paper.id === excludeScheduleId) continue;
        if (paper.isCancelled) continue;

        if (paper.examDate === examDate) {
          if (ExaminationValidator.isTimeOverlapping(startTime, endTime, paper.startTime, paper.endTime)) {
            return {
              hasConflict: true,
              conflictDescription: `Timing overlap detected with ${exam.name} (${paper.subjectName}) on ${examDate} from ${paper.startTime} to ${paper.endTime}.`,
            };
          }
        }
      }
    }

    return { hasConflict: false };
  }

  /**
   * Create a new Examination with full subject schedule (PRD Section 34, 45)
   */
  public async create(
    dto: CreateExaminationDTO,
    creator: { id: string; name: string; schoolId?: string }
  ): Promise<Examination> {
    const structRepo = StructureRepository.getInstance();
    const targetClass = await structRepo.getClassById(dto.classId);
    const academicYears = await structRepo.getAcademicYears(creator.schoolId || 'sch-oakridge-001');
    const academicYear = academicYears.find((ay) => ay.id === dto.academicYearId);

    const now = new Date().toISOString();
    const id = `exam-${Math.random().toString(36).substring(2, 9)}`;

    // Build subject schedule items
    const scheduleItems: SubjectScheduleItem[] = [];
    let totalMaxMarks = 0;

    if (dto.schedule && dto.schedule.length > 0) {
      for (const item of dto.schedule) {
        const subject = await structRepo.getSubjectById(item.subjectId);
        const duration = ExaminationValidator.calculateDurationMinutes(item.startTime, item.endTime);
        const schId = `sch-${Math.random().toString(36).substring(2, 9)}`;

        scheduleItems.push({
          id: schId,
          examinationId: id,
          subjectId: item.subjectId,
          subjectName: item.subjectName || subject?.name || 'Subject',
          subjectCode: item.subjectCode || subject?.code || 'SUBJ',
          examDate: item.examDate,
          startTime: item.startTime,
          endTime: item.endTime,
          durationMinutes: duration > 0 ? duration : 180,
          roomNumber: item.roomNumber || 'Examination Hall',
          invigilatorTeacherId: item.invigilatorTeacherId,
          invigilatorTeacherName: item.invigilatorTeacherName,
          maxMarks: Number(item.maxMarks) || 80,
          passingMarks: Number(item.passingMarks) || 27,
          syllabusDescription: item.syllabusDescription,
          allowedMaterials: item.allowedMaterials || [],
          notes: item.notes,
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
        });

        totalMaxMarks += Number(item.maxMarks) || 80;
      }
    }

    const sections = await structRepo.getSections(creator.schoolId || 'sch-oakridge-001', dto.classId);
    const sectionNames =
      dto.sectionIds && dto.sectionIds.length > 0
        ? sections.filter((s) => dto.sectionIds!.includes(s.id)).map((s) => `${targetClass?.name || 'Class'} ${s.name}`)
        : sections.map((s) => `${targetClass?.name || 'Class'} ${s.name}`);

    const newExam: Examination = {
      id,
      schoolId: creator.schoolId || 'sch-oakridge-001',
      academicYearId: dto.academicYearId,
      academicYearName: academicYear?.name || '2025-2027',
      name: dto.name.trim(),
      examType: dto.examType,
      description: dto.description?.trim(),
      classId: dto.classId,
      className: targetClass?.name || 'Target Class',
      sectionIds: dto.sectionIds || [],
      sectionNames,
      startDate: dto.startDate,
      endDate: dto.endDate,
      status: dto.status || 'SCHEDULED',
      isPublished: dto.isPublished ?? true,
      publishedAt: dto.isPublished ? now : undefined,
      instructions: dto.instructions || 'Standard school examination regulations apply.',
      generalRules:
        dto.generalRules && dto.generalRules.length > 0
          ? dto.generalRules
          : ['Mandatory Uniform & ID card', 'Pencil kit only', 'No electronic gadgets'],
      passingPercentage: dto.passingPercentage !== undefined ? dto.passingPercentage : 35,
      totalSubjects: scheduleItems.length,
      totalMaxMarks,
      schedule: scheduleItems,
      createdBy: creator.id,
      createdByName: creator.name,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    this.examinations.set(id, newExam);
    return newExam;
  }

  /**
   * Update an existing examination
   */
  public async update(
    id: string,
    dto: UpdateExaminationDTO,
    updater: { id: string; name: string }
  ): Promise<Examination> {
    const existing = await this.findById(id);
    if (!existing) {
      const err: any = new Error('Examination not found');
      err.statusCode = 404;
      throw err;
    }

    const now = new Date().toISOString();
    const structRepo = StructureRepository.getInstance();

    let className = existing.className;
    if (dto.classId && dto.classId !== existing.classId) {
      const targetClass = await structRepo.getClassById(dto.classId);
      if (targetClass) className = targetClass.name;
    }

    let academicYearName = existing.academicYearName;
    if (dto.academicYearId && dto.academicYearId !== existing.academicYearId) {
      const academicYears = await structRepo.getAcademicYears(existing.schoolId);
      const ay = academicYears.find((a) => a.id === dto.academicYearId);
      if (ay) academicYearName = ay.name;
    }

    // If new schedule passed, rebuild
    let schedule = existing.schedule;
    let totalMaxMarks = existing.totalMaxMarks;
    let totalSubjects = existing.totalSubjects;

    if (dto.schedule) {
      const updatedSchedule: SubjectScheduleItem[] = [];
      let marksSum = 0;

      for (const item of dto.schedule) {
        const subject = await structRepo.getSubjectById(item.subjectId);
        const duration = ExaminationValidator.calculateDurationMinutes(item.startTime, item.endTime);
        const schId = `sch-${Math.random().toString(36).substring(2, 9)}`;

        updatedSchedule.push({
          id: schId,
          examinationId: id,
          subjectId: item.subjectId,
          subjectName: item.subjectName || subject?.name || 'Subject',
          subjectCode: item.subjectCode || subject?.code || 'SUBJ',
          examDate: item.examDate,
          startTime: item.startTime,
          endTime: item.endTime,
          durationMinutes: duration > 0 ? duration : 180,
          roomNumber: item.roomNumber || 'Examination Hall',
          invigilatorTeacherId: item.invigilatorTeacherId,
          invigilatorTeacherName: item.invigilatorTeacherName,
          maxMarks: Number(item.maxMarks) || 80,
          passingMarks: Number(item.passingMarks) || 27,
          syllabusDescription: item.syllabusDescription,
          allowedMaterials: item.allowedMaterials || [],
          notes: item.notes,
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
        });

        marksSum += Number(item.maxMarks) || 80;
      }

      schedule = updatedSchedule;
      totalSubjects = updatedSchedule.length;
      totalMaxMarks = marksSum;
    }

    const updated: Examination = {
      ...existing,
      name: dto.name !== undefined ? dto.name.trim() : existing.name,
      examType: dto.examType !== undefined ? dto.examType : existing.examType,
      description: dto.description !== undefined ? dto.description.trim() : existing.description,
      classId: dto.classId !== undefined ? dto.classId : existing.classId,
      className,
      academicYearId: dto.academicYearId !== undefined ? dto.academicYearId : existing.academicYearId,
      academicYearName,
      sectionIds: dto.sectionIds !== undefined ? dto.sectionIds : existing.sectionIds,
      startDate: dto.startDate !== undefined ? dto.startDate : existing.startDate,
      endDate: dto.endDate !== undefined ? dto.endDate : existing.endDate,
      status: dto.status !== undefined ? dto.status : existing.status,
      isPublished: dto.isPublished !== undefined ? dto.isPublished : existing.isPublished,
      publishedAt: dto.isPublished && !existing.publishedAt ? now : existing.publishedAt,
      instructions: dto.instructions !== undefined ? dto.instructions : existing.instructions,
      generalRules: dto.generalRules !== undefined ? dto.generalRules : existing.generalRules,
      passingPercentage: dto.passingPercentage !== undefined ? dto.passingPercentage : existing.passingPercentage,
      totalSubjects,
      totalMaxMarks,
      schedule,
      updatedAt: now,
    };

    this.examinations.set(id, updated);
    return updated;
  }

  /**
   * Update examination status (SCHEDULED, IN_PROGRESS, COMPLETED, RESULTS_PUBLISHED, CANCELLED)
   */
  public async updateStatus(
    id: string,
    status: ExamStatus,
    updater: { id: string; name: string }
  ): Promise<Examination> {
    const existing = await this.findById(id);
    if (!existing) {
      const err: any = new Error('Examination not found');
      err.statusCode = 404;
      throw err;
    }

    const now = new Date().toISOString();
    const updated: Examination = {
      ...existing,
      status,
      updatedAt: now,
    };

    this.examinations.set(id, updated);
    return updated;
  }

  /**
   * Soft Delete Examination (PRD Section 72, 85)
   */
  public async softDelete(id: string, deleter: { id: string; name: string }): Promise<void> {
    const existing = await this.findById(id);
    if (!existing) {
      const err: any = new Error('Examination not found');
      err.statusCode = 404;
      throw err;
    }

    existing.deletedAt = new Date().toISOString();
    existing.updatedAt = new Date().toISOString();
    this.examinations.set(id, existing);
  }

  /**
   * Generate official Student Examination Hall Ticket (PRD Section 34, 68)
   */
  public async generateHallTicket(
    examinationId: string,
    studentId: string
  ): Promise<HallTicketItem> {
    const exam = await this.findById(examinationId);
    if (!exam) {
      const err: any = new Error('Examination not found');
      err.statusCode = 404;
      throw err;
    }

    const structRepo = StructureRepository.getInstance();
    const student = await structRepo.getStudentById(studentId);
    const school = await structRepo.getSchoolById(exam.schoolId);

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const mappedSchedule = exam.schedule
      .filter((p) => !p.isCancelled)
      .sort((a, b) => a.examDate.localeCompare(b.examDate))
      .map((p) => {
        const dateObj = new Date(p.examDate);
        const dayOfWeek = days[dateObj.getDay()] || 'Weekday';
        return {
          subjectName: p.subjectName,
          subjectCode: p.subjectCode,
          examDate: p.examDate,
          dayOfWeek,
          timing: `${p.startTime} - ${p.endTime} (${p.durationMinutes} mins)`,
          roomNumber: p.roomNumber || 'Main Examination Hall',
          maxMarks: p.maxMarks,
          allowedMaterials: p.allowedMaterials || ['Standard writing instruments'],
        };
      });

    return {
      examinationName: exam.name,
      examType: exam.examType,
      academicYear: exam.academicYearName,
      studentName: student?.fullName || 'Enrolled Student',
      admissionNumber: student?.admissionNumber || 'ADM-2024-0101',
      rollNumber: student?.rollNumber || '12',
      className: exam.className,
      sectionName: student?.currentSectionName || 'A',
      schoolName: school?.name || 'Oakridge International Academy',
      schoolAddress: school?.address || 'Sector 4, Palm Beach Road, Vashi, Mumbai',
      schedule: mappedSchedule,
      generalRules: exam.generalRules || [
        'Candidate must present this printed hall ticket and Student ID at the entry gate.',
        'Entry is barred 15 minutes after paper commencement.',
        'Possession of digital devices constitutes an immediate unfair means case.',
      ],
      instructions: exam.instructions || 'Standard institutional examination code of conduct applies.',
      issueDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };
  }
}

export const examinationRepository = ExaminationRepository.getInstance();
