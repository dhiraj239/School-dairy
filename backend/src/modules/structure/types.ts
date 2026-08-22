/**
 * @file School Structure Management Data Types and DTOs
 * @module @school-diary/backend/modules/structure/types
 * @description Comprehensive domain models for School, Academic Years, Classes, Sections, Subjects, Teachers, Students, Parents, and Enrollments (PRD Sections 16-26, 44, 45, 55, 82).
 */

// ==========================================
// 1. SCHOOL MANAGEMENT (PRD Section 16)
// ==========================================

export type SchoolBoardType = 'CBSE' | 'ICSE' | 'STATE' | 'IB' | 'CAMBRIDGE';
export type SchoolStatus = 'ACTIVE' | 'INACTIVE' | 'ONBOARDING' | 'SUSPENDED';

export interface School {
  id: string;
  name: string;
  code: string;
  affiliationNumber?: string;
  boardType: SchoolBoardType;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  establishedYear?: number;
  maxStudents: number;
  principalName?: string;
  status: SchoolStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSchoolDTO {
  name: string;
  code: string;
  affiliationNumber?: string;
  boardType?: SchoolBoardType;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  establishedYear?: number;
  maxStudents?: number;
  principalName?: string;
  status?: SchoolStatus;
}

export interface UpdateSchoolDTO extends Partial<CreateSchoolDTO> {}

// ==========================================
// 2. ACADEMIC YEAR MANAGEMENT (PRD Section 17)
// ==========================================

export type AcademicYearStatus = 'ACTIVE' | 'UPCOMING' | 'ARCHIVED' | 'CLOSED';

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string; // e.g. "2024-2025", "2025-2026"
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  isCurrent: boolean;
  status: AcademicYearStatus;
  termCount: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAcademicYearDTO {
  schoolId?: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  status?: AcademicYearStatus;
  termCount?: number;
  description?: string;
}

export interface UpdateAcademicYearDTO extends Partial<CreateAcademicYearDTO> {}

// ==========================================
// 3. CLASS MANAGEMENT (PRD Section 21)
// ==========================================

export type ClassLevel = 'PRE_PRIMARY' | 'PRIMARY' | 'MIDDLE' | 'SECONDARY' | 'HIGHER_SECONDARY';
export type ClassStream = 'GENERAL' | 'SCIENCE' | 'COMMERCE' | 'ARTS';

export interface ClassEntity {
  id: string;
  schoolId: string;
  name: string; // e.g., "Class 1", "Class 10"
  displayOrder: number;
  level: ClassLevel;
  stream?: ClassStream;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClassDTO {
  schoolId?: string;
  name: string;
  displayOrder?: number;
  level?: ClassLevel;
  stream?: ClassStream;
  description?: string;
}

export interface UpdateClassDTO extends Partial<CreateClassDTO> {}

// ==========================================
// 4. SECTION MANAGEMENT (PRD Section 22)
// ==========================================

export interface SectionEntity {
  id: string;
  schoolId: string;
  classId: string;
  className?: string;
  name: string; // e.g., "A", "B", "C"
  capacity: number;
  roomNumber?: string;
  classTeacherId?: string;
  classTeacherName?: string;
  status: 'ACTIVE' | 'INACTIVE';
  studentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSectionDTO {
  schoolId?: string;
  classId: string;
  name: string;
  capacity?: number;
  roomNumber?: string;
  classTeacherId?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface UpdateSectionDTO extends Partial<CreateSectionDTO> {}

// ==========================================
// 5. SUBJECT MANAGEMENT (PRD Section 23)
// ==========================================

export type SubjectType = 'CORE' | 'ELECTIVE' | 'LANGUAGE' | 'VOCATIONAL' | 'CO_CURRICULAR';

export interface SubjectEntity {
  id: string;
  schoolId: string;
  classId?: string; // Optional: specific class link or multi-class applicable
  className?: string;
  name: string; // e.g., "Mathematics", "English Literature"
  code: string; // e.g., "MATH-10", "SCI-08"
  type: SubjectType;
  periodsPerWeek: number;
  isPractical: boolean;
  credits?: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubjectDTO {
  schoolId?: string;
  classId?: string;
  name: string;
  code: string;
  type?: SubjectType;
  periodsPerWeek?: number;
  isPractical?: boolean;
  credits?: number;
  description?: string;
}

export interface UpdateSubjectDTO extends Partial<CreateSubjectDTO> {}

// ==========================================
// 6. TEACHER MANAGEMENT (PRD Section 20)
// ==========================================

export type TeacherStatus = 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'RETIRED';

export interface TeacherProfile {
  id: string;
  schoolId: string;
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  employeeId: string;
  qualification: string;
  designation: string;
  joiningDate: string;
  specializationSubjects: string[];
  experienceYears: number;
  status: TeacherStatus;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeacherDTO {
  schoolId?: string;
  userId?: string; // Existing or created account
  fullName?: string;
  email?: string;
  phone?: string;
  employeeId: string;
  qualification: string;
  designation: string;
  joiningDate: string;
  specializationSubjects?: string[];
  experienceYears?: number;
  status?: TeacherStatus;
  avatarUrl?: string;
}

export interface UpdateTeacherDTO extends Partial<CreateTeacherDTO> {}

// ==========================================
// 7. TEACHER ASSIGNMENT (PRD Section 24)
// ==========================================

export type TeacherAssignmentType = 'CLASS_TEACHER' | 'SUBJECT_TEACHER' | 'CO_CLASS_TEACHER' | 'SUBSTITUTE';

export interface TeacherAssignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  academicYearName?: string;
  teacherId: string;
  teacherName?: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  subjectId?: string;
  subjectName?: string;
  assignmentType: TeacherAssignmentType;
  weeklyPeriods?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeacherAssignmentDTO {
  schoolId?: string;
  academicYearId: string;
  teacherId: string;
  classId: string;
  sectionId: string;
  subjectId?: string;
  assignmentType: TeacherAssignmentType;
  weeklyPeriods?: number;
}

// ==========================================
// 8. STUDENT MANAGEMENT (PRD Section 18)
// ==========================================

export type StudentStatus = 'ACTIVE' | 'TRANSFERRED' | 'ALUMNI' | 'SUSPENDED';
export type StudentGender = 'MALE' | 'FEMALE' | 'OTHER';

export interface StudentProfile {
  id: string;
  schoolId: string;
  userId: string;
  fullName: string;
  email?: string;
  phone?: string;
  admissionNumber: string;
  rollNumber?: string;
  admissionDate: string;
  dateOfBirth: string;
  gender: StudentGender;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  address?: string;
  avatarUrl?: string;
  status: StudentStatus;
  // Current active enrollment cache
  currentClassId?: string;
  currentClassName?: string;
  currentSectionId?: string;
  currentSectionName?: string;
  currentAcademicYearId?: string;
  currentAcademicYearName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentDTO {
  schoolId?: string;
  userId?: string;
  fullName: string;
  email?: string;
  phone?: string;
  admissionNumber: string;
  rollNumber?: string;
  admissionDate: string;
  dateOfBirth: string;
  gender: StudentGender;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  address?: string;
  avatarUrl?: string;
  status?: StudentStatus;
  // Initial enrollment options
  academicYearId?: string;
  classId?: string;
  sectionId?: string;
}

export interface UpdateStudentDTO extends Partial<CreateStudentDTO> {}

// ==========================================
// 9. STUDENT ENROLLMENT (PRD Section 18, 44 Rule 4)
// ==========================================

export type EnrollmentStatus = 'ENROLLED' | 'PROMOTED' | 'RETAINED' | 'TRANSFERRED' | 'DROPPED';

export interface StudentEnrollment {
  id: string;
  schoolId: string;
  studentId: string;
  studentName?: string;
  admissionNumber?: string;
  academicYearId: string;
  academicYearName?: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  rollNumber?: string;
  enrollmentDate: string;
  enrollmentStatus: EnrollmentStatus;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnrollmentDTO {
  schoolId?: string;
  studentId: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  rollNumber?: string;
  enrollmentDate?: string;
  enrollmentStatus?: EnrollmentStatus;
  remarks?: string;
}

// ==========================================
// 10. PARENT MANAGEMENT & LINKING (PRD Section 19)
// ==========================================

export type ParentRelationshipType = 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'LEGAL_GUARDIAN';

export interface ParentProfile {
  id: string;
  schoolId: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  occupation?: string;
  annualIncome?: string;
  address?: string;
  alternatePhone?: string;
  linkedStudents?: ParentStudentLink[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateParentDTO {
  schoolId?: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  occupation?: string;
  annualIncome?: string;
  address?: string;
  alternatePhone?: string;
  linkedStudentIds?: string[];
}

export interface UpdateParentDTO extends Partial<CreateParentDTO> {}

export interface ParentStudentLink {
  id: string;
  schoolId: string;
  parentId: string;
  parentName?: string;
  parentEmail?: string;
  studentId: string;
  studentName?: string;
  studentAdmissionNumber?: string;
  relationship: ParentRelationshipType;
  isPrimaryContact: boolean;
  canPickup: boolean;
  receivesCommunication: boolean;
  isEmergencyContact?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParentStudentLinkDTO {
  schoolId?: string;
  parentId: string;
  studentId: string;
  relationship: ParentRelationshipType;
  isPrimaryContact?: boolean;
  canPickup?: boolean;
  receivesCommunication?: boolean;
  isEmergencyContact?: boolean;
}

// ==========================================
// 11. STRUCTURE STATISTICS & COMPOSITE DATA
// ==========================================

export interface SchoolStructureStats {
  totalSchools: number;
  totalAcademicYears: number;
  activeAcademicYearName: string;
  totalClasses: number;
  totalSections: number;
  totalSubjects: number;
  totalTeachers: number;
  totalTeacherAssignments: number;
  totalStudents: number;
  totalActiveEnrollments: number;
  totalParents: number;
  totalParentStudentLinks: number;
}

export interface SchoolHierarchyNode {
  classId: string;
  className: string;
  displayOrder: number;
  level: ClassLevel;
  sections: {
    sectionId: string;
    sectionName: string;
    capacity: number;
    studentCount: number;
    classTeacher?: {
      teacherId: string;
      teacherName: string;
    };
    subjects: {
      subjectId: string;
      subjectName: string;
      subjectCode: string;
      teacher?: {
        teacherId: string;
        teacherName: string;
      };
    }[];
  }[];
}

// ==========================================
// 12. AUTOMATED VERIFICATION TEST RUNNER
// ==========================================

export interface StructureTestStepResult {
  stepNumber: number;
  name: string;
  description: string;
  passed: boolean;
  durationMs: number;
  details: string;
  metadata?: Record<string, any>;
}

export interface StructureTestSuiteResponse {
  timestamp: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  durationMs: number;
  allPassed: boolean;
  results: StructureTestStepResult[];
}
