import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Search,
  Filter,
  RefreshCw,
  Calendar,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
  FileText,
  Award,
  BookOpen,
  MessageCircle,
  Check,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../../frontend/src/store/authStore.js';
import { auditService, AuditLogItem } from '../../../frontend/src/services/auditService.js';
import { userService } from '../../../frontend/src/services/userService.js';
import { useTheme } from '../../context/ThemeContext.js';

export default function ActivityHistoryWorkbench() {
  const { modeConfig, accentConfig } = useTheme();
  const { user } = useAuth();
  
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);

  const role = user?.roleCode || 'GUEST';

  const fetchActivityHistory = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch audit logs or user specific activity
      let data: AuditLogItem[] = [];
      let totalCount = 0;

      if (role === 'STUDENT' || role === 'PARENT' || role.includes('TEACHER')) {
        // For role-specific users, we fetch audit logs or user activity filtered by userId or relevant modules
        const res = await auditService.getAuditLogs({
          userId: user?.id,
          search: searchTerm,
          page,
          limit: 20
        });
        data = res.logs;
        totalCount = res.total;

        // If user activity is empty, fallback to general audit logs or role relevant items
        if (data.length === 0) {
          const generalRes = await auditService.getAuditLogs({
            search: searchTerm,
            page,
            limit: 20
          });
          data = generalRes.logs;
          totalCount = generalRes.total;
        }
      } else {
        // Admin / Super Admin
        const res = await auditService.getAuditLogs({
          module: selectedModule !== 'ALL' ? selectedModule : undefined,
          search: searchTerm,
          page,
          limit: 25
        });
        data = res.logs;
        totalCount = res.total;
      }

      setLogs(data);
      setTotal(totalCount);
    } catch (err: any) {
      setError(err?.message || 'Failed to retrieve activity and work history');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivityHistory();
  }, [user, selectedModule, page]);

  // Filter logs based on role-specific requirements
  const filteredLogs = logs.filter(log => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.description.toLowerCase().includes(q) ||
      log.module.toLowerCase().includes(q) ||
      (log.userName && log.userName.toLowerCase().includes(q))
    );
  }).filter(log => {
    if (role === 'STUDENT') {
      const allowedModules = ['assignments', 'attendance', 'notes', 'results', 'certificates', 'queries'];
      return allowedModules.some(m => log.module.toLowerCase().includes(m)) || log.userId === user?.id;
    }
    if (role.includes('TEACHER')) {
      const allowedModules = ['attendance', 'assignments', 'notes', 'examinations', 'queries', 'results'];
      return allowedModules.some(m => log.module.toLowerCase().includes(m)) || log.userId === user?.id;
    }
    if (role === 'PARENT') {
      // Parents see activities related to linked children or general notifications/announcements
      return true;
    }
    return true; // Admins see all
  });

  const getModuleIcon = (moduleName: string) => {
    const m = moduleName.toLowerCase();
    if (m.includes('assignment') || m.includes('homework')) return BookOpen;
    if (m.includes('attendance')) return Calendar;
    if (m.includes('result') || m.includes('exam')) return Award;
    if (m.includes('note')) return FileText;
    if (m.includes('quer') || m.includes('message')) return MessageCircle;
    return Activity;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> SUCCESS</span>;
      case 'FAILURE':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> FAILED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center gap-1"><Clock className="w-3 h-3" /> WARNING</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
              Role: {role}
            </span>
            <span className="text-xs text-slate-400">• Immutable Audit Trail</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Activity & Work History</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time personalized audit logs and operational history mapped to your institutional permissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchActivityHistory}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition ${
              modeConfig.isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh History
          </button>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search action, description, user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs transition outline-none ${
              modeConfig.isDark
                ? 'bg-slate-900 border-slate-800 text-white focus:border-indigo-500'
                : 'bg-white border-slate-200 text-slate-900 focus:border-indigo-500'
            }`}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          {['ALL', 'assignments', 'attendance', 'results', 'queries', 'auth'].map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition whitespace-nowrap ${
                selectedModule === mod
                  ? `bg-gradient-to-tr ${accentConfig.gradientClass} text-white shadow-md`
                  : modeConfig.isDark ? 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {/* Content State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[350px] gap-3">
          <Loader2 className={`w-8 h-8 animate-spin ${accentConfig.textPrimaryClass}`} />
          <p className={`text-xs ${modeConfig.textMuted}`}>Loading activity records...</p>
        </div>
      ) : error ? (
        <div className={`p-8 rounded-2xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold">Failed to Load Activity History</h2>
          <p className="text-xs max-w-md mx-auto">{error}</p>
          <button
            onClick={fetchActivityHistory}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 mx-auto shadow-md"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className={`p-12 rounded-3xl border text-center space-y-4 ${modeConfig.isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Activity className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold">No Activity Records Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no recorded activities matching your current filters or role permissions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLogs.map((log) => {
            const IconComponent = getModuleIcon(log.module);
            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  modeConfig.isDark ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className={`p-2.5 rounded-xl mt-0.5 ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass} shrink-0`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold font-mono text-indigo-500 dark:text-indigo-400">
                        {log.action}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${modeConfig.isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                        {log.module}
                      </span>
                      {getStatusBadge(log.status)}
                    </div>
                    <p className={`text-xs ${modeConfig.isDark ? 'text-slate-200' : 'text-slate-800'} leading-relaxed`}>
                      {log.description}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400">
                      {log.userName && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" /> {log.userName} ({log.userRole || 'USER'})
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2 py-1 rounded">
                    ID: {log.id.substring(0, 8)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
