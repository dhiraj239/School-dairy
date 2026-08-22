/**
 * @file Administrator Results Management & Publication Console
 * @module @school-diary/frontend/features/results/AdminResultsView
 * @description Administrative control center for reviewing marks, executing Section 66 workflow transitions (Validate -> Approve -> Publish), and inspecting grade cards.
 */

import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Download,
  Edit3,
  Eye,
  FileCheck,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Layers,
  Megaphone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  AlertCircle,
} from 'lucide-react';
import {
  SubjectResult,
  ResultStats,
  ResultStatus,
  ResultService,
  StudentExamReportCard,
} from '../../services/resultService.js';
import { MarksEntryForm } from './MarksEntryForm.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';
import { GradeCardModal } from './GradeCardModal.js';

export const AdminResultsView: React.FC = () => {
  const [results, setResults] = useState<SubjectResult[]>([]);
  const [stats, setStats] = useState<ResultStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Selected Result for Marks Edit Modal
  const [editingResult, setEditingResult] = useState<SubjectResult | null>(null);

  // Report Card Modal State
  const [activeReportCard, setActiveReportCard] = useState<StudentExamReportCard | null>(null);
  const [loadingReportCard, setLoadingReportCard] = useState(false);

  // Sample students enrolled for editing marks in class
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
      const res = await ResultService.getResults({
        search: searchTerm || undefined,
        status: statusFilter !== 'ALL' ? (statusFilter as ResultStatus) : undefined,
      });
      setResults(res.results || []);
      setStats(res.stats || null);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to load results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  if (loading && results.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  // Workflow Handlers
  const handleValidate = async (resultId: string) => {
    try {
      setError(null);
      const updated = await ResultService.validateResult(resultId);
      setSuccessMessage(`Result for "${updated.subjectName}" successfully validated.`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to validate result.');
    }
  };

  const handleApprove = async (resultId: string) => {
    try {
      setError(null);
      const updated = await ResultService.approveResult(resultId);
      setSuccessMessage(`Result for "${updated.subjectName}" approved for institutional release.`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to approve result.');
    }
  };

  const handlePublish = async (resultId: string) => {
    try {
      setError(null);
      const updated = await ResultService.publishResult(resultId);
      setSuccessMessage(`Result for "${updated.subjectName}" officially published! Broadcast alerts dispatched.`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to publish result.');
    }
  };

  const handleViewReportCard = async (examinationId: string, studentId: string) => {
    try {
      setLoadingReportCard(true);
      setError(null);
      const report = await ResultService.getStudentReportCard(studentId, examinationId);
      setActiveReportCard(report);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to generate mark sheet.');
    } finally {
      setLoadingReportCard(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Evaluations</span>
          <span className="text-xl font-bold text-white mt-1 block">{stats?.totalSubjectResults || 0}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-amber-400 block">Draft Entered</span>
          <span className="text-xl font-bold text-amber-400 mt-1 block">{stats?.enteredCount || 0}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-blue-400 block">Validated</span>
          <span className="text-xl font-bold text-blue-400 mt-1 block">{stats?.validatedCount || 0}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-indigo-400 block">Approved</span>
          <span className="text-xl font-bold text-indigo-400 mt-1 block">{stats?.approvedCount || 0}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-emerald-400 block">Published</span>
          <span className="text-xl font-bold text-emerald-400 mt-1 block">{stats?.publishedCount || 0}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-purple-400 block">Overall Pass Rate</span>
          <span className="text-xl font-bold text-purple-400 mt-1 block">{stats?.overallPassRate || 0}%</span>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Editing Marks Modal */}
      {editingResult && (
        <MarksEntryForm
          examinationId={editingResult.examinationId}
          examinationName={editingResult.examinationName}
          classId={editingResult.classId}
          className={editingResult.className}
          subjectId={editingResult.subjectId}
          subjectName={editingResult.subjectName}
          subjectCode={editingResult.subjectCode}
          maxMarks={editingResult.maxMarks}
          passingMarks={editingResult.passingMarks}
          students={sampleStudents}
          existingResult={editingResult}
          onSaveSuccess={(saved) => {
            setEditingResult(null);
            setSuccessMessage(`Marks updated for ${saved.subjectName}.`);
            fetchData();
          }}
          onCancel={() => setEditingResult(null)}
        />
      )}

      {/* Grade Card Modal */}
      {activeReportCard && (
        <GradeCardModal
          reportCard={activeReportCard}
          isOpen={Boolean(activeReportCard)}
          onClose={() => setActiveReportCard(null)}
        />
      )}

      {/* Control & Filter Toolbar */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[260px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by examination, subject, class, or faculty..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </form>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ENTERED">Draft Entered</option>
              <option value="VALIDATED">Validated</option>
              <option value="APPROVED">Approved</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>

          <button
            onClick={fetchData}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Subject Evaluation Records & Publication Queue</h3>
          </div>
          <span className="text-xs text-slate-400">Section 66 Verification Workflow</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading examination results...</div>
        ) : results.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            No subject results match the selected filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Subject & Code</th>
                  <th className="py-3 px-4">Examination & Class</th>
                  <th className="py-3 px-3 text-center">Evaluated / Max</th>
                  <th className="py-3 px-3 text-center">Class Avg</th>
                  <th className="py-3 px-3 text-center">Pass Rate</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4">Entered By</th>
                  <th className="py-3 px-4 text-right">Workflow Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {results.map((res) => {
                  const statusStyle = ResultService.getStatusBadge(res.status);
                  const passPct = res.evaluatedStudentsCount > 0 ? Math.round((res.passedCount / res.evaluatedStudentsCount) * 100) : 0;

                  return (
                    <tr key={res.id} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{res.subjectName}</div>
                        <div className="text-[11px] font-mono text-blue-400">{res.subjectCode}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200">{res.examinationName}</div>
                        <div className="text-[11px] text-slate-400">{res.className}</div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-bold text-white">{res.evaluatedStudentsCount}</span>
                        <span className="text-slate-500"> / {res.totalStudents}</span>
                        <div className="text-[10px] text-slate-400">Max: {res.maxMarks}</div>
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-blue-400 text-sm">
                        {res.averageMarks}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-bold text-emerald-400">{passPct}%</span>
                        <div className="text-[10px] text-slate-500">{res.passedCount} Passed</div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusStyle.bg} ${statusStyle.color} ${statusStyle.border}`}
                        >
                          {statusStyle.label}
                        </span>
                        {res.version > 1 && (
                          <div className="text-[10px] text-amber-400 mt-0.5 font-mono">v{res.version}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-300 font-medium">{res.enteredByName}</div>
                        <div className="text-[10px] text-slate-500">
                          {new Date(res.enteredAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Step 1: Validate */}
                          {res.status === 'ENTERED' && (
                            <button
                              onClick={() => handleValidate(res.id)}
                              className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-bold transition-all"
                              title="Step 1: Validate data completeness"
                            >
                              Validate
                            </button>
                          )}

                          {/* Step 2: Approve */}
                          {res.status === 'VALIDATED' && (
                            <button
                              onClick={() => handleApprove(res.id)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-bold transition-all"
                              title="Step 2: Approve for release"
                            >
                              Approve
                            </button>
                          )}

                          {/* Step 3: Publish */}
                          {res.status === 'APPROVED' && (
                            <button
                              onClick={() => handlePublish(res.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                              title="Step 3: Publish results & notify users"
                            >
                              <Send className="w-3 h-3" />
                              Publish
                            </button>
                          )}

                          {/* Edit Marks button */}
                          <button
                            onClick={() => setEditingResult(res)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            title={res.isPublished ? 'Rule 5 Audit Modification' : 'Edit Marks'}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Quick Student Marksheet Preview */}
                          <button
                            onClick={() => handleViewReportCard(res.examinationId, 'usr-stu-01')}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 transition-colors"
                            title="Preview Student Marksheet"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
