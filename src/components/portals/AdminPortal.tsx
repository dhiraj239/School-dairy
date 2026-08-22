import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  GraduationCap,
  Calendar,
  BookOpen,
  Users,
  ShieldCheck,
  Activity,
  ShieldAlert,
  Search,
  FileCheck2,
  Building2,
  Settings,
  Bell,
  MessageCircle,
  LayoutDashboard,
  Loader2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { analyticsService, SystemMetricsData } from '../../../frontend/src/services/analyticsService.js';

interface AdminPortalProps {
  user: any;
  onNavigate: (view: string) => void;
}

export default function AdminPortal({ user, onNavigate }: AdminPortalProps) {
  const { modeConfig, accentConfig } = useTheme();
  const [metrics, setMetrics] = useState<SystemMetricsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyticsService.getMetrics();
      setMetrics(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load administrative analytics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const stats = [
    { 
      label: 'Total Students', 
      value: metrics ? metrics.activeUsers.students.toLocaleString() : '—', 
      icon: Users, 
      color: 'text-blue-500' 
    },
    { 
      label: 'Active Teachers', 
      value: metrics ? metrics.activeUsers.teachers.toLocaleString() : '—', 
      icon: GraduationCap, 
      color: 'text-emerald-500' 
    },
    { 
      label: 'Attendance Today', 
      value: metrics ? `${metrics.attendance.presentRate}%` : '—', 
      icon: Activity, 
      color: 'text-amber-500' 
    },
    { 
      label: 'System Uptime', 
      value: metrics ? `${metrics.systemHealth.uptimePercentage}%` : '—', 
      icon: ShieldCheck, 
      color: 'text-purple-500' 
    },
  ];

  const adminModules = [
    { id: 'structure', title: 'School Structure', desc: 'Manage classes, sections, and subjects', icon: Building2 },
    { id: 'users', title: 'User Management', desc: 'Control accounts and role assignments', icon: Users },
    { id: 'rbac', title: 'Access Control', desc: 'Define institutional security policies', icon: ShieldCheck },
    { id: 'audit', title: 'Audit Logs', desc: 'Monitor high-risk system activities', icon: ShieldAlert },
    { id: 'analytics', title: 'Advanced Analytics', desc: 'Real-time academic telemetry', icon: Activity },
    { id: 'certificates', title: 'Credentials', desc: 'Issue and verify digital certificates', icon: FileCheck2 },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className={`w-8 h-8 animate-spin ${accentConfig.textPrimaryClass}`} />
        <p className={`text-sm ${modeConfig.textMuted}`}>Loading administrative telemetry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-8 rounded-2xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Failed to Load Dashboard Data</h2>
        <p className="text-xs max-w-md mx-auto">{error}</p>
        <button
          onClick={fetchMetrics}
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
            Administrative Command Center
          </h1>
          <p className={modeConfig.textMuted}>
            Welcome back, {user?.firstName}. Managing Oakridge International School.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchMetrics} title="Refresh Metrics" className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <RefreshCw className="w-5 h-5" />
          </button>
          <button className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <Settings className="w-5 h-5" />
          </button>
          <button className={`p-2 rounded-xl border transition ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-4 rounded-2xl border ${modeConfig.isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-opacity-10 ${stat.color.replace('text', 'bg')}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className={`text-xs font-medium ${modeConfig.textMuted}`}>{stat.label}</p>
                <p className={`text-xl font-bold ${modeConfig.isDark ? 'text-white' : 'text-slate-900'}`}>{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Launch Portals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminModules.map((module, i) => (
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
    </div>
  );
}
