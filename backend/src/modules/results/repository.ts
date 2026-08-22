/**
 * @file Results Data Access Repository
 * @module @school-diary/backend/modules/results/repository
 * @description In-memory multi-tenant transactional repository for subject marks, grade calculation, and report cards (PRD Sections 35, 45, 51, 66, 68, 85, 88).
 */

import {
  SubjectResult,
  StudentMarkItem,
  EnterMarksDTO,
  ResultStatus,
  ResultFilterQuery,
  ResultStats,
  PaginatedResultsResponse,
  StudentExamReportCard,
  StudentSubjectReportItem,
  ResultModificationRecord,
} from './types.js';
import { GradingSystem } from './gradingSystem.js';
import { StructureRepository } from '../structure/repository.js';
import { ExaminationRepository } from '../examinations/repository.js';

export class ResultRepository {
  private static instance: ResultRepository;
  private results: Map<string, SubjectResult> = new Map();

  private constructor() {
    this.seedResultsData();
  }

  public static getInstance(): ResultRepository {
    if (!ResultRepository.instance) {
      ResultRepository.instance = new ResultRepository();
    }
    return ResultRepository.instance;
  }

  /**
   * Seed realistic results datasets across workflow states
   */
  private seedResultsData(): void {
    const initialResults: SubjectResult[] = [
      // 1. Class 10 Unit Test 1 - Mathematics (PUBLISHED)
      {
        id: 'res-oak-10-ut1-math',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-ut1-2026',
        examinationName: 'Class 10 Unit Test 1 - July 2026',
        examType: 'UNIT_TEST',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-math',
        subjectName: 'Mathematics',
        subjectCode: 'MATH-10',
        maxMarks: 25,
        passingMarks: 9,
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-08-01T10:00:00Z',
        publishedBy: 'usr-admin-01',
        publishedByName: 'Institutional Admin',
        approvedBy: 'usr-admin-01',
        approvedByName: 'Institutional Admin',
        approvedAt: '2026-07-30T14:00:00Z',
        validatedBy: 'tch-ananya-01',
        validatedByName: 'Ananya Sen',
        validatedAt: '2026-07-28T16:00:00Z',
        enteredBy: 'tch-ananya-01',
        enteredByName: 'Ananya Sen',
        enteredAt: '2026-07-25T11:00:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 22.17,
        highestMarks: 24,
        lowestMarks: 19,
        version: 1,
        createdAt: '2026-07-25T11:00:00Z',
        updatedAt: '2026-08-01T10:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 23.5,
            maxMarks: 25,
            isAbsent: false,
            percentage: 94,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Superb problem-solving in polynomial factorization and Euclid division.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 24.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 96,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Flawless step-by-step mathematical reasoning and proofs.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 19.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 76,
            grade: 'B1',
            gradePoint: 8.0,
            isPassed: true,
            remarks: 'Good progress. Needs practice on quadratic equation word problems.',
          },
        ],
      },

      // 2. Class 10 Unit Test 1 - Science & Lab (PUBLISHED)
      {
        id: 'res-oak-10-ut1-sci',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-ut1-2026',
        examinationName: 'Class 10 Unit Test 1 - July 2026',
        examType: 'UNIT_TEST',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-sci',
        subjectName: 'Science & Lab',
        subjectCode: 'SCI-10',
        maxMarks: 25,
        passingMarks: 9,
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-08-01T10:00:00Z',
        publishedBy: 'usr-admin-01',
        publishedByName: 'Institutional Admin',
        approvedBy: 'usr-admin-01',
        approvedByName: 'Institutional Admin',
        approvedAt: '2026-07-30T14:00:00Z',
        validatedBy: 'tch-vikram-02',
        validatedByName: 'Vikram Mehta',
        validatedAt: '2026-07-28T17:00:00Z',
        enteredBy: 'tch-vikram-02',
        enteredByName: 'Vikram Mehta',
        enteredAt: '2026-07-26T09:30:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 21.83,
        highestMarks: 23,
        lowestMarks: 20.5,
        version: 1,
        createdAt: '2026-07-26T09:30:00Z',
        updatedAt: '2026-08-01T10:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 22.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 88,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Strong chemical equation balancing and life processes concepts.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 23.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 92,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Exceptional experimental observations and biological diagrams.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 20.5,
            maxMarks: 25,
            isAbsent: false,
            percentage: 82,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Good grasp of photosynthesis and respiration reactions.',
          },
        ],
      },

      // 3. Class 10 Unit Test 1 - English (PUBLISHED)
      {
        id: 'res-oak-10-ut1-eng',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-ut1-2026',
        examinationName: 'Class 10 Unit Test 1 - July 2026',
        examType: 'UNIT_TEST',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-eng',
        subjectName: 'English Language & Literature',
        subjectCode: 'ENG-10',
        maxMarks: 25,
        passingMarks: 9,
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-08-01T10:00:00Z',
        publishedBy: 'usr-admin-01',
        publishedByName: 'Institutional Admin',
        approvedBy: 'usr-admin-01',
        approvedByName: 'Institutional Admin',
        approvedAt: '2026-07-30T14:00:00Z',
        validatedBy: 'tch-ananya-01',
        validatedByName: 'Ananya Sen',
        validatedAt: '2026-07-28T15:00:00Z',
        enteredBy: 'tch-ananya-01',
        enteredByName: 'Ananya Sen',
        enteredAt: '2026-07-26T14:00:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 22.5,
        highestMarks: 24.5,
        lowestMarks: 21,
        version: 1,
        createdAt: '2026-07-26T14:00:00Z',
        updatedAt: '2026-08-01T10:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 21.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 84,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Strong vocabulary in comprehension. Focus on formal letter formats.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 24.5,
            maxMarks: 25,
            isAbsent: false,
            percentage: 98,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Outstanding analytical writing and poetic analysis.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 22.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 88,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Expressive answers with good structural coherence.',
          },
        ],
      },

      // 4. Class 10 Unit Test 1 - Social Science (PUBLISHED)
      {
        id: 'res-oak-10-ut1-soc',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-ut1-2026',
        examinationName: 'Class 10 Unit Test 1 - July 2026',
        examType: 'UNIT_TEST',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-soc',
        subjectName: 'Social Science',
        subjectCode: 'SOC-10',
        maxMarks: 25,
        passingMarks: 9,
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: '2026-08-01T10:00:00Z',
        publishedBy: 'usr-admin-01',
        publishedByName: 'Institutional Admin',
        approvedBy: 'usr-admin-01',
        approvedByName: 'Institutional Admin',
        approvedAt: '2026-07-30T14:00:00Z',
        validatedBy: 'tch-vikram-02',
        validatedByName: 'Vikram Mehta',
        validatedAt: '2026-07-28T18:00:00Z',
        enteredBy: 'tch-vikram-02',
        enteredByName: 'Vikram Mehta',
        enteredAt: '2026-07-27T10:00:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 21.5,
        highestMarks: 23.5,
        lowestMarks: 20,
        version: 1,
        createdAt: '2026-07-27T10:00:00Z',
        updatedAt: '2026-08-01T10:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 20.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 80,
            grade: 'B1',
            gradePoint: 8.0,
            isPassed: true,
            remarks: 'Good historical event chronology. Pay attention to map locations.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 23.5,
            maxMarks: 25,
            isAbsent: false,
            percentage: 94,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'In-depth civics explanations on federalism and power sharing.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 21.0,
            maxMarks: 25,
            isAbsent: false,
            percentage: 84,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Clear resource classification and development indices.',
          },
        ],
      },

      // 5. Class 10 Mid-Term - Mathematics (APPROVED, ready to Publish)
      {
        id: 'res-oak-10-midterm-math',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-midterm-2026',
        examinationName: 'Class 10 Mid-Term Examination 2026',
        examType: 'TERM_EXAM',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-math',
        subjectName: 'Mathematics',
        subjectCode: 'MATH-10',
        maxMarks: 80,
        passingMarks: 27,
        status: 'APPROVED',
        isPublished: false,
        approvedBy: 'usr-admin-01',
        approvedByName: 'Institutional Admin',
        approvedAt: '2026-08-19T11:00:00Z',
        validatedBy: 'tch-ananya-01',
        validatedByName: 'Ananya Sen',
        validatedAt: '2026-08-18T16:00:00Z',
        enteredBy: 'tch-ananya-01',
        enteredByName: 'Ananya Sen',
        enteredAt: '2026-08-17T14:30:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 71.33,
        highestMarks: 78,
        lowestMarks: 62,
        version: 1,
        createdAt: '2026-08-17T14:30:00Z',
        updatedAt: '2026-08-19T11:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 74,
            maxMarks: 80,
            isAbsent: false,
            percentage: 92.5,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Strong aptitude in trigonometry and triangles theorems.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 78,
            maxMarks: 80,
            isAbsent: false,
            percentage: 97.5,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Top score in class with comprehensive geometric derivations.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 62,
            maxMarks: 80,
            isAbsent: false,
            percentage: 77.5,
            grade: 'B1',
            gradePoint: 8.0,
            isPassed: true,
            remarks: 'Good progress in algebra, needs practice in surface areas.',
          },
        ],
      },

      // 6. Class 10 Mid-Term - Science & Lab (VALIDATED, ready to Approve)
      {
        id: 'res-oak-10-midterm-sci',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-midterm-2026',
        examinationName: 'Class 10 Mid-Term Examination 2026',
        examType: 'TERM_EXAM',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-sci',
        subjectName: 'Science & Lab',
        subjectCode: 'SCI-10',
        maxMarks: 80,
        passingMarks: 27,
        status: 'VALIDATED',
        isPublished: false,
        validatedBy: 'tch-vikram-02',
        validatedByName: 'Vikram Mehta',
        validatedAt: '2026-08-19T09:00:00Z',
        enteredBy: 'tch-vikram-02',
        enteredByName: 'Vikram Mehta',
        enteredAt: '2026-08-18T10:00:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 70.67,
        highestMarks: 75,
        lowestMarks: 66,
        version: 1,
        createdAt: '2026-08-18T10:00:00Z',
        updatedAt: '2026-08-19T09:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 71,
            maxMarks: 80,
            isAbsent: false,
            percentage: 88.75,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Strong understanding of electric circuits and optics ray diagrams.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 75,
            maxMarks: 80,
            isAbsent: false,
            percentage: 93.75,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Thorough chemistry equations and biological organ system descriptions.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 66,
            maxMarks: 80,
            isAbsent: false,
            percentage: 82.5,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Clear conceptual knowledge of refraction and carbon compounds.',
          },
        ],
      },

      // 7. Class 10 Mid-Term - English (ENTERED, ready to Validate)
      {
        id: 'res-oak-10-midterm-eng',
        schoolId: 'sch-oakridge-001',
        examinationId: 'exam-oak-10-midterm-2026',
        examinationName: 'Class 10 Mid-Term Examination 2026',
        examType: 'TERM_EXAM',
        academicYearId: 'ay-oakridge-2025',
        academicYearName: '2025-2026',
        classId: 'cls-oak-10',
        className: 'Class 10',
        sectionId: 'sec-oak-10a',
        sectionName: 'A',
        subjectId: 'sbj-oak-10-eng',
        subjectName: 'English Language & Literature',
        subjectCode: 'ENG-10',
        maxMarks: 80,
        passingMarks: 27,
        status: 'ENTERED',
        isPublished: false,
        enteredBy: 'tch-ananya-01',
        enteredByName: 'Ananya Sen',
        enteredAt: '2026-08-19T15:00:00Z',
        totalStudents: 3,
        evaluatedStudentsCount: 3,
        absentCount: 0,
        passedCount: 3,
        failedCount: 0,
        averageMarks: 71.33,
        highestMarks: 76,
        lowestMarks: 68,
        version: 1,
        createdAt: '2026-08-19T15:00:00Z',
        updatedAt: '2026-08-19T15:00:00Z',
        studentMarks: [
          {
            studentId: 'stu-aarav-01',
            studentName: 'Aarav Kumar',
            admissionNumber: 'ADM-2024-0101',
            rollNumber: '12',
            marksObtained: 68,
            maxMarks: 80,
            isAbsent: false,
            percentage: 85.0,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Strong narrative essay and character analysis.',
          },
          {
            studentId: 'stu-diya-02',
            studentName: 'Diya Sharma',
            admissionNumber: 'ADM-2024-0102',
            rollNumber: '15',
            marksObtained: 76,
            maxMarks: 80,
            isAbsent: false,
            percentage: 95.0,
            grade: 'A1',
            gradePoint: 10.0,
            isPassed: true,
            remarks: 'Eloquent prose style and sophisticated literary critique.',
          },
          {
            studentId: 'stu-kavya-03',
            studentName: 'Kavya Patel',
            admissionNumber: 'ADM-2024-0103',
            rollNumber: '08',
            marksObtained: 70,
            maxMarks: 80,
            isAbsent: false,
            percentage: 87.5,
            grade: 'A2',
            gradePoint: 9.0,
            isPassed: true,
            remarks: 'Well-structured analytical paragraphs and grammar precision.',
          },
        ],
      },
    ];

    initialResults.forEach((r) => this.results.set(r.id, r));
  }

  /**
   * Query Subject Results with pagination and role-scoped filters
   */
  public async getSubjectResults(
    query: ResultFilterQuery,
    allowedSubjectIds?: string[],
    allowedClassIds?: string[],
    studentEnrolledClassId?: string
  ): Promise<PaginatedResultsResponse> {
    let list = Array.from(this.results.values());

    // Role-based boundary enforcement
    if (allowedSubjectIds && allowedSubjectIds.length > 0) {
      list = list.filter((r) => allowedSubjectIds.includes(r.subjectId));
    }
    if (allowedClassIds && allowedClassIds.length > 0) {
      list = list.filter((r) => allowedClassIds.includes(r.classId));
    }
    if (studentEnrolledClassId) {
      list = list.filter((r) => r.classId === studentEnrolledClassId && r.isPublished);
    }

    // Filter by Examination
    if (query.examinationId) {
      list = list.filter((r) => r.examinationId === query.examinationId);
    }

    // Filter by Class
    if (query.classId && query.classId !== 'ALL') {
      list = list.filter((r) => r.classId === query.classId);
    }

    // Filter by Section
    if (query.sectionId && query.sectionId !== 'ALL') {
      list = list.filter((r) => r.sectionId === query.sectionId);
    }

    // Filter by Subject
    if (query.subjectId && query.subjectId !== 'ALL') {
      list = list.filter((r) => r.subjectId === query.subjectId);
    }

    // Filter by Status
    if (query.status && query.status !== 'ALL') {
      list = list.filter((r) => r.status === query.status);
    }

    // Filter by Published flag
    if (query.isPublished !== undefined) {
      list = list.filter((r) => r.isPublished === query.isPublished);
    }

    // Search query
    if (query.search && query.search.trim()) {
      const q = query.search.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.examinationName.toLowerCase().includes(q) ||
          r.subjectName.toLowerCase().includes(q) ||
          r.subjectCode.toLowerCase().includes(q) ||
          r.className.toLowerCase().includes(q) ||
          (r.enteredByName && r.enteredByName.toLowerCase().includes(q))
      );
    }

    // Sorting
    const sortBy = query.sortBy || 'updatedAt';
    const sortOrder = query.sortOrder || 'desc';
    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'subjectName') {
        cmp = a.subjectName.localeCompare(b.subjectName);
      } else if (sortBy === 'className') {
        cmp = a.className.localeCompare(b.className);
      } else if (sortBy === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else {
        cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    const total = list.length;
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const totalPages = Math.ceil(total / limit) || 1;
    const offset = (page - 1) * limit;
    const paginated = list.slice(offset, offset + limit);

    // Compute Overall Statistics
    const allResults = Array.from(this.results.values());
    let totalEvaluated = 0;
    let totalPassed = 0;
    const examsSet = new Set<string>();

    allResults.forEach((r) => {
      totalEvaluated += r.evaluatedStudentsCount;
      totalPassed += r.passedCount;
      examsSet.add(r.examinationId);
    });

    const stats: ResultStats = {
      totalSubjectResults: allResults.length,
      enteredCount: allResults.filter((r) => r.status === 'ENTERED').length,
      validatedCount: allResults.filter((r) => r.status === 'VALIDATED').length,
      approvedCount: allResults.filter((r) => r.status === 'APPROVED').length,
      publishedCount: allResults.filter((r) => r.status === 'PUBLISHED').length,
      totalStudentsEvaluated: totalEvaluated,
      overallPassRate: totalEvaluated > 0 ? Math.round((totalPassed / totalEvaluated) * 1000) / 10 : 100,
      totalExamsWithResults: examsSet.size,
    };

    return {
      results: paginated,
      stats,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get Single Subject Result by ID
   */
  public async getResultById(id: string): Promise<SubjectResult | null> {
    return this.results.get(id) || null;
  }

  /**
   * Find Subject Result by Examination and Subject ID
   */
  public async getResultByExamAndSubject(
    examinationId: string,
    subjectId: string,
    classId?: string
  ): Promise<SubjectResult | null> {
    for (const r of this.results.values()) {
      if (r.examinationId === examinationId && r.subjectId === subjectId) {
        if (!classId || r.classId === classId) {
          return r;
        }
      }
    }
    return null;
  }

  /**
   * Save or Update Subject Marks Entry (Teacher / Admin)
   */
  public async saveMarks(
    dto: EnterMarksDTO,
    maxMarks: number,
    passingMarks: number,
    user: { id: string; name: string; schoolId: string }
  ): Promise<SubjectResult> {
    const structRepo = StructureRepository.getInstance();
    const examRepo = ExaminationRepository.getInstance();

    const exam = await examRepo.findById(dto.examinationId);
    const subject = await structRepo.getSubjectById(dto.subjectId);
    const classEntity = await structRepo.getClassById(dto.classId);
    const sectionEntity = dto.sectionId ? await structRepo.getSectionById(dto.sectionId) : null;

    let existing = await this.getResultByExamAndSubject(dto.examinationId, dto.subjectId, dto.classId);

    // Build enriched StudentMarkItem list
    const studentMarks: StudentMarkItem[] = [];
    let passedCount = 0;
    let failedCount = 0;
    let absentCount = 0;
    let marksSum = 0;
    let highestMarks = 0;
    let lowestMarks = maxMarks;

    for (const input of dto.marks) {
      const student = await structRepo.getStudentById(input.studentId);
      const studentName = student ? student.fullName : 'Student';
      const admissionNumber = student ? student.admissionNumber : 'ADM-000';
      const rollNumber = student ? student.rollNumber : '00';

      const isAbsent = Boolean(input.isAbsent);
      const marksObtained = isAbsent ? null : input.marksObtained !== null && input.marksObtained !== undefined ? Number(input.marksObtained) : null;

      const percentage = marksObtained !== null && maxMarks > 0 ? Math.round((marksObtained / maxMarks) * 10000) / 100 : 0;
      const gradeInfo = isAbsent ? { grade: 'AB', gradePoint: 0 } : GradingSystem.calculateGrade(percentage);
      const isPassed = isAbsent ? false : marksObtained !== null && marksObtained >= passingMarks;

      if (isAbsent) {
        absentCount++;
      } else if (marksObtained !== null) {
        marksSum += marksObtained;
        if (marksObtained > highestMarks) highestMarks = marksObtained;
        if (marksObtained < lowestMarks) lowestMarks = marksObtained;
        if (isPassed) passedCount++;
        else failedCount++;
      }

      studentMarks.push({
        studentId: input.studentId,
        studentName,
        admissionNumber,
        rollNumber,
        theoryMarks: input.theoryMarks,
        practicalMarks: input.practicalMarks,
        internalMarks: input.internalMarks,
        marksObtained,
        maxMarks,
        isAbsent,
        percentage,
        grade: gradeInfo.grade,
        gradePoint: gradeInfo.gradePoint,
        isPassed,
        remarks: input.remarks,
      });
    }

    const presentCount = studentMarks.length - absentCount;
    const averageMarks = presentCount > 0 ? Math.round((marksSum / presentCount) * 100) / 100 : 0;
    const now = new Date().toISOString();

    if (existing) {
      // Check Rule 5: If record was published, track modification record
      if (existing.isPublished && dto.modificationReason) {
        const modRecord: ResultModificationRecord = {
          id: `mod-${Date.now()}`,
          modifiedBy: user.id,
          modifiedByName: user.name,
          modifiedAt: now,
          reason: dto.modificationReason,
          previousStatus: existing.status,
          changesSummary: `Updated marks for ${studentMarks.length} students under published revision authorization.`,
          previousMarksSnapshot: existing.studentMarks.map((m) => ({
            studentId: m.studentId,
            studentName: m.studentName,
            marksObtained: m.marksObtained,
            isAbsent: m.isAbsent,
            grade: m.grade,
          })),
        };
        existing.modificationHistory = existing.modificationHistory || [];
        existing.modificationHistory.push(modRecord);
        existing.version = (existing.version || 1) + 1;
      }

      existing.studentMarks = studentMarks;
      existing.totalStudents = studentMarks.length;
      existing.evaluatedStudentsCount = studentMarks.length;
      existing.absentCount = absentCount;
      existing.passedCount = passedCount;
      existing.failedCount = failedCount;
      existing.averageMarks = averageMarks;
      existing.highestMarks = highestMarks;
      existing.lowestMarks = lowestMarks === maxMarks && presentCount === 0 ? 0 : lowestMarks;
      existing.updatedAt = now;

      // Status adjustment if specified or default to ENTERED (unless already approved/published)
      if (dto.status) {
        existing.status = dto.status;
      }

      this.results.set(existing.id, existing);
      return existing;
    }

    const newResultId = `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newResult: SubjectResult = {
      id: newResultId,
      schoolId: user.schoolId || 'sch-oakridge-001',
      examinationId: dto.examinationId,
      examinationName: exam ? exam.name : 'Examination',
      examType: exam ? exam.examType : 'TERM_EXAM',
      academicYearId: exam ? exam.academicYearId : 'ay-oakridge-2025',
      academicYearName: exam ? exam.academicYearName : '2025-2026',
      classId: dto.classId,
      className: classEntity ? classEntity.name : 'Class',
      sectionId: dto.sectionId,
      sectionName: sectionEntity ? sectionEntity.name : undefined,
      subjectId: dto.subjectId,
      subjectName: subject ? subject.name : 'Subject',
      subjectCode: subject ? subject.code : 'SUBJ',
      maxMarks,
      passingMarks,
      status: dto.status || 'ENTERED',
      studentMarks,
      totalStudents: studentMarks.length,
      evaluatedStudentsCount: studentMarks.length,
      absentCount,
      passedCount,
      failedCount,
      averageMarks,
      highestMarks,
      lowestMarks: lowestMarks === maxMarks && presentCount === 0 ? 0 : lowestMarks,
      enteredBy: user.id,
      enteredByName: user.name,
      enteredAt: now,
      isPublished: false,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    this.results.set(newResult.id, newResult);
    return newResult;
  }

  /**
   * Transition Result Status (validate -> approve -> publish) (PRD Section 66)
   */
  public async updateResultStatus(
    id: string,
    newStatus: ResultStatus,
    user: { id: string; name: string }
  ): Promise<SubjectResult | null> {
    const result = this.results.get(id);
    if (!result) return null;

    const now = new Date().toISOString();
    result.status = newStatus;
    result.updatedAt = now;

    if (newStatus === 'VALIDATED') {
      result.validatedBy = user.id;
      result.validatedByName = user.name;
      result.validatedAt = now;
    } else if (newStatus === 'APPROVED') {
      result.approvedBy = user.id;
      result.approvedByName = user.name;
      result.approvedAt = now;
    } else if (newStatus === 'PUBLISHED') {
      result.publishedBy = user.id;
      result.publishedByName = user.name;
      result.publishedAt = now;
      result.isPublished = true;
    }

    this.results.set(result.id, result);
    return result;
  }

  /**
   * Aggregate Comprehensive Student Exam Report Card / Marksheet (PRD Section 35, 68)
   */
  public async getStudentReportCard(
    examinationId: string,
    studentId: string
  ): Promise<StudentExamReportCard | null> {
    const structRepo = StructureRepository.getInstance();
    const examRepo = ExaminationRepository.getInstance();

    const student = await structRepo.getStudentById(studentId);
    if (!student) return null;

    const exam = await examRepo.findById(examinationId);
    if (!exam) return null;

    // Collect all subject results for this exam & student's class
    const examResults = Array.from(this.results.values()).filter(
      (r) => r.examinationId === examinationId && r.classId === student.currentClassId
    );

    if (examResults.length === 0) {
      return null;
    }

    const subjectReports: StudentSubjectReportItem[] = [];
    let isAnyPublished = false;
    let publishedDate = '';

    for (const res of examResults) {
      if (res.isPublished) {
        isAnyPublished = true;
        publishedDate = res.publishedAt || '';
      }

      const markItem = res.studentMarks.find((m) => m.studentId === studentId);
      if (markItem) {
        subjectReports.push({
          subjectId: res.subjectId,
          subjectName: res.subjectName,
          subjectCode: res.subjectCode,
          maxMarks: res.maxMarks,
          passingMarks: res.passingMarks,
          theoryMarks: markItem.theoryMarks,
          practicalMarks: markItem.practicalMarks,
          internalMarks: markItem.internalMarks,
          marksObtained: markItem.marksObtained,
          isAbsent: markItem.isAbsent,
          percentage: markItem.percentage,
          grade: markItem.grade,
          gradePoint: markItem.gradePoint,
          isPassed: markItem.isPassed,
          remarks: markItem.remarks,
        });
      }
    }

    const overall = GradingSystem.calculateOverallReport(subjectReports, exam.passingPercentage || 33);

    // Calculate Class Rank among peers enrolled in the same class
    let classRank = 1;
    let totalClassStudents = 1;
    try {
      const allClassStudents = await structRepo.getStudents({ classId: student.currentClassId });
      totalClassStudents = Math.max(allClassStudents.length, 1);

      const peerTotals: number[] = [];
      for (const peer of allClassStudents) {
        let peerSum = 0;
        for (const res of examResults) {
          const peerMark = res.studentMarks.find((m) => m.studentId === peer.id);
          if (peerMark && peerMark.marksObtained) {
            peerSum += peerMark.marksObtained;
          }
        }
        peerTotals.push(peerSum);
      }
      peerTotals.sort((a, b) => b - a);
      const studentTotal = overall.totalMarksObtained;
      const rankIdx = peerTotals.indexOf(studentTotal);
      if (rankIdx !== -1) {
        classRank = rankIdx + 1;
      }
    } catch {
      classRank = 1;
    }

    return {
      studentId: student.id,
      studentName: student.fullName,
      admissionNumber: student.admissionNumber,
      rollNumber: student.rollNumber,
      avatarUrl: student.avatarUrl,
      schoolName: 'Oakridge International Academy',
      schoolAddress: 'Sector 15, Palm Beach Road, Navi Mumbai, Maharashtra 400614',
      schoolAffiliation: 'CBSE Affiliation No: 1130452 | School Code: 30412',
      classId: student.currentClassId,
      className: student.currentClassName,
      sectionName: student.currentSectionName,
      academicYear: exam.academicYearName,
      examinationId: exam.id,
      examinationName: exam.name,
      examType: exam.examType,
      subjects: subjectReports,
      totalMaxMarks: overall.totalMaxMarks,
      totalMarksObtained: overall.totalMarksObtained,
      overallPercentage: overall.overallPercentage,
      overallGrade: overall.overallGrade,
      overallGPA: overall.overallGPA,
      overallResult: overall.overallResult,
      totalPassedSubjects: overall.totalPassedSubjects,
      totalFailedSubjects: overall.totalFailedSubjects,
      classRank,
      totalClassStudents,
      attendancePercentage: 94.5,
      teacherRemarks: overall.teacherRemarks,
      isPublished: isAnyPublished,
      publishedDate: publishedDate || new Date().toISOString(),
      generatedDate: new Date().toISOString(),
      gradingScale: GradingSystem.CBSE_GRADING_SCALE,
    };
  }

  /**
   * Get all published exam report cards for a student (Academic Transcript History)
   */
  public async getStudentResultsHistory(studentId: string): Promise<StudentExamReportCard[]> {
    const examRepo = ExaminationRepository.getInstance();
    const structRepo = StructureRepository.getInstance();

    const student = await structRepo.getStudentById(studentId);
    if (!student) return [];

    const examIds = new Set<string>();
    for (const res of this.results.values()) {
      if (res.isPublished && res.classId === student.currentClassId) {
        const hasMark = res.studentMarks.some((m) => m.studentId === studentId);
        if (hasMark) {
          examIds.add(res.examinationId);
        }
      }
    }

    const cards: StudentExamReportCard[] = [];
    for (const examId of examIds) {
      const card = await this.getStudentReportCard(examId, studentId);
      if (card) {
        cards.push(card);
      }
    }

    return cards;
  }
}
