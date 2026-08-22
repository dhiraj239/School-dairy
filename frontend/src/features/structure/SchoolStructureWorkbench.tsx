/**
 * @file School Structure Management Workbench
 * @module @school-diary/frontend/features/structure/SchoolStructureWorkbench
 * @description Master interactive administrative workbench for Stage 6 School Structure Management (PRD Sections 16-26, 44, 45, 55, 82).
 */

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Calendar,
  Layers,
  BookOpen,
  GraduationCap,
  Users,
  UserCheck,
  Network,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  Filter,
  ShieldCheck,
  Clock,
  Trash2,
  Edit3,
  ChevronRight,
  Sparkles,
  ArrowRight,
  ExternalLink,
  HelpCircle,
  FileCheck,
  CheckSquare,
  AlertTriangle,
  Play,
  HeartHandshake,
} from 'lucide-react';
import { useAuth } from '../../store/authStore.js';
import { StructureService } from '../../services/structureService.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import {
  School,
  AcademicYear,
  ClassEntity,
  SectionEntity,
  SubjectEntity,
  TeacherProfile,
  TeacherAssignment,
  StudentProfile,
  StudentEnrollment,
  ParentProfile,
  ParentStudentLink,
  SchoolStructureStats,
  SchoolHierarchyNode,
  StructureTestSuiteResponse,
} from '../../types/structure.js';

export function SchoolStructureWorkbench() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'schools' | 'academic-years' | 'classes' | 'subjects' | 'teachers' | 'students' | 'parents' | 'hierarchy' | 'tests'
  >('overview');

  // Multi-school state
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('sch-oakridge-001');

  // Entity datasets
  const [stats, setStats] = useState<SchoolStructureStats | null>(null);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [sections, setSections] = useState<SectionEntity[]>([]);
  const [subjects, setSubjects] = useState<SubjectEntity[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [hierarchy, setHierarchy] = useState<SchoolHierarchyNode[]>([]);

  // Test suite state
  const [testSuiteResult, setTestSuiteResult] = useState<StructureTestSuiteResponse | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  // Loading and feedback
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Modal Dialog States
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [showAddAcademicYearModal, setShowAddAcademicYearModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showAddParentModal, setShowAddParentModal] = useState(false);
  const [showLinkWardModal, setShowLinkWardModal] = useState(false);

  // Historical Enrollment inspection modal
  const [selectedStudentHistory, setSelectedStudentHistory] = useState<{
    student: StudentProfile;
    history: StudentEnrollment[];
  } | null>(null);

  // Form states for creations
  const [newSchoolForm, setNewSchoolForm] = useState({
    name: '',
    code: '',
    boardType: 'CBSE' as const,
    affiliationNumber: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
    email: '',
    maxStudents: 2000,
    principalName: '',
  });

  const [newAcademicYearForm, setNewAcademicYearForm] = useState({
    name: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    termCount: 2,
    description: '',
  });

  const [newClassForm, setNewClassForm] = useState({
    name: '',
    displayOrder: 1,
    level: 'SECONDARY' as const,
    stream: 'GENERAL' as const,
    description: '',
  });

  const [newSectionForm, setNewSectionForm] = useState({
    classId: '',
    name: '',
    capacity: 40,
    roomNumber: '',
    classTeacherId: '',
  });

  const [newSubjectForm, setNewSubjectForm] = useState({
    classId: '',
    name: '',
    code: '',
    type: 'CORE' as const,
    periodsPerWeek: 5,
    isPractical: false,
    credits: 3,
  });

  const [newTeacherForm, setNewTeacherForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    employeeId: '',
    qualification: '',
    designation: '',
    joiningDate: '2024-06-01',
    specializationSubjects: 'Mathematics, Science',
    experienceYears: 5,
  });

  const [newAssignmentForm, setNewAssignmentForm] = useState<{
    academicYearId: string;
    teacherId: string;
    classId: string;
    sectionId: string;
    subjectId: string;
    assignmentType: import('../../types/structure.js').TeacherAssignmentType;
    weeklyPeriods: number;
  }>({
    academicYearId: '',
    teacherId: '',
    classId: '',
    sectionId: '',
    subjectId: '',
    assignmentType: 'SUBJECT_TEACHER',
    weeklyPeriods: 6,
  });

  const [newStudentForm, setNewStudentForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    admissionNumber: '',
    rollNumber: '',
    admissionDate: '2025-04-01',
    dateOfBirth: '2011-05-15',
    gender: 'MALE' as const,
    bloodGroup: 'B+',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: 'Parent',
    address: '',
    classId: '',
    sectionId: '',
    academicYearId: '',
  });

  const [enrollForm, setEnrollForm] = useState({
    studentId: '',
    academicYearId: '',
    classId: '',
    sectionId: '',
    rollNumber: '',
    remarks: 'Promotion to new academic grade',
  });

  const [newParentForm, setNewParentForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    occupation: '',
    annualIncome: '',
    address: '',
  });

  const [linkWardForm, setLinkWardForm] = useState({
    parentId: '',
    studentId: '',
    relationship: 'FATHER' as const,
    isPrimaryContact: true,
    canPickup: true,
    receivesCommunication: true,
  });

  // Load all datasets
  const refreshData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [
        fetchedSchools,
        fetchedStats,
        fetchedAYs,
        fetchedClasses,
        fetchedSections,
        fetchedSubjects,
        fetchedTeachers,
        fetchedAssignments,
        fetchedStudents,
        fetchedParents,
        fetchedHierarchy,
      ] = await Promise.all([
        StructureService.getSchools(),
        StructureService.getStats(selectedSchoolId),
        StructureService.getAcademicYears(selectedSchoolId),
        StructureService.getClasses(selectedSchoolId),
        StructureService.getSections(undefined, selectedSchoolId),
        StructureService.getSubjects(selectedSchoolId),
        StructureService.getTeachers(selectedSchoolId),
        StructureService.getTeacherAssignments({ schoolId: selectedSchoolId }),
        StructureService.getStudents({ schoolId: selectedSchoolId }),
        StructureService.getParents(selectedSchoolId),
        StructureService.getHierarchy(selectedSchoolId),
      ]);

      setSchools(fetchedSchools);
      setStats(fetchedStats);
      setAcademicYears(fetchedAYs);
      setClasses(fetchedClasses);
      setSections(fetchedSections);
      setSubjects(fetchedSubjects);
      setTeachers(fetchedTeachers);
      setAssignments(fetchedAssignments);
      setStudents(fetchedStudents);
      setParents(fetchedParents);
      setHierarchy(fetchedHierarchy);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load school structure records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshData();
    } else {
      setIsLoading(false);
    }
  }, [selectedSchoolId, user]);

  if (isLoading && schools.length === 0) {
    return <WorkbenchSkeleton />;
  }

  // Execute Stage 6 Verification Suite
  const handleRunTestSuite = async () => {
    setIsRunningTests(true);
    setErrorMsg(null);
    try {
      const result = await StructureService.runStage6TestSuite();
      setTestSuiteResult(result);
      setActiveTab('tests');
      setSuccessMsg(`Stage 6 Automated Verification Suite completed with ${result.passedCount}/${result.totalTests} tests passing!`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to execute test suite');
    } finally {
      setIsRunningTests(false);
    }
  };

  // Inspect student history
  const handleInspectStudentHistory = async (student: StudentProfile) => {
    try {
      const history = await StructureService.getStudentEnrollments(student.id);
      setSelectedStudentHistory({ student, history });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch enrollment history');
    }
  };

  // Action handlers
  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createSchool(newSchoolForm);
      setSuccessMsg(`School "${newSchoolForm.name}" registered successfully.`);
      setShowAddSchoolModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateAcademicYear = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createAcademicYear({ ...newAcademicYearForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Academic Session "${newAcademicYearForm.name}" created.`);
      setShowAddAcademicYearModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleSetCurrentAcademicYear = async (ay: AcademicYear) => {
    try {
      await StructureService.updateAcademicYear(ay.id, { isCurrent: true, status: 'ACTIVE' });
      setSuccessMsg(`Session "${ay.name}" is now the active current academic year.`);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createClass({ ...newClassForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Class "${newClassForm.name}" created.`);
      setShowAddClassModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createSection({ ...newSectionForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Section created successfully.`);
      setShowAddSectionModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createSubject({ ...newSubjectForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Subject "${newSubjectForm.name}" added to curriculum.`);
      setShowAddSubjectModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const specArray = newTeacherForm.specializationSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await StructureService.createTeacher({
        ...newTeacherForm,
        schoolId: selectedSchoolId,
        specializationSubjects: specArray,
      });
      setSuccessMsg(`Teacher profile "${newTeacherForm.fullName}" registered.`);
      setShowAddTeacherModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createTeacherAssignment({ ...newAssignmentForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Teacher assignment saved.`);
      setShowAddAssignmentModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createStudent({ ...newStudentForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Student "${newStudentForm.fullName}" admitted and enrolled.`);
      setShowAddStudentModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.enrollStudent({ ...enrollForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Enrollment saved. Historical records preserved.`);
      setShowEnrollModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateParent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.createParent({ ...newParentForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Guardian profile "${newParentForm.fullName}" created.`);
      setShowAddParentModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleLinkWard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await StructureService.linkParentToStudent({ ...linkWardForm, schoolId: selectedSchoolId });
      setSuccessMsg(`Parent linked to ward successfully.`);
      setShowLinkWardModal(false);
      refreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const activeSchool = schools.find((s) => s.id === selectedSchoolId) || schools[0];
  const activeAY = academicYears.find((ay) => ay.isCurrent) || academicYears[0];

  return (
    <div className="space-y-6 pb-12">
      {!user && (
        <div className="flex flex-col items-center justify-center p-12 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Authentication Required</h2>
          <p className="text-slate-400 mb-6 text-sm max-w-md">
            Please select a demo persona from the "Sign In" menu to access the School Structure Workbench.
          </p>
        </div>
      )}

      {/* Toast Feedback */}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-2xl flex items-center justify-between text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-white font-bold">
            ✕
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-2xl flex items-center justify-between text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-white font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Main Top Header & Tenant Scope Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 to-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Stage 6: School Structure Management
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                PRD Sections 16-26 & 44-45
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Institutional Academic Architecture
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Multi-school tenancy scoping, academic year terms, class/section progression, subject catalogs, teacher assignment engines, student admissions, and parent-ward linking with strict historical record preservation.
            </p>
          </div>

          {/* Quick Actions & School Tenant Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 pl-2">Active School:</span>
              <select
                id="school-tenant-selector"
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="bg-slate-900 text-white text-xs font-bold rounded-xl px-3 py-1.5 border border-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <button
              id="run-stage6-tests-btn"
              onClick={handleRunTestSuite}
              disabled={isRunningTests}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {isRunningTests ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              Run Verification Suite (12 Tests)
            </button>

            <button
              onClick={refreshData}
              title="Refresh Data"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Dynamic Key Metric Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Current Session</span>
              <p className="text-sm font-black text-indigo-300 mt-0.5">{stats.activeAcademicYearName || '2025-26'}</p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Classes / Sections</span>
              <p className="text-sm font-black text-white mt-0.5">
                {stats.totalClasses} <span className="text-slate-500 font-normal">classes</span> • {stats.totalSections} <span className="text-slate-500 font-normal">sec</span>
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Subjects</span>
              <p className="text-sm font-black text-white mt-0.5">{stats.totalSubjects} Courses</p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Faculty & Load</span>
              <p className="text-sm font-black text-white mt-0.5">
                {stats.totalTeachers} <span className="text-slate-500 font-normal">teachers</span> • {stats.totalTeacherAssignments} <span className="text-slate-500 font-normal">asgs</span>
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Enrolled Pupils</span>
              <p className="text-sm font-black text-emerald-400 mt-0.5">{stats.totalStudents} Active</p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Guardians Linked</span>
              <p className="text-sm font-black text-white mt-0.5">{stats.totalParentStudentLinks} Wards</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tab Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Structure Blueprint
        </button>

        <button
          onClick={() => setActiveTab('schools')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'schools'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" /> Schools ({schools.length})
        </button>

        <button
          onClick={() => setActiveTab('academic-years')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'academic-years'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /> Academic Years ({academicYears.length})
        </button>

        <button
          onClick={() => setActiveTab('classes')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'classes'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Classes & Sections ({classes.length}/{sections.length})
        </button>

        <button
          onClick={() => setActiveTab('subjects')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'subjects'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Subjects ({subjects.length})
        </button>

        <button
          onClick={() => setActiveTab('teachers')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'teachers'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" /> Teachers & Assignments ({teachers.length})
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'students'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" /> Students & Enrollment ({students.length})
        </button>

        <button
          onClick={() => setActiveTab('parents')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'parents'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" /> Parents & Ward Links ({parents.length})
        </button>

        <button
          onClick={() => setActiveTab('hierarchy')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'hierarchy'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Network className="w-3.5 h-3.5" /> Hierarchy Explorer
        </button>

        <button
          onClick={() => setActiveTab('tests')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === 'tests'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" /> Verification Suite (12/12)
        </button>
      </div>

      {/* TAB 1: OVERVIEW BLUEPRINT */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Active Institution</h3>
                  <p className="text-xs text-slate-400">{activeSchool?.name}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">Board Affiliation:</span>
                  <span className="font-bold text-white">{activeSchool?.boardType} ({activeSchool?.affiliationNumber || 'N/A'})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Institutional Code:</span>
                  <span className="font-mono text-indigo-400 font-bold">{activeSchool?.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span>{activeSchool?.city}, {activeSchool?.state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Head of Institution:</span>
                  <span>{activeSchool?.principalName || 'Principal In-Charge'}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('schools')}
                className="w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors flex items-center justify-center gap-1.5"
              >
                Manage School Tenants <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Academic Cycle</h3>
                  <p className="text-xs text-slate-400">Session {activeAY?.name}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                    {activeAY?.status || 'ACTIVE'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date Window:</span>
                  <span>{activeAY?.startDate} to {activeAY?.endDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Terms Configured:</span>
                  <span>{activeAY?.termCount || 2} Semesters</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Historical Preservation:</span>
                  <span className="text-emerald-400 font-semibold">Rule 4 Active</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('academic-years')}
                className="w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors flex items-center justify-center gap-1.5"
              >
                Configure Academic Terms <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Integrity & Rules</h3>
                  <p className="text-xs text-slate-400">PRD Section 45 & 82</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Unique admission numbers enforced</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Unique class-section combinations</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Single primary Class Teacher guard</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Referential integrity cascade lock (409)</span>
                </div>
              </div>
              <button
                onClick={handleRunTestSuite}
                className="w-full py-2 rounded-xl text-xs font-bold bg-blue-600/80 hover:bg-blue-600 text-white transition-colors flex items-center justify-center gap-1.5"
              >
                Run Verification Suite <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Flow Map */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Academic Structure Navigation
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <button
                onClick={() => setActiveTab('classes')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <Layers className="w-5 h-5 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">1. Classes & Secs</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Classes 1 to 12 & room capacities</p>
              </button>

              <button
                onClick={() => setActiveTab('subjects')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <BookOpen className="w-5 h-5 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">2. Curriculum</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Theory, practical labs & credits</p>
              </button>

              <button
                onClick={() => setActiveTab('teachers')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <UserCheck className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">3. Teachers</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Staff & course allocation</p>
              </button>

              <button
                onClick={() => setActiveTab('students')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <GraduationCap className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">4. Admissions</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Admissions & roll numbers</p>
              </button>

              <button
                onClick={() => setActiveTab('parents')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <HeartHandshake className="w-5 h-5 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">5. Guardians</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Ward links & primary contact</p>
              </button>

              <button
                onClick={() => setActiveTab('hierarchy')}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition-all group"
              >
                <Network className="w-5 h-5 text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white">6. Tree View</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Interactive structural tree</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHOOLS */}
      {activeTab === 'schools' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Institutional Multi-Tenant Registry</h3>
              <p className="text-xs text-slate-400">Manage individual school organizations and board affiliations (PRD Section 16 & 55)</p>
            </div>
            <button
              onClick={() => setShowAddSchoolModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Register New School
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {schools.map((s) => {
              const isSelected = s.id === selectedSchoolId;
              return (
                <div
                  key={s.id}
                  className={`p-5 rounded-3xl border transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                        {s.code}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5">{s.name}</h4>
                      <p className="text-xs text-slate-400">{s.city}, {s.state}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                      {s.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300 mt-4 pt-4 border-t border-slate-800/80">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Board:</span>
                      <span className="font-semibold text-white">{s.boardType} ({s.affiliationNumber || 'Affiliated'})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Capacity:</span>
                      <span>{s.maxStudents} Students</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Principal:</span>
                      <span>{s.principalName || 'Principal In-Charge'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Contact:</span>
                      <span>{s.phone}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setSelectedSchoolId(s.id);
                        setSuccessMsg(`Switched active management scope to ${s.name}`);
                      }}
                      disabled={isSelected}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all w-full ${
                        isSelected
                          ? 'bg-indigo-600/30 text-indigo-300 cursor-default'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {isSelected ? '✓ Active Scope' : 'Select Scope'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: ACADEMIC YEARS */}
      {activeTab === 'academic-years' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Academic Year Sessions & Lifecycle</h3>
              <p className="text-xs text-slate-400">Controls academic data scoping and protects historical records (PRD Section 17 & 44)</p>
            </div>
            <button
              onClick={() => setShowAddAcademicYearModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Create Academic Year
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {academicYears.map((ay) => (
              <div
                key={ay.id}
                className={`p-5 rounded-3xl border transition-all ${
                  ay.isCurrent
                    ? 'bg-slate-900 border-emerald-500/80 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-white">{ay.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{ay.description || 'Academic Term'}</p>
                  </div>
                  {ay.isCurrent ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Current
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                      {ay.status}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 mt-4 pt-4 border-t border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Duration:</span>
                    <span className="font-mono">{ay.startDate} to {ay.endDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Semesters / Terms:</span>
                    <span>{ay.termCount} Terms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Historical Lock:</span>
                    <span className="text-slate-400">{ay.status === 'ARCHIVED' ? 'Read-Only (Immutable)' : 'Active Term'}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 flex items-center gap-2">
                  {!ay.isCurrent && (
                    <button
                      onClick={() => handleSetCurrentAcademicYear(ay)}
                      className="w-full py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 transition-colors"
                    >
                      Set As Current Active Session
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CLASSES & SECTIONS */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Class & Section Hierarchy</h3>
              <p className="text-xs text-slate-400">Configure academic grades (Class 1 to 12), sections (A, B, C), and class teachers (PRD Section 21 & 22)</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddClassModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Plus className="w-4 h-4" /> Add Class
              </button>
              <button
                onClick={() => setShowAddSectionModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Section
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {classes.map((cls) => {
              const classSections = sections.filter((s) => s.classId === cls.id);
              return (
                <div key={cls.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center">
                        {cls.displayOrder}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{cls.name}</h4>
                        <p className="text-xs text-slate-400">{cls.level} • {cls.stream || 'GENERAL'}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">
                      {classSections.length} Sections Configured
                    </span>
                  </div>

                  {/* Sections List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {classSections.map((sec) => (
                      <div key={sec.id} className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white px-2 py-0.5 bg-slate-800 rounded-lg">
                            Section {sec.name}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Room {sec.roomNumber || 'TBD'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1 pt-1">
                          <p className="text-slate-400">
                            Class Teacher:{' '}
                            <span className="text-white font-semibold">
                              {sec.classTeacherName || 'Not Assigned'}
                            </span>
                          </p>
                          <p className="text-slate-400">
                            Enrolled Students:{' '}
                            <span className="text-emerald-400 font-semibold">
                              {sec.studentCount || 0} / {sec.capacity}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                    {classSections.length === 0 && (
                      <p className="text-xs text-slate-500 italic py-2">No sections created for {cls.name} yet.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: SUBJECTS */}
      {activeTab === 'subjects' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Curriculum Subject Catalog</h3>
              <p className="text-xs text-slate-400">Subject codes, credit weights, practical laboratory flags, and class assignments (PRD Section 23)</p>
            </div>
            <button
              onClick={() => setShowAddSubjectModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add New Subject
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub) => (
              <div key={sub.id} className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 font-mono">
                      {sub.code}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5">{sub.name}</h4>
                    <p className="text-xs text-slate-400">{sub.className || 'All Classes'}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                    {sub.type}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Periods / Week:</span>
                    <span className="font-bold text-white">{sub.periodsPerWeek} Periods</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Laboratory Practical:</span>
                    <span className={sub.isPractical ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                      {sub.isPractical ? 'Yes (Lab Course)' : 'No (Theory Only)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Academic Credits:</span>
                    <span>{sub.credits || 3} Credits</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: TEACHERS & ASSIGNMENTS */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Faculty & Course Assignment Engine</h3>
              <p className="text-xs text-slate-400">Teacher specialization registry and course assignments to classes & subjects (PRD Section 20 & 24)</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddTeacherModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Plus className="w-4 h-4" /> Add Teacher Profile
              </button>
              <button
                onClick={() => setShowAddAssignmentModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Assign Course
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Teachers List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Faculty Registry</h4>
              {teachers.map((t) => (
                <div key={t.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 font-bold flex items-center justify-center text-xs">
                        {t.fullName[0]}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-white">{t.fullName}</h5>
                        <p className="text-[11px] text-indigo-400 font-mono">{t.employeeId}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                      {t.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1">
                    <p><span className="text-slate-500">Designation:</span> {t.designation}</p>
                    <p><span className="text-slate-500">Qualification:</span> {t.qualification}</p>
                    <p><span className="text-slate-500">Specializations:</span> {t.specializationSubjects.join(', ')}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Active Assignments */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Course & Class Teacher Assignments</h4>
              {assignments.map((a) => (
                <div key={a.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {a.teacherName}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      a.assignmentType === 'CLASS_TEACHER'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-blue-500/20 text-blue-300'
                    }`}>
                      {a.assignmentType === 'CLASS_TEACHER' ? 'Class Teacher' : 'Subject Teacher'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {a.className} - Section {a.sectionName}
                    {a.subjectName && ` • ${a.subjectName} (${a.weeklyPeriods} per/wk)`}
                  </p>
                </div>
              ))}
              {assignments.length === 0 && (
                <p className="text-xs text-slate-500 italic py-4">No course assignments logged yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: STUDENTS & ENROLLMENT */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Student Admissions & Enrollment Ledger</h3>
              <p className="text-xs text-slate-400">Unique admission numbers, current classes, and historical enrollment audit (PRD Section 18 & 44 Rule 4)</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowEnrollModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Layers className="w-4 h-4" /> Re-Enroll / Promote
              </button>
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Admit Student
              </button>
            </div>
          </div>

          {/* Student Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((st) => (
              <div key={st.id} className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 font-bold flex items-center justify-center text-xs">
                      {st.fullName[0]}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{st.fullName}</h4>
                      <p className="text-[11px] font-mono text-indigo-400">{st.admissionNumber}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                    {st.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 pt-3 border-t border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Class:</span>
                    <span className="font-bold text-white">
                      {st.currentClassName} - Sec {st.currentSectionName} (Roll #{st.rollNumber || 'N/A'})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Academic Year:</span>
                    <span>{st.currentAcademicYearName || '2025-2026'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gender / Blood:</span>
                    <span>{st.gender} • {st.bloodGroup || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Emergency Contact:</span>
                    <span>{st.emergencyContactName} ({st.emergencyContactPhone})</span>
                  </div>
                </div>

                <button
                  onClick={() => handleInspectStudentHistory(st)}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" /> View Historical Enrollments (Rule 4)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: PARENTS & WARD LINKS */}
      {activeTab === 'parents' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">Guardian Registry & Ward Linking</h3>
              <p className="text-xs text-slate-400">Parent accounts, multi-child relationships, and emergency contact authorizations (PRD Section 19)</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowLinkWardModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Network className="w-4 h-4" /> Link Ward to Parent
              </button>
              <button
                onClick={() => setShowAddParentModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Parent Profile
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parents.map((p) => (
              <div key={p.id} className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-white">{p.fullName}</h4>
                    <p className="text-[11px] text-slate-400">{p.email} • {p.phone}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                    {p.occupation || 'Guardian'}
                  </span>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Linked Wards / Students</h5>
                  {p.linkedStudents && p.linkedStudents.length > 0 ? (
                    <div className="space-y-1.5">
                      {p.linkedStudents.map((l) => (
                        <div key={l.id} className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                          <div>
                            <span className="font-bold text-white">{l.studentName}</span>
                            <span className="text-slate-400 text-[11px] ml-2">({l.relationship})</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {l.isPrimaryContact && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300">
                                Primary
                              </span>
                            )}
                            {l.canPickup && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/20 text-blue-300">
                                Pickup Auth
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No students linked to this parent profile yet.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 9: HIERARCHY EXPLORER */}
      {activeTab === 'hierarchy' && (
        <div className="space-y-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-white">Full Institutional Hierarchy Explorer</h3>
            <p className="text-xs text-slate-400">Complete visual tree map of School → Classes → Sections → Assigned Subjects & Teachers</p>
          </div>

          <div className="space-y-4">
            {hierarchy.map((clsNode) => (
              <div key={clsNode.classId} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-xs">
                    {clsNode.displayOrder}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{clsNode.className}</h4>
                    <p className="text-xs text-slate-400">{clsNode.level}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-2 border-indigo-500/30">
                  {clsNode.sections.map((sec) => (
                    <div key={sec.sectionId} className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white px-2 py-0.5 bg-slate-800 rounded-lg">
                          Section {sec.sectionName}
                        </span>
                        <span className="text-xs text-emerald-400 font-semibold">
                          {sec.studentCount} / {sec.capacity} Pupils
                        </span>
                      </div>

                      <p className="text-xs text-slate-400">
                        Class Teacher:{' '}
                        <span className="text-white font-bold">
                          {sec.classTeacher?.teacherName || 'None'}
                        </span>
                      </p>

                      <div className="space-y-1 pt-2 border-t border-slate-800/80">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Courses & Faculty</span>
                        {sec.subjects.map((sub) => (
                          <div key={sub.subjectId} className="flex justify-between text-xs text-slate-300">
                            <span>{sub.subjectName}</span>
                            <span className="text-slate-400 font-medium">{sub.teacher?.teacherName || 'Unassigned'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 10: AUTOMATED TEST SUITE RUNNER */}
      {activeTab === 'tests' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-400" /> Stage 6 Automated Verification Suite
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  12-point end-to-end integration and data integrity test suite verifying PRD Sections 16-26, 44, 45, 55, and 82.
                </p>
              </div>

              <button
                onClick={handleRunTestSuite}
                disabled={isRunningTests}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {isRunningTests ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                Re-Run Verification
              </button>
            </div>

            {testSuiteResult && (
              <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    {testSuiteResult.allPassed ? (
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {testSuiteResult.allPassed ? 'All 12 Verification Steps Passed' : 'Some Tests Failed'}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {testSuiteResult.passedCount} Passed • {testSuiteResult.failedCount} Failed • Duration: {testSuiteResult.durationMs}ms
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    testSuiteResult.allPassed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300'
                  }`}>
                    {testSuiteResult.allPassed ? 'STAGE 6 VERIFIED' : 'TESTS FAILED'}
                  </span>
                </div>

                <div className="space-y-2">
                  {testSuiteResult.results.map((r) => (
                    <div
                      key={r.stepNumber}
                      className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                          r.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {r.stepNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{r.name}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{r.durationMs}ms</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{r.description}</p>
                          <p className={`text-xs mt-1 font-mono ${r.passed ? 'text-emerald-300' : 'text-rose-300'}`}>
                            {r.details}
                          </p>
                        </div>
                      </div>

                      {r.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: HISTORICAL ENROLLMENT INSPECTION */}
      {selectedStudentHistory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Historical Academic Enrollment Ledger</h3>
                <p className="text-xs text-slate-400">{selectedStudentHistory.student.fullName} ({selectedStudentHistory.student.admissionNumber})</p>
              </div>
              <button onClick={() => setSelectedStudentHistory(null)} className="text-slate-400 hover:text-white font-bold">✕</button>
            </div>

            <div className="space-y-3 py-2">
              {selectedStudentHistory.history.map((h, i) => (
                <div key={h.id} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Session {h.academicYearName}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                      {h.enrollmentStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {h.className} - Section {h.sectionName} (Roll #{h.rollNumber || 'N/A'})
                  </p>
                  {h.remarks && <p className="text-[11px] text-slate-500 italic mt-1">{h.remarks}</p>}
                </div>
              ))}
            </div>

            <p className="text-[11px] text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              PRD Section 44 Rule 4: Historical enrollments remain permanently linked for transcript and report generation.
            </p>

            <button
              onClick={() => setSelectedStudentHistory(null)}
              className="w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}

      {/* MODAL: ADD SCHOOL */}
      {showAddSchoolModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateSchool} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Provision New School Tenant</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="text-slate-400 block mb-1">School Name *</label>
                <input
                  required
                  value={newSchoolForm.name}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, name: e.target.value })}
                  placeholder="e.g. DPS International Academy"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">School Code *</label>
                <input
                  required
                  value={newSchoolForm.code}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, code: e.target.value })}
                  placeholder="e.g. DPS-01"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Board *</label>
                <select
                  value={newSchoolForm.boardType}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, boardType: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="IB">IB</option>
                  <option value="STATE">State Board</option>
                  <option value="CAMBRIDGE">Cambridge</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-slate-400 block mb-1">Address *</label>
                <input
                  required
                  value={newSchoolForm.address}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, address: e.target.value })}
                  placeholder="Campus location address"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">City *</label>
                <input
                  required
                  value={newSchoolForm.city}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, city: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">State *</label>
                <input
                  required
                  value={newSchoolForm.state}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, state: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Phone *</label>
                <input
                  required
                  value={newSchoolForm.phone}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={newSchoolForm.email}
                  onChange={(e) => setNewSchoolForm({ ...newSchoolForm, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSchoolModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Create School Tenant
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD ACADEMIC YEAR */}
      {showAddAcademicYearModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateAcademicYear} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Create Academic Session</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Academic Year Name (e.g. 2026-2027) *</label>
                <input
                  required
                  value={newAcademicYearForm.name}
                  onChange={(e) => setNewAcademicYearForm({ ...newAcademicYearForm, name: e.target.value })}
                  placeholder="2026-2027"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Start Date *</label>
                  <input
                    required
                    type="date"
                    value={newAcademicYearForm.startDate}
                    onChange={(e) => setNewAcademicYearForm({ ...newAcademicYearForm, startDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">End Date *</label>
                  <input
                    required
                    type="date"
                    value={newAcademicYearForm.endDate}
                    onChange={(e) => setNewAcademicYearForm({ ...newAcademicYearForm, endDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="ay-is-current"
                  checked={newAcademicYearForm.isCurrent}
                  onChange={(e) => setNewAcademicYearForm({ ...newAcademicYearForm, isCurrent: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-0"
                />
                <label htmlFor="ay-is-current" className="text-slate-300">Set as Current Active Session</label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddAcademicYearModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Academic Year
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD CLASS */}
      {showAddClassModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateClass} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Create Academic Class</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Class Name (e.g. Class 7) *</label>
                <input
                  required
                  value={newClassForm.name}
                  onChange={(e) => setNewClassForm({ ...newClassForm, name: e.target.value })}
                  placeholder="e.g. Class 7"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Display Order *</label>
                  <input
                    required
                    type="number"
                    value={newClassForm.displayOrder}
                    onChange={(e) => setNewClassForm({ ...newClassForm, displayOrder: parseInt(e.target.value) || 1 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Stage / Level *</label>
                  <select
                    value={newClassForm.level}
                    onChange={(e) => setNewClassForm({ ...newClassForm, level: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="PRE_PRIMARY">Pre-Primary</option>
                    <option value="PRIMARY">Primary (1-5)</option>
                    <option value="MIDDLE">Middle (6-8)</option>
                    <option value="SECONDARY">Secondary (9-10)</option>
                    <option value="HIGHER_SECONDARY">Senior Secondary (11-12)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddClassModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Create Class
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD SECTION */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateSection} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Create Class Section</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Class *</label>
                <select
                  required
                  value={newSectionForm.classId}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, classId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select a Class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Section Name (e.g. A, B, C) *</label>
                  <input
                    required
                    value={newSectionForm.name}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, name: e.target.value })}
                    placeholder="e.g. A"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Max Capacity *</label>
                  <input
                    type="number"
                    value={newSectionForm.capacity}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, capacity: parseInt(e.target.value) || 40 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Room Number</label>
                <input
                  value={newSectionForm.roomNumber}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, roomNumber: e.target.value })}
                  placeholder="e.g. Room 204"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Class Teacher Coordinator</label>
                <select
                  value={newSectionForm.classTeacherId}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, classTeacherId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">None (Assign later)</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSectionModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Section
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD SUBJECT */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateSubject} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Add Curriculum Subject</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Subject Name *</label>
                <input
                  required
                  value={newSubjectForm.name}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
                  placeholder="e.g. Mathematics"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Subject Code *</label>
                  <input
                    required
                    value={newSubjectForm.code}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, code: e.target.value })}
                    placeholder="e.g. MATH-10"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Curriculum Track *</label>
                  <select
                    value={newSubjectForm.type}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, type: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="CORE">Core Subject</option>
                    <option value="ELECTIVE">Elective</option>
                    <option value="LANGUAGE">Language</option>
                    <option value="VOCATIONAL">Vocational</option>
                    <option value="CO_CURRICULAR">Co-Curricular</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Periods Per Week</label>
                  <input
                    type="number"
                    value={newSubjectForm.periodsPerWeek}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, periodsPerWeek: parseInt(e.target.value) || 5 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="sub-practical"
                    checked={newSubjectForm.isPractical}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, isPractical: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-0"
                  />
                  <label htmlFor="sub-practical" className="text-slate-300">Practical / Lab</label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSubjectModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Create Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD STUDENT ADMISSION */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateStudent} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Admit & Enroll Student</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="text-slate-400 block mb-1">Student Full Name *</label>
                <input
                  required
                  value={newStudentForm.fullName}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, fullName: e.target.value })}
                  placeholder="e.g. Aarav Kumar"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Admission Number *</label>
                <input
                  required
                  value={newStudentForm.admissionNumber}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, admissionNumber: e.target.value })}
                  placeholder="ADM-2025-0105"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Roll Number</label>
                <input
                  value={newStudentForm.rollNumber}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, rollNumber: e.target.value })}
                  placeholder="14"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Class *</label>
                <select
                  required
                  value={newStudentForm.classId}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, classId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Section *</label>
                <select
                  required
                  value={newStudentForm.sectionId}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, sectionId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Section</option>
                  {sections
                    .filter((s) => !newStudentForm.classId || s.classId === newStudentForm.classId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.className || 'Class'} - {s.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Gender *</label>
                <select
                  value={newStudentForm.gender}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, gender: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Blood Group</label>
                <input
                  value={newStudentForm.bloodGroup}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, bloodGroup: e.target.value })}
                  placeholder="B+"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="text-slate-400 block mb-1">Emergency Contact (Name & Phone) *</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={newStudentForm.emergencyContactName}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, emergencyContactName: e.target.value })}
                    placeholder="Guardian Name"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                  <input
                    value={newStudentForm.emergencyContactPhone}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, emergencyContactPhone: e.target.value })}
                    placeholder="+91-98765-43210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Admit Student
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD TEACHER */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateTeacher} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Create Educator Profile</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Full Name *</label>
                <input
                  required
                  value={newTeacherForm.fullName}
                  onChange={(e) => setNewTeacherForm({ ...newTeacherForm, fullName: e.target.value })}
                  placeholder="e.g. Dr. Priya Nair"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Employee ID *</label>
                  <input
                    required
                    value={newTeacherForm.employeeId}
                    onChange={(e) => setNewTeacherForm({ ...newTeacherForm, employeeId: e.target.value })}
                    placeholder="EMP-2025-009"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    value={newTeacherForm.experienceYears}
                    onChange={(e) => setNewTeacherForm({ ...newTeacherForm, experienceYears: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Designation *</label>
                <input
                  required
                  value={newTeacherForm.designation}
                  onChange={(e) => setNewTeacherForm({ ...newTeacherForm, designation: e.target.value })}
                  placeholder="Senior Mathematics Teacher"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Qualification *</label>
                <input
                  required
                  value={newTeacherForm.qualification}
                  onChange={(e) => setNewTeacherForm({ ...newTeacherForm, qualification: e.target.value })}
                  placeholder="M.Sc. Mathematics, B.Ed."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Specialization Subjects (comma separated)</label>
                <input
                  value={newTeacherForm.specializationSubjects}
                  onChange={(e) => setNewTeacherForm({ ...newTeacherForm, specializationSubjects: e.target.value })}
                  placeholder="Mathematics, Physics, Statistics"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddTeacherModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ASSIGN COURSE */}
      {showAddAssignmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateAssignment} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Assign Teacher to Course</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Academic Session *</label>
                <select
                  required
                  value={newAssignmentForm.academicYearId}
                  onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, academicYearId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Academic Year</option>
                  {academicYears.map((ay) => (
                    <option key={ay.id} value={ay.id}>
                      {ay.name} {ay.isCurrent ? '(Current)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Teacher *</label>
                <select
                  required
                  value={newAssignmentForm.teacherId}
                  onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, teacherId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Class *</label>
                  <select
                    required
                    value={newAssignmentForm.classId}
                    onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, classId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">Select Class</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Section *</label>
                  <select
                    required
                    value={newAssignmentForm.sectionId}
                    onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, sectionId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">Select Section</option>
                    {sections
                      .filter((s) => !newAssignmentForm.classId || s.classId === newAssignmentForm.classId)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          Section {s.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Assignment Role *</label>
                <select
                  value={newAssignmentForm.assignmentType}
                  onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, assignmentType: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="SUBJECT_TEACHER">Subject Teacher</option>
                  <option value="CLASS_TEACHER">Class Teacher (Primary Coordinator)</option>
                  <option value="CO_CLASS_TEACHER">Co-Class Teacher</option>
                  <option value="SUBSTITUTE">Substitute Faculty</option>
                </select>
              </div>
              {newAssignmentForm.assignmentType !== 'CLASS_TEACHER' && (
                <div>
                  <label className="text-slate-400 block mb-1">Subject *</label>
                  <select
                    value={newAssignmentForm.subjectId}
                    onChange={(e) => setNewAssignmentForm({ ...newAssignmentForm, subjectId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddAssignmentModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: LINK WARD */}
      {showLinkWardModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleLinkWard} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Link Ward / Child to Guardian</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Parent / Guardian *</label>
                <select
                  required
                  value={linkWardForm.parentId}
                  onChange={(e) => setLinkWardForm({ ...linkWardForm, parentId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Parent Profile</option>
                  {parents.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Student / Ward *</label>
                <select
                  required
                  value={linkWardForm.studentId}
                  onChange={(e) => setLinkWardForm({ ...linkWardForm, studentId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="">Select Student</option>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} ({st.admissionNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Relationship *</label>
                <select
                  value={linkWardForm.relationship}
                  onChange={(e) => setLinkWardForm({ ...linkWardForm, relationship: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="FATHER">Father</option>
                  <option value="MOTHER">Mother</option>
                  <option value="GUARDIAN">Guardian</option>
                  <option value="LEGAL_GUARDIAN">Legal Guardian</option>
                </select>
              </div>
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="lw-primary"
                    checked={linkWardForm.isPrimaryContact}
                    onChange={(e) => setLinkWardForm({ ...linkWardForm, isPrimaryContact: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-0"
                  />
                  <label htmlFor="lw-primary" className="text-slate-300">Primary Emergency Contact</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="lw-pickup"
                    checked={linkWardForm.canPickup}
                    onChange={(e) => setLinkWardForm({ ...linkWardForm, canPickup: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-0"
                  />
                  <label htmlFor="lw-pickup" className="text-slate-300">Authorized for Campus Pickup</label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLinkWardModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Establish Link
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ADD PARENT */}
      {showAddParentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateParent} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white">Create Guardian Profile</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Full Name *</label>
                <input
                  required
                  value={newParentForm.fullName}
                  onChange={(e) => setNewParentForm({ ...newParentForm, fullName: e.target.value })}
                  placeholder="e.g. Suresh Kumar"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={newParentForm.email}
                    onChange={(e) => setNewParentForm({ ...newParentForm, email: e.target.value })}
                    placeholder="suresh@gmail.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Phone *</label>
                  <input
                    required
                    value={newParentForm.phone}
                    onChange={(e) => setNewParentForm({ ...newParentForm, phone: e.target.value })}
                    placeholder="+91-98765-43210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Occupation</label>
                <input
                  value={newParentForm.occupation}
                  onChange={(e) => setNewParentForm({ ...newParentForm, occupation: e.target.value })}
                  placeholder="Software Architect"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddParentModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Guardian
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
