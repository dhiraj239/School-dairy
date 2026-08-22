/**
 * @file Student Results & Academic Transcripts View
 * @module @school-diary/frontend/features/results/StudentResultsView
 * @description Student academic grade book enforcing Rule 3 (isolation to own published results only) with mark sheet generator (PRD Section 35, 88).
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
  Printer,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import {
  StudentExamReportCard,
  ResultService,
} from '../../services/resultService.js';
import { GradeCardModal } from './GradeCardModal.js';

interface StudentResultsViewProps {
  studentId?: string;
  studentName?: string;
}

export const StudentResultsView: React.FC<StudentResultsViewProps> = ({
  studentId = 'usr-stu-01',
  studentName = 'Aarav Kumar',
}) => {
  const [reportCards, setReportCards] = useState<StudentExamReportCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected Report Card for Modal
  const [selectedReportCard, setSelectedReportCard] = useState<StudentExamReportCard | null>(null);

  const fetchResultsHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ResultService.getStudentResultsHistory(studentId);
      // Rule 3: Filter to published only for students
      setReportCards(data.filter((r) => r.isPublished));
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to load examination results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResultsHistory();
  }, [studentId]);

  return (
    <div className="space-y-6">
      {/* Student Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/20 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Rule 3 Enforced
            </span>
            <span className="text-xs text-slate-400">Student Academic Records & Transcripts</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">My Examination Results</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Academic Performance record for <strong className="text-white">{studentName}</strong> (Class 10-A).
          </p>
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

      {/* Error or Empty */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 border border-slate-800 rounded-2xl">
          Loading published examination results...
        </div>
      ) : reportCards.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-2">
          <GraduationCap className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Published Results Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Examination evaluations for your enrolled class will appear here once officially approved and published by the administration.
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
                {/* Exam Title & High-level Metrics */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wider">
                      {report.examType}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5">{report.examinationName}</h3>
                    <p className="text-xs text-slate-400">
                      Academic Session {report.academicYear} &bull; Published on {new Date(report.publishedDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => ResultService.exportReportCardCSV(report)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                    <button
                      onClick={() => setSelectedReportCard(report)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      View Official Marksheet
                    </button>
                  </div>
                </div>

                {/* Score Summary Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Score</span>
                    <span className="text-lg font-bold text-white">
                      {report.totalMarksObtained} <span className="text-xs text-slate-500">/ {report.totalMaxMarks}</span>
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Percentage</span>
                    <span className="text-lg font-bold text-blue-400">{report.overallPercentage}%</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Overall Grade</span>
                    <span className={`text-lg font-bold ${gradeBadge.color}`}>{report.overallGrade}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Result</span>
                    <span
                      className={`text-sm font-bold px-2.5 py-0.5 rounded-full inline-block mt-1 ${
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
                        <th className="py-2.5 px-3">Subject</th>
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
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-slate-200">{sub.subjectName}</span>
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

                {/* Remarks quote */}
                {report.teacherRemarks && (
                  <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 text-xs text-slate-400 italic">
                    Teacher Feedback: "{report.teacherRemarks}"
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
