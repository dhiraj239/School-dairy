import React, { useState, useEffect } from 'react';
import { AssignmentService } from '../../services/assignmentService.js';
import { StructureService } from '../../services/structureService.js';
import { BookOpen, Award, CheckCircle2, Clock, AlertCircle, User, Calendar } from 'lucide-react';
import { useAuth } from '../../store/authStore.js';

interface ParentAssignmentsViewProps {
  activePersonaId?: string;
}

export default function ParentAssignmentsView({ activePersonaId }: ParentAssignmentsViewProps) {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<string>('ALL');

  useEffect(() => {
    fetchData();
  }, [activePersonaId, user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [asgData, subData] = await Promise.all([
        AssignmentService.getAssignments(),
        StructureService.getSubjects()
      ]);
      setAssignments(asgData || []);
      setSubjects(subData || []);
    } catch (err) {
      console.warn('Failed to load parent assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSubjectName = (subId: string) => {
    const sub = subjects.find(s => s.id === subId);
    return sub ? sub.name : 'Subject';
  };

  // Distinct students linked to this parent
  const studentNames = Array.from(new Set(assignments.map(a => a.studentName || 'Aarav Kumar (Class 10A)')));

  const filteredAssignments = selectedStudent === 'ALL'
    ? assignments
    : assignments.filter(a => (a.studentName || 'Aarav Kumar') === selectedStudent);

  const gradedList = filteredAssignments.filter(a => a.submission?.status === 'EVALUATED' && typeof a.submission?.marks === 'number');
  const totalScore = gradedList.reduce((acc, a) => acc + (a.submission?.marks || 0), 0);
  const maxScore = gradedList.reduce((acc, a) => acc + (a.totalMarks || 100), 0);
  const avgPercentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mr-3"></div>
        <span>Loading academic assignments for your linked wards...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Ward Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Parent Assignment & Progress Portal</h2>
          <p className="text-sm text-slate-400">Monitor homework completion, submission timeliness, and teacher feedback.</p>
        </div>

        {studentNames.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Select Ward:</span>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-white rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Linked Children</option>
              {studentNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tasks Assigned</div>
            <div className="text-2xl font-bold text-white mt-1">{filteredAssignments.length}</div>
          </div>
          <BookOpen className="w-8 h-8 text-indigo-400/60" />
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed / Graded</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {filteredAssignments.filter(a => a.submission).length} / {filteredAssignments.length}
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400/60" />
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Performance</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">
              {gradedList.length > 0 ? `${avgPercentage}%` : 'N/A'}
            </div>
          </div>
          <Award className="w-8 h-8 text-amber-400/60" />
        </div>
      </div>

      {/* Assignment List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAssignments.map((asg) => {
          const sub = asg.submission;
          const isOverdue = new Date(asg.dueDate) < new Date() && !sub;

          return (
            <div
              key={asg.id}
              className="bg-slate-900/90 rounded-xl border border-slate-800 p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/60">
                  <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {asg.studentName || 'Aarav Kumar (Class 10A)'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300">
                    {getSubjectName(asg.subjectId)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-white text-base leading-snug">{asg.title}</h3>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mb-4">{asg.description}</p>

                <div className="space-y-1.5 text-xs text-slate-400 mb-4 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Due Date:
                    </span>
                    <span className={isOverdue ? 'text-rose-400 font-medium' : 'text-slate-300'}>
                      {new Date(asg.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Submission Status:</span>
                    {sub ? (
                      <span
                        className={`font-semibold ${
                          sub.status === 'EVALUATED'
                            ? 'text-emerald-400'
                            : sub.status === 'LATE'
                            ? 'text-amber-400'
                            : 'text-blue-400'
                        }`}
                      >
                        {sub.status === 'EVALUATED' ? 'Graded' : 'Submitted on time'}
                      </span>
                    ) : (
                      <span className={isOverdue ? 'text-rose-400 font-bold' : 'text-amber-400'}>
                        {isOverdue ? 'Overdue - Not Submitted' : 'Pending Submission'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Score & Evaluation Feedback */}
                {sub && sub.status === 'EVALUATED' && (
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-xs space-y-2 mb-2">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-400 font-semibold">Teacher Grade:</span>
                      <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-bold">
                        {sub.grade || 'A1'} ({sub.marks} / {asg.totalMarks || 100})
                      </span>
                    </div>
                    {sub.teacherFeedback && (
                      <div className="text-slate-300 text-[11px] bg-slate-900/80 p-2 rounded border border-slate-800">
                        <span className="text-slate-400 block font-medium mb-0.5">Educator Remarks:</span>
                        "{sub.teacherFeedback}"
                      </div>
                    )}
                  </div>
                )}

                {sub && sub.comments && (
                  <div className="text-[11px] text-slate-400 bg-slate-950/40 p-2 rounded border border-slate-800/40">
                    <span className="text-slate-500 block font-medium">Student Note:</span>
                    "{sub.comments}"
                  </div>
                )}
              </div>

              <div className="pt-3 mt-2 border-t border-slate-800/80 text-center text-xs text-slate-500">
                {sub ? `Turned in on ${new Date(sub.submittedAt).toLocaleDateString()}` : 'Awaiting student action'}
              </div>
            </div>
          );
        })}

        {filteredAssignments.length === 0 && (
          <div className="col-span-full p-12 text-center text-slate-400 border border-slate-800 rounded-xl border-dashed bg-slate-900/30">
            <BookOpen className="w-8 h-8 mx-auto text-slate-600 mb-2" />
            <p className="font-medium text-slate-300">No assignments recorded for this student.</p>
            <p className="text-xs text-slate-500 mt-1">Assignments will show here as soon as teachers publish them.</p>
          </div>
        )}
      </div>
    </div>
  );
}
