/**
 * @file Official Institutional Grade Card / Marksheet Modal
 * @module @school-diary/frontend/features/results/GradeCardModal
 * @description Printable CBSE-standard academic transcript with detailed subject breakdown, grading rubric, and digital signature blocks (PRD Sections 35, 68).
 */

import React, { useRef } from 'react';
import {
  X,
  Printer,
  Download,
  Award,
  GraduationCap,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Building,
} from 'lucide-react';
import { StudentExamReportCard, ResultService } from '../../services/resultService.js';

interface GradeCardModalProps {
  reportCard: StudentExamReportCard;
  isOpen: boolean;
  onClose: () => void;
}

export const GradeCardModal: React.FC<GradeCardModalProps> = ({ reportCard, isOpen, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    ResultService.exportReportCardCSV(reportCard);
  };

  const isPassed = reportCard.overallResult === 'PASS';
  const isCompartment = reportCard.overallResult === 'COMPARTMENT';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Actions Bar */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Official Examination Marksheet</h2>
              <p className="text-xs text-slate-400">Institutional Grade Card & Performance Evaluation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCSV}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Marksheet
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Marksheet Canvas */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-900" ref={printRef}>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-inner text-slate-200">
            {/* School Header */}
            <div className="text-center border-b border-slate-800 pb-6 relative">
              <div className="inline-flex p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 mb-2">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                {reportCard.schoolName}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">{reportCard.schoolAddress}</p>
              <p className="text-[11px] font-mono text-blue-400 mt-1">{reportCard.schoolAffiliation}</p>
              <div className="mt-3 inline-block px-4 py-1 bg-slate-900 border border-slate-700 rounded-full text-xs font-bold text-amber-400 uppercase tracking-widest">
                {reportCard.examinationName} ({reportCard.academicYear})
              </div>
            </div>

            {/* Student & Candidate Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
              <div>
                <span className="text-slate-500 block uppercase text-[10px] font-bold">Candidate Name</span>
                <span className="font-semibold text-white text-sm">{reportCard.studentName}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px] font-bold">Admission Number</span>
                <span className="font-mono font-medium text-slate-300">{reportCard.admissionNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px] font-bold">Class & Section</span>
                <span className="font-medium text-slate-300">
                  {reportCard.className} - Section {reportCard.sectionName} (Roll #{reportCard.rollNumber})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px] font-bold">Academic Session</span>
                <span className="font-medium text-slate-300">{reportCard.academicYear}</span>
              </div>
            </div>

            {/* Subject Marks Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">Subject Code & Name</th>
                    <th className="py-3 px-2 text-center">Max Marks</th>
                    <th className="py-3 px-2 text-center">Passing</th>
                    <th className="py-3 px-2 text-center">Marks Obtained</th>
                    <th className="py-3 px-2 text-center">% Score</th>
                    <th className="py-3 px-2 text-center">Grade</th>
                    <th className="py-3 px-2 text-center">Grade Point</th>
                    <th className="py-3 px-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {reportCard.subjects.map((sub, idx) => {
                    const gradeStyle = ResultService.getGradeBadge(sub.grade);
                    return (
                      <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-medium text-slate-200">{sub.subjectName}</div>
                          <div className="text-[11px] font-mono text-slate-500">{sub.subjectCode}</div>
                        </td>
                        <td className="py-3 px-2 text-center text-slate-400">{sub.maxMarks}</td>
                        <td className="py-3 px-2 text-center text-slate-400">{sub.passingMarks}</td>
                        <td className="py-3 px-2 text-center font-bold text-white text-sm">
                          {sub.isAbsent ? (
                            <span className="text-rose-400 font-semibold">ABSENT</span>
                          ) : (
                            sub.marksObtained ?? '-'
                          )}
                        </td>
                        <td className="py-3 px-2 text-center font-medium text-slate-300">
                          {sub.isAbsent ? '0%' : `${sub.percentage}%`}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${gradeStyle.bg} ${gradeStyle.color} ${gradeStyle.border}`}
                          >
                            {sub.grade}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-mono text-slate-300">{sub.gradePoint.toFixed(1)}</td>
                        <td className="py-3 px-2 text-center">
                          {sub.isPassed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                              <AlertTriangle className="w-3.5 h-3.5" /> {sub.isAbsent ? 'Absent' : 'Failed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {/* Aggregate Summary Footer */}
                <tfoot className="bg-slate-900/80 border-t-2 border-slate-700 font-bold">
                  <tr>
                    <td className="py-3 px-3 text-white">GRAND TOTAL</td>
                    <td className="py-3 px-2 text-center text-slate-300">{reportCard.totalMaxMarks}</td>
                    <td className="py-3 px-2 text-center text-slate-400">-</td>
                    <td className="py-3 px-2 text-center text-emerald-400 text-sm">{reportCard.totalMarksObtained}</td>
                    <td className="py-3 px-2 text-center text-blue-400 text-sm">{reportCard.overallPercentage}%</td>
                    <td className="py-3 px-2 text-center">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs">
                        {reportCard.overallGrade}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center text-indigo-300 font-mono">{reportCard.overallGPA.toFixed(1)}</td>
                    <td className="py-3 px-2 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          isPassed
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : isCompartment
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        }`}
                      >
                        {reportCard.overallResult}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Performance Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Overall Percentage</span>
                <span className="text-lg font-black text-blue-400">{reportCard.overallPercentage}%</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Cumulative GPA</span>
                <span className="text-lg font-black text-indigo-400">{reportCard.overallGPA} / 10.0</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Class Rank</span>
                <span className="text-lg font-black text-amber-400">
                  #{reportCard.classRank || 1} <span className="text-xs text-slate-500">/ {reportCard.totalClassStudents || 1}</span>
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Attendance Rate</span>
                <span className="text-lg font-black text-emerald-400">{reportCard.attendancePercentage}%</span>
              </div>
            </div>

            {/* Teacher Remarks & Grading Scale Key */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-300">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>Institutional Performance Evaluation</span>
                </div>
                <p className="text-slate-400 leading-relaxed italic">"{reportCard.teacherRemarks}"</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="font-bold text-slate-300 flex items-center justify-between">
                  <span>CBSE 9-Point Grading Scale</span>
                  <span className="text-[10px] text-slate-500 font-mono">Standard Academic Rubric</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] text-slate-400">
                  <div>A1 : 91-100% (10.0)</div>
                  <div>A2 : 81-90% (9.0)</div>
                  <div>B1 : 71-80% (8.0)</div>
                  <div>B2 : 61-70% (7.0)</div>
                  <div>C1 : 51-60% (6.0)</div>
                  <div>C2 : 41-50% (5.0)</div>
                  <div>D : 33-40% (4.0)</div>
                  <div>E1 : 21-32% (Fail)</div>
                  <div>E2 : 0-20% (Fail)</div>
                </div>
              </div>
            </div>

            {/* Signature Blocks */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800 text-center text-xs text-slate-400">
              <div>
                <div className="h-8 border-b border-dashed border-slate-700 mb-1 flex items-end justify-center pb-1 font-serif text-slate-300 italic">
                  Class Coordinator
                </div>
                <span className="font-semibold text-slate-300">Class Teacher</span>
              </div>
              <div>
                <div className="h-8 border-b border-dashed border-slate-700 mb-1 flex items-end justify-center pb-1 font-serif text-slate-300 italic">
                  Controller of Exams
                </div>
                <span className="font-semibold text-slate-300">Head of Examination</span>
              </div>
              <div>
                <div className="h-8 border-b border-dashed border-slate-700 mb-1 flex items-end justify-center pb-1 font-serif text-blue-400 italic font-bold">
                  Dr. Rajeshwari Rao
                </div>
                <span className="font-semibold text-slate-300">Principal</span>
              </div>
            </div>

            {/* Verification Timestamp */}
            <div className="text-center text-[10px] text-slate-600 border-t border-slate-900 pt-2 font-mono">
              Official Digital Marksheet generated on {new Date(reportCard.generatedDate).toLocaleDateString()} | School Diary Academic Records System
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
