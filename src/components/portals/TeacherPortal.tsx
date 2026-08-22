import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  BookOpen,
  Calendar,
  ClipboardCheck,
  MessageCircle,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Loader2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { TimetableService } from '../../../frontend/src/services/timetableService.js';
import { AssignmentService } from '../../../frontend/src/services/assignmentService.js';

interface TeacherPortalProps {
  user: any;
  onNavigate: (view: string) => void;
}

export default function TeacherPortal({ user, onNavigate }: TeacherPortalProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [schedule, setSchedule] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [timetableData, assignmentData] = await Promise.all([
        TimetableService.getTimetable().catch(() => []),
        AssignmentService.getAssignments().catch(() => [])
      ]);
      setSchedule(timetableData || []);
      setAssignments(assignmentData || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load educator workspace data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const teacherModules = [
    { id: 'attendance', title: 'Mark Attendance', desc: 'Roll call for assigned classes', icon: ClipboardCheck },
    { id: 'assignments', title: 'Manage Homework', desc: 'Distribute and grade assignments', icon: BookOpen },
    { id: 'results', title: 'Grade Book', desc: 'Update student marks and performance', icon: GraduationCap },
    { id: 'notes', title: 'Classroom Notes', desc: 'Digital diary and lecture materials', icon: FileText },
    { id: 'messaging', title: 'Parent Connect', desc: 'Direct messaging with guardians', icon: MessageCircle },
    { id: 'timetable', title: 'My Schedule', desc: 'Weekly period allocation', icon: Calendar },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className={`w-8 h-8 animate-spin ${accentConfig.textPrimaryClass}`} />
        <p className={`text-sm ${modeConfig.textMuted}`}>Loading educator schedule and coursework...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-8 rounded-2xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Failed to Load Teacher Dashboard</h2>
        <p className="text-xs max-w-md mx-auto">{error}</p>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 mx-auto shadow-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>
            Educator Workspace
          </h1>
          <p className={modeConfig.textMuted}>
            Hello, {user?.firstName}. You have {schedule.length} sessions scheduled in the system.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} title="Refresh Data" className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <RefreshCw className="w-4 h-4" />
          </button>
          <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
            Active Educator ID: {user?.id?.substring(0, 8) || 'STAFF'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Actions */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {teacherModules.map((module, i) => (
            <motion.button
              key={module.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate(module.id)}
              className={`text-left p-5 rounded-2xl border transition group ${
                modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center transition ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
                <module.icon className="w-6 h-6" />
              </div>
              <h3 className={`font-bold mb-1 ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>{module.title}</h3>
              <p className={`text-xs leading-relaxed ${modeConfig.textMuted}`}>{module.desc}</p>
            </motion.button>
          ))}
        </div>

        {/* Sidebar: Daily Schedule */}
        <div className="space-y-4">
          <div className={`p-5 rounded-2xl border ${modeConfig.isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className={`font-bold mb-4 flex items-center gap-2 ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>
              <Clock className="w-4 h-4 text-amber-500" />
              Assigned Timetable ({schedule.length})
            </h3>
            {schedule.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No timetable entries scheduled.
              </div>
            ) : (
              <div className="space-y-4">
                {schedule.slice(0, 5).map((item: any, i: number) => (
                  <div key={item.id || i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      {i < Math.min(schedule.length, 5) - 1 && <div className="w-0.5 h-full bg-slate-100 dark:bg-slate-800 my-1" />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-[10px] font-bold ${modeConfig.textMuted}`}>{item.startTime || '08:00 AM'}</p>
                      <p className={`text-sm font-bold ${modeConfig.isDark ? 'text-slate-200' : 'text-slate-800'}`}>{item.subjectName || item.subject || 'General Class'}</p>
                      <p className={`text-xs ${modeConfig.textMuted}`}>{item.className || item.class || 'Assigned Section'} • Room {item.roomNumber || '101'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`p-5 rounded-2xl border ${modeConfig.isDark ? 'bg-indigo-900/20 border-indigo-500/30' : 'bg-indigo-50 border-indigo-100'}`}>
            <h3 className="text-sm font-bold text-indigo-500 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Active Assignments ({assignments.length})
            </h3>
            <p className="text-xs text-indigo-600 dark:text-indigo-300 leading-relaxed">
              {assignments.length > 0 
                ? `Latest assignment "${assignments[0].title}" is active for submissions.` 
                : 'No active assignments created yet.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
