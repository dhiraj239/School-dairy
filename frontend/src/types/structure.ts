/**
 * @file Frontend School Structure Types
 * @module @school-diary/frontend/types/structure
 * @description Type definitions for Stage 6 School Structure Management (PRD Sections 16-26, 44, 45, 55, 82).
 */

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

export type AcademicYearStatus = 'ACTIVE' | 'UPCOMING' | 'ARCHIVED' | 'CLOSED';

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  status: AcademicYearStatus;
  termCount: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type ClassLevel = 'PRE_PRIMARY' | 'PRIMARY' | 'MIDDLE' | 'SECONDARY' | 'HIGHER_SECONDARY';
export type ClassStream = 'GENERAL' | 'SCIENCE' | 'COMMERCE' | 'ARTS';

export interface ClassEntity {
  id: string;
  schoolId: string;
  name: string;
  displayOrder: number;
  level: ClassLevel;
  stream?: ClassStream;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SectionEntity {
  id: string;
  schoolId: string;
  classId: string;
  className?: string;
  name: string;
  capacity: number;
  roomNumber?: string;
  classTeacherId?: string;
  classTeacherName?: string;
  status: 'ACTIVE' | 'INACTIVE';
  studentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type SubjectType = 'CORE' | 'ELECTIVE' | 'LANGUAGE' | 'VOCATIONAL' | 'CO_CURRICULAR';

export interface SubjectEntity {
  id: string;
  schoolId: string;
  classId?: string;
  className?: string;
  name: string;
  code: string;
  type: SubjectType;
  periodsPerWeek: number;
  isPractical: boolean;
  credits?: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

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
  currentClassId?: string;
  currentClassName?: string;
  currentSectionId?: string;
  currentSectionName?: string;
  currentAcademicYearId?: string;
  currentAcademicYearName?: string;
  createdAt: string;
  updatedAt: string;
}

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

export type ParentRelationshipType = 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'LEGAL_GUARDIAN';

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
  createdAt: string;
  updatedAt: string;
}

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
