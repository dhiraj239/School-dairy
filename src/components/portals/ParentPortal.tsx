import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  CreditCard,
  Award,
  Bell,
  MessageCircle,
  FileText,
  ShieldCheck,
  TrendingUp,
  Calendar,
  AlertCircle,
  Loader2,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { attendanceService } from '../../../frontend/src/services/attendanceService.js';
import { AnnouncementService } from '../../../frontend/src/services/announcementService.js';
import { EventService } from '../../../frontend/src/services/eventService.js';

interface ParentPortalProps {
  user: any;
  onNavigate: (view: string) => void;
}

export default function ParentPortal({ user, onNavigate }: ParentPortalProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [parentData, setParentData] = useState<any>(null);
  const [selectedWardId, setSelectedWardId] = useState<string>('');
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [wardsRes, annData, eventData] = await Promise.all([
        attendanceService.getParentWardsOverview().catch(() => null),
        AnnouncementService.getAnnouncements().catch(() => []),
        EventService.getEvents().catch(() => ({ events: [] }))
      ]);

      if (wardsRes) {
        setParentData(wardsRes);
        if (wardsRes.wards && wardsRes.wards.length > 0) {
          setSelectedWardId(wardsRes.wards[0].studentId);
        }
      }
      setAnnouncements(annData || []);
      setEvents((eventData as any)?.events || (Array.isArray(eventData) ? eventData : []));
    } catch (err: any) {
      setError(err?.message || 'Failed to load parent portal data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const wards = parentData?.wards || [
    { studentId: 'usr-stu-01', studentName: 'Aarav Kumar', className: 'Grade 10-A', sectionName: 'A', relationship: 'Son', stats: { attendancePercentage: 96 } },
    { studentId: 'usr-stu-02', studentName: 'Diya Kumar', className: 'Grade 6-B', sectionName: 'B', relationship: 'Daughter', stats: { attendancePercentage: 92 } },
  ];

  const selectedWard = wards.find((w: any) => w.studentId === selectedWardId) || wards[0];

  const parentModules = [
    { id: 'attendance', title: 'Ward Attendance', desc: `Live tracking for ${selectedWard?.studentName || 'Ward'}`, icon: Users },
    { id: 'results', title: 'Performance Reports', desc: 'Academic marks, grades & feedback', icon: Award },
    { id: 'messaging', title: 'Teacher Chat', desc: 'Direct communication with educators', icon: MessageCircle },
    { id: 'announcements', title: 'Circulars', desc: `Institutional updates (${announcements.length})`, icon: Bell },
    { id: 'fees', title: 'Fee Management', desc: 'View invoices and payment history', icon: CreditCard },
    { id: 'events', title: 'School Calendar', desc: `Holidays & events (${events.length})`, icon: Calendar },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className={`w-8 h-8 animate-spin ${accentConfig.textPrimaryClass}`} />
        <p className={`text-sm ${modeConfig.textMuted}`}>Loading guardian oversight and linked ward profiles...</p>
      </div>
    );
  }

  if (error && !parentData) {
    return (
      <div className={`p-8 rounded-2xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Failed to Load Parent Dashboard</h2>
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
            Parental Oversight Portal
          </h1>
          <p className={modeConfig.textMuted}>
            Hello, {user?.firstName}. Managing secure guardian links for {wards.length} children.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} title="Refresh Data" className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <RefreshCw className="w-4 h-4" />
          </button>
          <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
            Active Ward: {selectedWard?.studentName}
          </div>
        </div>
      </div>

      {/* Child Switching Bar */}
      <div className={`p-4 rounded-2xl border ${modeConfig.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className={`text-xs font-bold uppercase tracking-wider ${modeConfig.textMuted}`}>
            Select Child / Ward ({wards.length} Linked)
          </h3>
          <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Backend Authorized Guarding
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {wards.map((ward: any) => {
            const isSelected = ward.studentId === (selectedWard?.studentId);
            return (
              <button
                key={ward.studentId}
                onClick={() => setSelectedWardId(ward.studentId)}
                className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-3 ${
                  isSelected
                    ? `bg-indigo-600 text-white border-indigo-500 shadow-md`
                    : modeConfig.isDark ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${isSelected ? 'bg-white/20 text-white' : accentConfig.bgSubtleClass + ' ' + accentConfig.textPrimaryClass}`}>
                    {ward.studentName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold">{ward.studentName}</p>
                    <p className={`text-[10px] ${isSelected ? 'text-indigo-100' : modeConfig.textMuted}`}>
                      {ward.className || ward.class} • {ward.relationship || 'Ward'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black">{ward.stats?.attendancePercentage ?? ward.attendance ?? '96'}%</p>
                  <p className={`text-[9px] ${isSelected ? 'text-indigo-100' : modeConfig.textMuted}`}>Attendance</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Actions */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {parentModules.map((module, i) => (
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

        {/* Sidebar: Selected Child Deep Dive */}
        <div className="space-y-4">
          <h3 className={`font-bold px-1 ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>Active Child Profile</h3>
          
          <div className={`p-5 rounded-2xl border ${modeConfig.isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
                {selectedWard?.studentName?.charAt(0)}
              </div>
              <div>
                <h4 className={`text-sm font-bold ${modeConfig.isDark ? 'text-slate-200' : 'text-slate-800'}`}>{selectedWard?.studentName}</h4>
                <p className={`text-xs ${modeConfig.textMuted}`}>{selectedWard?.className || selectedWard?.class} • Section {selectedWard?.sectionName || 'A'}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800">
                <p className={`text-[9px] font-bold uppercase tracking-wider ${modeConfig.textMuted}`}>Attendance</p>
                <p className="text-sm font-bold text-emerald-500">{selectedWard?.stats?.attendancePercentage ?? selectedWard?.attendance ?? '96'}%</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800">
                <p className={`text-[9px] font-bold uppercase tracking-wider ${modeConfig.textMuted}`}>Relationship</p>
                <p className="text-sm font-bold text-blue-500">{selectedWard?.relationship || 'Child'}</p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => onNavigate('attendance')}
                className="w-full py-2 px-3 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 rounded-xl text-xs font-bold transition flex items-center justify-between"
              >
                <span>View Attendance Logs</span>
                <Calendar className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('results')}
                className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition flex items-center justify-between"
              >
                <span>Report Card & Grades</span>
                <Award className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${modeConfig.isDark ? 'bg-amber-900/20 border-amber-500/30' : 'bg-amber-50 border-amber-100'}`}>
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">Fee & Notice Update</p>
              <p className="text-[10px] text-amber-700 dark:text-amber-300 leading-relaxed">
                Term 2 tuition invoices for {selectedWard?.studentName} are active. PTM scheduled for next Friday.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

