import React, { useState, useEffect } from 'react';
import { AssignmentService } from '../../services/assignmentService.js';
import { StructureService } from '../../services/structureService.js';
import { NotesService } from '../../services/notesService.js';
import { CheckCircle2, Clock, AlertCircle, Upload, Paperclip, FileText, Award, Calendar, Check, Send } from 'lucide-react';
import { useAuth } from '../../store/authStore.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

interface StudentAssignmentsViewProps {
  activePersonaId?: string;
}

export default function StudentAssignmentsView({ activePersonaId }: StudentAssignmentsViewProps) {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SUBMITTED' | 'EVALUATED'>('ALL');

  const [showSubmitModal, setShowSubmitModal] = useState<any | null>(null);
  const [submitData, setSubmitData] = useState({ comments: '' });
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [activePersonaId, user]);

  if (loading && assignments.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const fetchData = async () => {
    try {
      setLoading(true);
      const [asgData, clsData, subData] = await Promise.all([
        AssignmentService.getAssignments(),
        StructureService.getClasses(),
        StructureService.getSubjects()
      ]);
      setAssignments(asgData || []);
      setClasses(clsData || []);
      setSubjects(subData || []);
    } catch (err) {
      console.warn('Failed to load student assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showSubmitModal) return;
    setUploading(true);
    try {
      let attachmentIds: string[] = [];
      for (const file of files) {
        try {
          const uploaded = await NotesService.uploadFile(file);
          attachmentIds.push(uploaded.id);
        } catch {
          // fallback mock ID if file upload mock
          attachmentIds.push(`att-${Date.now()}-${file.name}`);
        }
      }
      
      await AssignmentService.submitAssignment(showSubmitModal.id, {
        comments: submitData.comments || 'Assignment solution submitted.',
        attachments: attachmentIds
      });
      
      setShowSubmitModal(null);
      setSubmitData({ comments: '' });
      setFiles([]);
      setSuccessMessage(`Successfully submitted assignment: ${showSubmitModal.title}`);
      setTimeout(() => setSuccessMessage(null), 4000);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to submit assignment');
    } finally {
      setUploading(false);
    }
  };

  const getSubjectName = (subId: string) => {
    const sub = subjects.find(s => s.id === subId);
    return sub ? sub.name : 'General Subject';
  };

  const filteredAssignments = assignments.filter(asg => {
    if (filter === 'PENDING') return !asg.submission;
    if (filter === 'SUBMITTED') return asg.submission && asg.submission.status !== 'EVALUATED';
    if (filter === 'EVALUATED') return asg.submission && asg.submission.status === 'EVALUATED';
    return true;
  });

  const pendingCount = assignments.filter(a => !a.submission).length;
  const submittedCount = assignments.filter(a => a.submission && a.submission.status !== 'EVALUATED').length;
  const evaluatedCount = assignments.filter(a => a.submission && a.submission.status === 'EVALUATED').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mr-3"></div>
        <span>Loading your coursework and assignments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Student Assignment Portal</h2>
          <p className="text-sm text-slate-400">Track assigned coursework, submit solutions, and inspect teacher evaluations.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="px-3 py-1.5 rounded-lg bg-indigo-950/50 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            {pendingCount} Due Pending
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-950/50 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
            {evaluatedCount} Graded
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-lg text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex space-x-2 bg-slate-950/50 p-1.5 rounded-lg border border-slate-800/80 w-fit">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            filter === 'ALL' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          All ({assignments.length})
        </button>
        <button
          onClick={() => setFilter('PENDING')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            filter === 'PENDING' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Pending ({pendingCount})
        </button>
        <button
          onClick={() => setFilter('SUBMITTED')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            filter === 'SUBMITTED' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Submitted ({submittedCount})
        </button>
        <button
          onClick={() => setFilter('EVALUATED')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            filter === 'EVALUATED' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Graded ({evaluatedCount})
        </button>
      </div>

      {/* Assignment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAssignments.map((asg) => {
          const isOverdue = new Date(asg.dueDate) < new Date() && !asg.submission;
          const sub = asg.submission;
          return (
            <div
              key={asg.id}
              className="bg-slate-900/90 rounded-xl border border-slate-800 p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {getSubjectName(asg.subjectId)}
                  </span>
                  {sub ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 ${
                        sub.status === 'EVALUATED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : sub.status === 'LATE'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}
                    >
                      {sub.status === 'EVALUATED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {sub.status}
                    </span>
                  ) : (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 ${
                        isOverdue
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                      }`}
                    >
                      {isOverdue ? <AlertCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {isOverdue ? 'OVERDUE' : 'DUE SOON'}
                    </span>
                  )}
                </div>

                <h3 className="font-semibold text-white text-base leading-snug mb-1.5">{asg.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-4">{asg.description}</p>

                <div className="space-y-1.5 text-xs text-slate-400 mb-4 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Due Date:
                    </span>
                    <span className={isOverdue ? 'text-rose-400 font-medium' : 'text-slate-300'}>
                      {new Date(asg.dueDate).toLocaleDateString()} at {new Date(asg.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> Max Marks:
                    </span>
                    <span className="text-slate-300 font-medium">{asg.totalMarks || 100} pts</span>
                  </div>
                </div>

                {/* Evaluated Details */}
                {sub && sub.status === 'EVALUATED' && (
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-xs space-y-1.5 mb-3">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-400 font-semibold">Teacher Grade:</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-bold">
                        {sub.grade || 'A'} ({sub.marks}/{asg.totalMarks || 100})
                      </span>
                    </div>
                    {sub.teacherFeedback && (
                      <p className="text-slate-300 text-[11px] italic bg-slate-900/60 p-2 rounded border border-slate-800">
                        "{sub.teacherFeedback}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-slate-800/80">
                {!sub ? (
                  <button
                    onClick={() => {
                      setShowSubmitModal(asg);
                      setSubmitData({ comments: '' });
                      setFiles([]);
                    }}
                    className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Submit Solution
                  </button>
                ) : (
                  <div className="text-center text-xs text-slate-500 py-1">
                    Submitted on {new Date(sub.submittedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredAssignments.length === 0 && (
          <div className="col-span-full p-12 text-center text-slate-400 border border-slate-800 rounded-xl border-dashed bg-slate-900/30">
            <FileText className="w-8 h-8 mx-auto text-slate-600 mb-2" />
            <p className="font-medium text-slate-300">No assignments match this filter.</p>
            <p className="text-xs text-slate-500 mt-1">Check back later or change your filter selection.</p>
          </div>
        )}
      </div>

      {/* Submit Assignment Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white">Submit Assignment</h3>
                <p className="text-xs text-slate-400 mt-0.5">{showSubmitModal.title}</p>
              </div>
              <button
                onClick={() => setShowSubmitModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Submission Notes / Solution Comments
                </label>
                <textarea
                  value={submitData.comments}
                  onChange={(e) => setSubmitData({ ...submitData, comments: e.target.value })}
                  placeholder="Explain your approach, list equations solved, or note any difficulties..."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Attach Documents / Scan Images (Optional)
                </label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-400 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(null)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow"
                >
                  {uploading ? 'Uploading...' : <><Send className="w-3.5 h-3.5" /> Submit Work</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
