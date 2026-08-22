import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Award,
  Clock,
  CheckCircle2,
  Bell,
  MessageCircle,
  FileText,
  Star,
  Loader2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { AssignmentService } from '../../../frontend/src/services/assignmentService.js';
import { AnnouncementService } from '../../../frontend/src/services/announcementService.js';

interface StudentPortalProps {
  user: any;
  onNavigate: (view: string) => void;
}

export default function StudentPortal({ user, onNavigate }: StudentPortalProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [assignmentData, announcementData] = await Promise.all([
        AssignmentService.getAssignments().catch(() => []),
        AnnouncementService.getAnnouncements().catch(() => [])
      ]);
      setAssignments(assignmentData || []);
      setAnnouncements(announcementData || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load student dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const progress = [
    { subject: 'Mathematics', score: 92, trend: '+2%' },
    { subject: 'Science', score: 88, trend: '-1%' },
    { subject: 'English', score: 95, trend: '+5%' },
  ];

  const studentModules = [
    { id: 'timetable', title: 'My Timetable', desc: 'Daily period schedule and room info', icon: Calendar },
    { id: 'assignments', title: 'Homework', desc: `Active tasks (${assignments.length}) and digital submissions`, icon: BookOpen },
    { id: 'results', title: 'Report Card', desc: 'Academic performance and feedback', icon: Award },
    { id: 'notes', title: 'Class Notes', desc: 'Review materials and lecture slides', icon: FileText },
    { id: 'announcements', title: 'School News', desc: `Latest updates (${announcements.length})`, icon: Bell },
    { id: 'messaging', title: 'Queries', desc: 'Direct chat with your educators', icon: MessageCircle },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className={`w-8 h-8 animate-spin ${accentConfig.textPrimaryClass}`} />
        <p className={`text-sm ${modeConfig.textMuted}`}>Loading student academic records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-8 rounded-2xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Failed to Load Student Dashboard</h2>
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
            Student Dashboard
          </h1>
          <p className={modeConfig.textMuted}>
            Welcome back, {user?.firstName}. Keep up the great progress!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} title="Refresh Data" className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <RefreshCw className="w-4 h-4" />
          </button>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
            <Star className="w-3.5 h-3.5 fill-current" />
            Active Student ID: {user?.id?.substring(0, 8) || 'STU'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Actions */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {studentModules.map((module, i) => (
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

        {/* Sidebar: Performance & Reminders */}
        <div className="space-y-4">
          <div className={`p-5 rounded-2xl border ${modeConfig.isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className={`font-bold mb-4 flex items-center gap-2 ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Academic Progress
            </h3>
            <div className="space-y-4">
              {progress.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-1.5">
                    <span className={`text-xs font-medium ${modeConfig.isDark ? 'text-slate-300' : 'text-slate-600'}`}>{item.subject}</span>
                    <span className="text-xs font-bold text-emerald-500">{item.score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.score}%` }}
                      className="h-full"
                      style={{ backgroundColor: accentConfig.primaryColor }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${modeConfig.isDark ? 'bg-amber-900/20 border-amber-500/30' : 'bg-amber-50 border-amber-100'}`}>
            <h3 className="text-sm font-bold text-amber-600 mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Active Homework Tasks ({assignments.length})
            </h3>
            <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed font-medium">
              {assignments.length > 0
                ? `${assignments[0].title} — Due: ${new Date(assignments[0].dueDate).toLocaleDateString()}`
                : 'No pending homework tasks assigned.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
