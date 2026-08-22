import React, { useState, useEffect } from 'react';
import { AssignmentService } from '../../services/assignmentService.js';
import { StructureService } from '../../services/structureService.js';
import { NotesService } from '../../services/notesService.js';
import { Plus, Edit2, Trash2, CheckCircle, FileText, Paperclip, Search, Users, Eye } from 'lucide-react';
import { useAuth } from '../../store/authStore.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

export default function TeacherAssignmentsView() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [showSubmissions, setShowSubmissions] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    dueDate: '',
    totalMarks: 100
  });
  
  const [files, setFiles] = useState<File[]>([]);
  
  // Evaluation modal
  const [showEvalModal, setShowEvalModal] = useState<string | null>(null); // submissionId
  const [evalData, setEvalData] = useState({ marks: 0, grade: '', teacherFeedback: '' });

  useEffect(() => {
    fetchData();
  }, []);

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
      setAssignments(asgData);
      setClasses(clsData);
      setSubjects(subData);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let attachmentIds: string[] = [];
      for (const file of files) {
        const uploaded = await NotesService.uploadFile(file);
        attachmentIds.push(uploaded.id);
      }
      
      await AssignmentService.createAssignment({
        ...formData,
        attachments: attachmentIds,
        dueDate: new Date(formData.dueDate).toISOString()
      });
      
      setShowModal(false);
      setFormData({ title: '', description: '', classId: '', subjectId: '', dueDate: '', totalMarks: 100 });
      setFiles([]);
      fetchData();
    } catch (err: any) {
      console.warn(err);
    } finally {
      setUploading(false);
    }
  };

  const viewSubmissions = async (asgId: string) => {
    try {
      setShowSubmissions(asgId);
      const subs = await AssignmentService.getSubmissions(asgId);
      setSubmissions(subs);
    } catch (err) {
      console.warn(err);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showSubmissions || !showEvalModal) return;
    try {
      await AssignmentService.evaluateSubmission(showSubmissions, showEvalModal, evalData);
      setShowEvalModal(null);
      viewSubmissions(showSubmissions); // refresh submissions list
    } catch (err) {
      console.warn(err);
    }
  };

  if (loading) return <div className="text-white p-4">Loading assignments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Assignments Management</h2>
          <p className="text-sm text-slate-400">Create assignments, track submissions, and evaluate work.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4 inline-block mr-1" /> New Assignment
        </button>
      </div>

      {showSubmissions ? (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <button onClick={() => setShowSubmissions(null)} className="text-indigo-400 text-sm mb-4 hover:underline">
            &larr; Back to Assignments
          </button>
          <h3 className="text-lg font-semibold text-white mb-4">Submissions</h3>
          <div className="space-y-3">
            {submissions.map(sub => (
              <div key={sub.studentId} className="flex justify-between items-center p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                <div>
                  <h4 className="text-white font-medium">{sub.studentName}</h4>
                  {sub.submission ? (
                    <div className="text-sm">
                      <span className={`px-2 py-0.5 rounded text-xs ${sub.submission.status === 'LATE' ? 'bg-amber-500/20 text-amber-300' : sub.submission.status === 'EVALUATED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'}`}>
                        {sub.submission.status}
                      </span>
                      <span className="text-slate-400 ml-2">
                        Submitted: {new Date(sub.submission.submittedAt).toLocaleString()}
                      </span>
                      {sub.submission.attachments?.length > 0 && <span className="ml-2 text-slate-400">({sub.submission.attachments.length} files)</span>}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-500 italic">Not submitted yet</span>
                  )}
                </div>
                {sub.submission && (
                  <div>
                    {sub.submission.status === 'EVALUATED' ? (
                      <div className="text-right">
                        <div className="text-emerald-400 font-bold">{sub.submission.marks} marks</div>
                        {sub.submission.grade && <div className="text-xs text-slate-400">Grade: {sub.submission.grade}</div>}
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setEvalData({ marks: 0, grade: '', teacherFeedback: '' });
                          setShowEvalModal(sub.submission.id);
                        }}
                        className="bg-emerald-600 text-white px-3 py-1.5 rounded text-sm hover:bg-emerald-700 transition"
                      >
                        Evaluate
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map(asg => (
            <div key={asg.id} className="bg-slate-800 rounded-lg border border-slate-700 p-5 flex flex-col shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-white">{asg.title}</h3>
                <span className={`px-2 py-0.5 rounded text-xs ${new Date(asg.dueDate) < new Date() ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                  Due: {new Date(asg.dueDate).toLocaleDateString()}
                </span>
              </div>
              <div className="text-xs text-slate-400 mb-4 space-y-1">
                <div>Class: {classes.find(c => c.id === asg.classId)?.name || asg.classId}</div>
                <div>Subject: {subjects.find(s => s.id === asg.subjectId)?.name || asg.subjectId}</div>
                {asg.totalMarks && <div>Total Marks: {asg.totalMarks}</div>}
              </div>
              <p className="text-sm text-slate-300 line-clamp-2 mb-4 flex-1">
                {asg.description}
              </p>
              
              <div className="pt-4 border-t border-slate-700 mt-auto flex justify-between items-center">
                <div className="flex gap-2">
                  <button onClick={() => viewSubmissions(asg.id)} className="text-sm flex items-center text-indigo-400 hover:text-indigo-300">
                    <Users className="w-4 h-4 mr-1" /> View Submissions
                  </button>
                </div>
              </div>
            </div>
          ))}
          {assignments.length === 0 && (
            <div className="col-span-full p-8 text-center text-slate-400 border border-slate-700 rounded-lg border-dashed">
              No assignments found. Create one to get started.
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-lg">
            <h3 className="text-lg font-bold text-white mb-4">Create Assignment</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Class</label>
                  <select required value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Subject</label>
                  <select required value={formData.subjectId} onChange={e => setFormData({...formData, subjectId: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white">
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Due Date</label>
                  <input required type="datetime-local" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Total Marks</label>
                  <input type="number" value={formData.totalMarks} onChange={e => setFormData({...formData, totalMarks: parseInt(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Attachments (Optional)</label>
                <input type="file" multiple onChange={e => setFiles(Array.from(e.target.files || []))} className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20" />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-300 hover:text-white">Cancel</button>
                <button type="submit" disabled={uploading} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                  {uploading ? 'Creating...' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluate Modal */}
      {showEvalModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-sm">
            <h3 className="text-lg font-bold text-white mb-4">Evaluate Submission</h3>
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Marks</label>
                <input required type="number" value={evalData.marks} onChange={e => setEvalData({...evalData, marks: parseInt(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Grade (Optional)</label>
                <input type="text" value={evalData.grade} onChange={e => setEvalData({...evalData, grade: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Feedback</label>
                <textarea rows={3} value={evalData.teacherFeedback} onChange={e => setEvalData({...evalData, teacherFeedback: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowEvalModal(null)} className="px-4 py-2 text-sm text-slate-300 hover:text-white">Cancel</button>
                <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">Save Evaluation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
