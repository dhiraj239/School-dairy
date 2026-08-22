/**
 * @file Teacher Results & Evaluation Dashboard
 * @module @school-diary/frontend/features/results/TeacherResultsView
 * @description Teacher evaluation workspace enforcing Rule 2 (only assigned subjects/classes), spreadsheet marks entry, and score analytics (PRD Section 35, 88).
 */

import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  AlertCircle,
} from 'lucide-react';
import {
  SubjectResult,
  ResultService,
  ResultStatus,
} from '../../services/resultService.js';
import { Examination, ExaminationService } from '../../services/examinationService.js';
import { MarksEntryForm } from './MarksEntryForm.js';

interface TeacherResultsViewProps {
  teacherId?: string;
  teacherName?: string;
}

export const TeacherResultsView: React.FC<TeacherResultsViewProps> = ({
  teacherId = 'usr-tch-01',
  teacherName = 'Ananya Sen',
}) => {
  const [results, setResults] = useState<SubjectResult[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [selectedExamId, setSelectedExamId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Marks Entry Form Modal State
  const [activeEntrySubject, setActiveEntrySubject] = useState<{
    examination: Examination;
    paper: any;
    existingResult?: SubjectResult | null;
  } | null>(null);

  // Enrolled sample students for the active class
  const sampleStudents = [
    { id: 'usr-stu-01', fullName: 'Aarav Kumar', admissionNumber: 'ADM-2024-001', rollNumber: '01' },
    { id: 'usr-stu-02', fullName: 'Diya Sharma', admissionNumber: 'ADM-2024-002', rollNumber: '02' },
    { id: 'usr-stu-03', fullName: 'Rohan Patel', admissionNumber: 'ADM-2024-003', rollNumber: '03' },
    { id: 'usr-stu-04', fullName: 'Ananya Gupta', admissionNumber: 'ADM-2024-004', rollNumber: '04' },
    { id: 'usr-stu-05', fullName: 'Kabir Singh', admissionNumber: 'ADM-2024-005', rollNumber: '05' },
    { id: 'usr-stu-06', fullName: 'Meera Nair', admissionNumber: 'ADM-2024-006', rollNumber: '06' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch exams and subject results in parallel
      const [resData, examData] = await Promise.all([
        ResultService.getResults({
          teacherId,
          examinationId: selectedExamId !== 'all' ? selectedExamId : undefined,
          status: statusFilter !== 'all' ? (statusFilter as ResultStatus) : undefined,
        }),
        ExaminationService.getExaminations({}),
      ]);

      setResults(resData.results || []);
      setExaminations(examData.examinations || []);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to load teacher results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedExamId, statusFilter, teacherId]);

  const handleOpenMarksEntry = (exam: Examination, paper: any) => {
    const existing = results.find(
      (r) => r.examinationId === exam.id && r.subjectId === paper.subjectId
    );
    setActiveEntrySubject({
      examination: exam,
      paper,
      existingResult: existing || null,
    });
  };

  const handleSaveSuccess = (saved: SubjectResult) => {
    setActiveEntrySubject(null);
    fetchData();
  };

  return (
    <div className="space-y-6">
      {/* Rule 2 Notice & Overview Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Rule 2 RBAC Enforced
            </span>
            <span className="text-xs text-slate-400">Faculty Academic Evaluation Workspace</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">Evaluations & Marks Entry</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Logged in as <strong className="text-white">{teacherName}</strong>. You have evaluation authority for your assigned subjects.
          </p>
        </div>

        {/* Global Filter Bar */}
        <div className="flex items-center gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Examination</label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Active Examinations</option>
              {examinations.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.className})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="ENTERED">Draft Entered</option>
              <option value="VALIDATED">Validated</option>
              <option value="APPROVED">Approved</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
        </div>
      </div>

      {/* Marks Entry Active Modal / Drawer */}
      {activeEntrySubject && (
        <MarksEntryForm
          examinationId={activeEntrySubject.examination.id}
          examinationName={activeEntrySubject.examination.name}
          classId={activeEntrySubject.examination.classId}
          className={activeEntrySubject.examination.className}
          subjectId={activeEntrySubject.paper.subjectId}
          subjectName={activeEntrySubject.paper.subjectName}
          subjectCode={activeEntrySubject.paper.subjectCode}
          maxMarks={activeEntrySubject.paper.maxMarks}
          passingMarks={activeEntrySubject.paper.passingMarks}
          students={sampleStudents}
          existingResult={activeEntrySubject.existingResult}
          onSaveSuccess={handleSaveSuccess}
          onCancel={() => setActiveEntrySubject(null)}
        />
      )}

      {/* Assigned Subjects & Schedules List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-400" />
          <span>Assigned Examination Papers for Marks Entry</span>
        </h3>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 border border-slate-800 rounded-2xl">
            Loading assigned examination papers and marks records...
          </div>
        ) : examinations.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400 text-xs">
            No examination papers currently assigned for evaluation.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examinations.map((exam) => {
              return exam.schedule.map((paper) => {
                const existingResult = results.find(
                  (r) => r.examinationId === exam.id && r.subjectId === paper.subjectId
                );
                const statusBadge = existingResult
                  ? ResultService.getStatusBadge(existingResult.status)
                  : { label: 'Not Entered', color: 'text-slate-400', bg: 'bg-slate-800', border: 'border-slate-700' };

                return (
                  <div
                    key={`${exam.id}-${paper.subjectId}`}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {paper.subjectCode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border ${statusBadge.bg} ${statusBadge.color} ${statusBadge.border}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-2">{paper.subjectName}</h4>
                      <p className="text-xs text-slate-400">
                        {exam.name} &bull; {exam.className}
                      </p>

                      <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
                        <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Max Marks</span>
                          <span className="font-bold text-white">{paper.maxMarks}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Passing Marks</span>
                          <span className="font-bold text-emerald-400">{paper.passingMarks}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Evaluated</span>
                          <span className="font-bold text-blue-400">
                            {existingResult ? `${existingResult.evaluatedStudentsCount} Students` : '0 Students'}
                          </span>
                        </div>
                      </div>

                      {existingResult && (
                        <div className="mt-3 p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/80 text-xs flex items-center justify-between text-slate-300">
                          <span>
                            Class Average: <strong className="text-blue-400">{existingResult.averageMarks}</strong>
                          </span>
                          <span>
                            Highest: <strong className="text-emerald-400">{existingResult.highestMarks}</strong>
                          </span>
                          <span>
                            Pass Rate: <strong className="text-indigo-400">{Math.round((existingResult.passedCount / (existingResult.evaluatedStudentsCount || 1)) * 100)}%</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <div className="text-[11px] text-slate-500">
                        Exam Date: {paper.examDate}
                      </div>
                      <button
                        onClick={() => handleOpenMarksEntry(exam, paper)}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        {existingResult ? 'Edit Marks Sheet' : 'Enter Marks'}
                      </button>
                    </div>
                  </div>
                );
              });
            })}
          </div>
        )}
      </div>
    </div>
  );
};
