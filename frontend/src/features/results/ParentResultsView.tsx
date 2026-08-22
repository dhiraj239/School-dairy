/**
 * @file Parent Results & Ward Academic Progress Console
 * @module @school-diary/frontend/features/results/ParentResultsView
 * @description Parent portal view for tracking children's academic examination performance, grade cards, and official transcripts (PRD Section 35, 88).
 */

import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Heart,
  Printer,
  Sparkles,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import {
  StudentExamReportCard,
  ResultService,
} from '../../services/resultService.js';
import { GradeCardModal } from './GradeCardModal.js';

interface ParentResultsViewProps {
  parentId?: string;
  parentName?: string;
}

interface LinkedWard {
  studentId: string;
  studentName: string;
  className: string;
  admissionNumber: string;
  avatarUrl?: string;
}

export const ParentResultsView: React.FC<ParentResultsViewProps> = ({
  parentId = 'usr-par-01',
  parentName = 'Suresh Kumar',
}) => {
  // Linked children
  const linkedWards: LinkedWard[] = [
    {
      studentId: 'usr-stu-01',
      studentName: 'Aarav Kumar',
      className: 'Class 10-A',
      admissionNumber: 'ADM-2024-001',
    },
  ];

  const [selectedWard, setSelectedWard] = useState<LinkedWard>(linkedWards[0]);
  const [reportCards, setReportCards] = useState<StudentExamReportCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected Report Card for Modal
  const [selectedReportCard, setSelectedReportCard] = useState<StudentExamReportCard | null>(null);

  const fetchWardResults = async () => {
    if (!selectedWard) return;
    try {
      setLoading(true);
      setError(null);
      const data = await ResultService.getStudentResultsHistory(selectedWard.studentId);
      // Only published results visible to parents
      setReportCards(data.filter((r) => r.isPublished));
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to load examination results for ward.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWardResults();
  }, [selectedWard]);

  return (
    <div className="space-y-6">
      {/* Parent Portal Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/20 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Parent Portal
            </span>
            <span className="text-xs text-slate-400">Ward Academic Progress & Official Transcripts</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">Student Examination Records</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Welcome, <strong className="text-white">{parentName}</strong>. Select your linked child to view published marks and grade cards.
          </p>
        </div>

        {/* Ward Switcher Tabs */}
        <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          {linkedWards.map((ward) => (
            <button
              key={ward.studentId}
              onClick={() => setSelectedWard(ward)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                selectedWard.studentId === ward.studentId
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{ward.studentName}</span>
              <span className="text-[10px] opacity-75 font-normal">({ward.className})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Grade Card Modal */}
      {selectedReportCard && (
        <GradeCardModal
          reportCard={selectedReportCard}
          isOpen={Boolean(selectedReportCard)}
          onClose={() => setSelectedReportCard(null)}
        />
      )}

      {/* Error or Loading */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 border border-slate-800 rounded-2xl">
          Loading {selectedWard.studentName}'s academic records...
        </div>
      ) : reportCards.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-2">
          <GraduationCap className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Published Results for {selectedWard.studentName}</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Official marks for recent assessments have not yet been approved and released by the school administration.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {reportCards.map((report) => {
            const isPass = report.overallResult === 'PASS';
            const gradeBadge = ResultService.getGradeBadge(report.overallGrade);

            return (
              <div
                key={report.examinationId}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6"
              >
                {/* Exam Title & Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                        {report.examType}
                      </span>
                      <span className="text-xs text-slate-400">Published {new Date(report.publishedDate).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">{report.examinationName}</h3>
                    <p className="text-xs text-slate-400">
                      Academic Session {report.academicYear} &bull; Candidate: <strong className="text-slate-200">{report.studentName}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => ResultService.exportReportCardCSV(report)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download CSV
                    </button>
                    <button
                      onClick={() => setSelectedReportCard(report)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      View Official Marksheet
                    </button>
                  </div>
                </div>

                {/* Score Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Marks</span>
                    <span className="text-lg font-bold text-white">
                      {report.totalMarksObtained} <span className="text-xs text-slate-500">/ {report.totalMaxMarks}</span>
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Overall Percentage</span>
                    <span className="text-lg font-bold text-emerald-400">{report.overallPercentage}%</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Overall Grade</span>
                    <span className={`text-lg font-bold ${gradeBadge.color}`}>{report.overallGrade}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Final Status</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-block mt-1 ${
                        isPass
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {report.overallResult}
                    </span>
                  </div>
                </div>

                {/* Subject breakdown table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-800 rounded-xl overflow-hidden">
                    <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Subject Name</th>
                        <th className="py-2.5 px-2 text-center">Max Marks</th>
                        <th className="py-2.5 px-2 text-center">Passing</th>
                        <th className="py-2.5 px-2 text-center">Marks Obtained</th>
                        <th className="py-2.5 px-2 text-center">% Score</th>
                        <th className="py-2.5 px-2 text-center">Grade</th>
                        <th className="py-2.5 px-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {report.subjects.map((sub, idx) => {
                        const subGradeStyle = ResultService.getGradeBadge(sub.grade);
                        return (
                          <tr key={idx} className="hover:bg-slate-950/40">
                            <td className="py-2.5 px-3 font-semibold text-slate-200">
                              {sub.subjectName}
                              <span className="text-[11px] font-mono text-slate-500 ml-2">({sub.subjectCode})</span>
                            </td>
                            <td className="py-2.5 px-2 text-center text-slate-400">{sub.maxMarks}</td>
                            <td className="py-2.5 px-2 text-center text-slate-400">{sub.passingMarks}</td>
                            <td className="py-2.5 px-2 text-center font-bold text-white">
                              {sub.isAbsent ? <span className="text-rose-400">ABSENT</span> : sub.marksObtained}
                            </td>
                            <td className="py-2.5 px-2 text-center text-slate-300 font-medium">
                              {sub.isAbsent ? '0%' : `${sub.percentage}%`}
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold border ${subGradeStyle.bg} ${subGradeStyle.color} ${subGradeStyle.border}`}
                              >
                                {sub.grade}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              {sub.isPassed ? (
                                <span className="text-emerald-400 font-semibold text-[11px]">Pass</span>
                              ) : (
                                <span className="text-rose-400 font-semibold text-[11px]">
                                  {sub.isAbsent ? 'Absent' : 'Fail'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Institutional Remarks */}
                {report.teacherRemarks && (
                  <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 text-xs text-slate-300">
                    <span className="font-bold text-emerald-400 block mb-1">Faculty & Board Remarks:</span>
                    <p className="italic text-slate-400">"{report.teacherRemarks}"</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
