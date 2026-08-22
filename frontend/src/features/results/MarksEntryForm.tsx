/**
 * @file Marks Entry & Evaluation Spreadsheet Form
 * @module @school-diary/frontend/features/results/MarksEntryForm
 * @description Interactive data entry table for subject teachers and administrators with live grade calculations and Rule 5 change protection (PRD Sections 35, 45, 66, 88).
 */

import React, { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
  ShieldAlert,
  Calculator,
  User,
  X,
} from 'lucide-react';
import {
  EnterMarksDTO,
  StudentMarkInput,
  SubjectResult,
  ResultService,
} from '../../services/resultService.js';

interface StudentEnrolled {
  id: string;
  fullName: string;
  admissionNumber: string;
  rollNumber: string;
}

interface MarksEntryFormProps {
  examinationId: string;
  examinationName: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  passingMarks: number;
  students: StudentEnrolled[];
  existingResult?: SubjectResult | null;
  onSaveSuccess: (saved: SubjectResult) => void;
  onCancel: () => void;
}

interface RowState {
  studentId: string;
  studentName: string;
  admissionNumber: string;
  rollNumber: string;
  marksObtained: string; // string for input editing
  isAbsent: boolean;
  remarks: string;
  error?: string;
}

export const MarksEntryForm: React.FC<MarksEntryFormProps> = ({
  examinationId,
  examinationName,
  classId,
  className,
  subjectId,
  subjectName,
  subjectCode,
  maxMarks,
  passingMarks,
  students,
  existingResult,
  onSaveSuccess,
  onCancel,
}) => {
  const [rows, setRows] = useState<RowState[]>([]);
  const [modificationReason, setModificationReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isPublishedRecord = Boolean(existingResult && existingResult.isPublished);

  // Initialize rows from existing marks or enrolled students
  useEffect(() => {
    const initialRows: RowState[] = students.map((stu) => {
      const existingMark = existingResult?.studentMarks?.find((m) => m.studentId === stu.id);
      if (existingMark) {
        return {
          studentId: stu.id,
          studentName: stu.fullName,
          admissionNumber: stu.admissionNumber,
          rollNumber: stu.rollNumber,
          marksObtained: existingMark.marksObtained !== null ? String(existingMark.marksObtained) : '',
          isAbsent: existingMark.isAbsent,
          remarks: existingMark.remarks || '',
        };
      }
      return {
        studentId: stu.id,
        studentName: stu.fullName,
        admissionNumber: stu.admissionNumber,
        rollNumber: stu.rollNumber,
        marksObtained: '',
        isAbsent: false,
        remarks: '',
      };
    });

    setRows(initialRows);
  }, [students, existingResult]);

  // Handle Marks Input Change
  const handleMarkChange = (index: number, value: string) => {
    setRows((prev) => {
      const copy = [...prev];
      const row = { ...copy[index], marksObtained: value };

      if (value.trim() !== '') {
        const num = Number(value);
        if (isNaN(num)) {
          row.error = 'Must be a number';
        } else if (num < 0) {
          row.error = 'Cannot be negative';
        } else if (num > maxMarks) {
          row.error = `Max ${maxMarks}`;
        } else {
          row.error = undefined;
        }
      } else {
        row.error = undefined;
      }

      copy[index] = row;
      return copy;
    });
  };

  // Handle Absent Toggle
  const handleAbsentToggle = (index: number) => {
    setRows((prev) => {
      const copy = [...prev];
      const row = { ...copy[index] };
      row.isAbsent = !row.isAbsent;
      if (row.isAbsent) {
        row.marksObtained = '';
        row.error = undefined;
      }
      copy[index] = row;
      return copy;
    });
  };

  // Handle Remarks Change
  const handleRemarksChange = (index: number, value: string) => {
    setRows((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], remarks: value };
      return copy;
    });
  };

  // Quick Action: Autofill All Passing Marks
  const handleAutofillPassing = () => {
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        marksObtained: r.isAbsent ? '' : String(passingMarks),
        error: undefined,
      }))
    );
  };

  // Quick Action: Mark All Present
  const handleMarkAllPresent = () => {
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        isAbsent: false,
      }))
    );
  };

  // Calculate live statistics
  let evaluatedCount = 0;
  let absentCount = 0;
  let marksSum = 0;
  let highest = 0;
  let lowest = maxMarks;
  let passedCount = 0;

  rows.forEach((r) => {
    if (r.isAbsent) {
      absentCount++;
      evaluatedCount++;
    } else if (r.marksObtained.trim() !== '' && !isNaN(Number(r.marksObtained))) {
      const val = Number(r.marksObtained);
      if (val >= 0 && val <= maxMarks) {
        evaluatedCount++;
        marksSum += val;
        if (val > highest) highest = val;
        if (val < lowest) lowest = val;
        if (val >= passingMarks) passedCount++;
      }
    }
  });

  const presentCount = evaluatedCount - absentCount;
  const averageMarks = presentCount > 0 ? Math.round((marksSum / presentCount) * 100) / 100 : 0;
  const passRate = presentCount > 0 ? Math.round((passedCount / presentCount) * 100) : 0;

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate if any row has errors
    const hasRowError = rows.some((r) => r.error);
    if (hasRowError) {
      setFormError('Please fix all individual mark validation errors before submitting.');
      return;
    }

    // Rule 5: If published record, enforce modification reason
    if (isPublishedRecord && (!modificationReason || modificationReason.trim().length < 5)) {
      setFormError('Rule 5 Enforcement: Modifying a published result requires an explicit justification of at least 5 characters.');
      return;
    }

    // Build payload
    const marksPayload: StudentMarkInput[] = rows.map((r) => {
      const isAbs = r.isAbsent;
      const numVal = r.marksObtained.trim() !== '' ? Number(r.marksObtained) : null;
      return {
        studentId: r.studentId,
        marksObtained: isAbs ? null : numVal,
        isAbsent: isAbs,
        remarks: r.remarks.trim() || undefined,
      };
    });

    const dto: EnterMarksDTO = {
      examinationId,
      subjectId,
      classId,
      marks: marksPayload,
      modificationReason: isPublishedRecord ? modificationReason : undefined,
    };

    try {
      setIsSubmitting(true);
      const saved = await ResultService.enterMarks(dto);
      onSaveSuccess(saved);
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || err.message || 'Failed to save marks.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header Banner */}
      <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {subjectCode}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
              {className}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Marks Entry: {subjectName}
          </h2>
          <p className="text-xs text-slate-400">
            {examinationName} &bull; Maximum Marks: <strong className="text-white">{maxMarks}</strong> &bull; Passing Marks: <strong className="text-white">{passingMarks}</strong>
          </p>
        </div>

        {/* Live Counters */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Class Avg</span>
            <span className="text-sm font-bold text-blue-400">{averageMarks} / {maxMarks}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Pass Rate</span>
            <span className="text-sm font-bold text-emerald-400">{passRate}%</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Evaluated</span>
            <span className="text-sm font-bold text-slate-200">{evaluatedCount} / {rows.length}</span>
          </div>
        </div>
      </div>

      {/* Rule 5 Alert Banner if Modifying Published Result */}
      {isPublishedRecord && (
        <div className="mx-6 mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Rule 5 Notice: Modifying Published Institutional Results
              </h4>
              <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
                This examination result has already been officially published to students and parents. Under PRD Rule 5, changes cannot be made silently. An institutional justification reason is required, and all revisions will be logged with version history into the system audit trail.
              </p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-amber-300 mb-1">
              Mandatory Revision Justification Reason *
            </label>
            <input
              type="text"
              value={modificationReason}
              onChange={(e) => setModificationReason(e.target.value)}
              placeholder="e.g., Re-evaluation approval by Examination Board / Recounting correction"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-amber-500/40 text-white placeholder-slate-500 text-xs focus:ring-1 focus:ring-amber-500 outline-none"
            />
          </div>
        </div>
      )}

      {/* Form Errors */}
      {formError && (
        <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Quick Action Toolbar */}
      <div className="px-6 py-3 border-b border-slate-800/80 bg-slate-950/30 flex items-center justify-between text-xs">
        <span className="text-slate-400 font-medium">Quick Batch Helpers:</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleMarkAllPresent}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={handleAutofillPassing}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Autofill Passing ({passingMarks})
          </button>
        </div>
      </div>

      {/* Table Form */}
      <form onSubmit={handleSubmit}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 w-12 text-center">Roll #</th>
                <th className="py-3 px-4">Student Name & Admission</th>
                <th className="py-3 px-3 w-24 text-center">Absent?</th>
                <th className="py-3 px-3 w-36">Marks (/{maxMarks})</th>
                <th className="py-3 px-3 w-20 text-center">% Score</th>
                <th className="py-3 px-3 w-20 text-center">Grade</th>
                <th className="py-3 px-4">Teacher Remarks / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rows.map((row, idx) => {
                const numVal = row.marksObtained.trim() !== '' ? Number(row.marksObtained) : null;
                const percentage = numVal !== null && maxMarks > 0 ? Math.round((numVal / maxMarks) * 10000) / 100 : 0;
                const gradeInfo = row.isAbsent ? { grade: 'AB' } : ResultService.getStatusBadge('ENTERED'); // placeholder
                const isPassed = row.isAbsent ? false : numVal !== null && numVal >= passingMarks;

                // Grade calculation on the fly
                let calculatedGrade = 'AB';
                if (!row.isAbsent && numVal !== null) {
                  if (percentage >= 91) calculatedGrade = 'A1';
                  else if (percentage >= 81) calculatedGrade = 'A2';
                  else if (percentage >= 71) calculatedGrade = 'B1';
                  else if (percentage >= 61) calculatedGrade = 'B2';
                  else if (percentage >= 51) calculatedGrade = 'C1';
                  else if (percentage >= 41) calculatedGrade = 'C2';
                  else if (percentage >= 33) calculatedGrade = 'D';
                  else calculatedGrade = 'E';
                }

                const gradeStyle = ResultService.getGradeBadge(calculatedGrade);

                return (
                  <tr
                    key={row.studentId}
                    className={`hover:bg-slate-900/50 transition-colors ${
                      row.isAbsent ? 'bg-slate-950/40 opacity-70' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                      {row.rollNumber || (idx + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{row.studentName}</div>
                      <div className="text-[11px] font-mono text-slate-500">{row.admissionNumber}</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={row.isAbsent}
                        onChange={() => handleAbsentToggle(idx)}
                        className="rounded border-slate-700 text-rose-600 focus:ring-rose-500 bg-slate-950 cursor-pointer h-4 w-4"
                      />
                    </td>
                    <td className="py-3 px-3">
                      {row.isAbsent ? (
                        <span className="text-xs font-semibold text-rose-400 px-2 py-1 bg-rose-500/10 rounded border border-rose-500/20">
                          ABSENT
                        </span>
                      ) : (
                        <div>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max={maxMarks}
                            value={row.marksObtained}
                            onChange={(e) => handleMarkChange(idx, e.target.value)}
                            placeholder="e.g. 75"
                            className={`w-28 px-3 py-1.5 rounded-lg bg-slate-950 border text-white text-xs font-bold outline-none focus:ring-1 ${
                              row.error
                                ? 'border-rose-500 focus:ring-rose-500 bg-rose-500/5'
                                : 'border-slate-700 focus:ring-blue-500'
                            }`}
                          />
                          {row.error && <p className="text-[10px] text-rose-400 mt-0.5">{row.error}</p>}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-slate-300">
                      {row.isAbsent ? '-' : numVal !== null ? `${percentage}%` : '-'}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {row.isAbsent ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          AB
                        </span>
                      ) : numVal !== null ? (
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border ${gradeStyle.bg} ${gradeStyle.color} ${gradeStyle.border}`}
                        >
                          {calculatedGrade}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={row.remarks}
                        onChange={(e) => handleRemarksChange(idx, e.target.value)}
                        placeholder="Optional remarks..."
                        className="w-full px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 placeholder-slate-600 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 flex items-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Saving Marks...' : 'Save & Calculate Grades'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
