import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Award,
  GraduationCap,
  Calendar,
  HelpCircle,
  Bell,
  MessageCircle,
  Megaphone,
  BookOpen,
  Sparkles,
  Layers,
  Users,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Database,
  LogIn,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Search,
  Gauge,
  Eye,
  Server,
  Rocket,
  School,
  Sparkle,
  X,
  Palette,
  FileCheck2,
} from 'lucide-react';
import { useAuth } from '../../../frontend/src/store/authStore.js';
import { useTheme } from '../../context/ThemeContext.js';

interface NavItem {
  id: string;
  label: string;
  stage?: string;
  icon: React.ElementType;
  badge?: string;
  roles?: string[]; // Optional role restriction
}

interface NavCategory {
  title: string;
  items: NavItem[];
  roles?: string[]; // Optional role restriction for category
}

interface AppSidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function AppSidebar({
  currentView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  const [filterText, setFilterText] = useState('');
  const { accent, mode, accentConfig, modeConfig } = useTheme();
  const { user, isAuthenticated } = useAuth();

  const role = user?.roleCode || 'GUEST';

  const authCategories: NavCategory[] = [
    {
      title: 'Authentication',
      items: [
        { id: 'login', label: 'Sign In / Login', icon: LogIn },
        { id: 'register', label: 'Register Account', icon: UserPlus },
      ],
    },
  ];

  const categories: NavCategory[] = [
    {
      title: 'Main Hub',
      items: [
        { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
        { id: 'activity-history', label: 'Activity & Work History', stage: 'S7', icon: Activity },
      ],
    },
    {
      title: 'Academics & Evaluations',
      roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER', 'STUDENT', 'PARENT'],
      items: [
        { id: 'certificates', label: 'Certificates & Credentials', stage: 'S18', icon: FileCheck2, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER'] },
        { id: 'results', label: 'Results & Report Cards', stage: 'S17', icon: Award },
        { id: 'examinations', label: 'Examinations & Seating', stage: 'S16', icon: GraduationCap, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER'] },
        { id: 'timetable', label: 'Master Timetable', stage: 'S10', icon: BookOpen },
        { id: 'assignments', label: 'Assignments & Homework', stage: 'S9', icon: BookOpen },
        { id: 'notes', label: 'Classroom Study Notes', stage: 'S8', icon: BookOpen },
        { id: 'attendance', label: 'Daily Attendance', stage: 'S7', icon: Sparkles },
      ],
    },
    {
      title: 'Communications & Services',
      items: [
        { id: 'announcements', label: 'School Announcements', stage: 'S11', icon: Megaphone },
        { id: 'messaging', label: 'Direct & Group Chat', stage: 'S12', icon: MessageCircle },
        { id: 'events', label: 'Events & Sports Calendar', stage: 'S15', icon: Calendar },
        { id: 'queries', label: 'Helpdesk & Queries', stage: 'S14', icon: HelpCircle },
        { id: 'notifications', label: 'Notifications Dispatcher', stage: 'S13', icon: Bell },
      ],
    },
    {
      title: 'Institutional Governance',
      roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'],
      items: [
        { id: 'analytics', label: 'Analytics & Telemetry', stage: 'S20', icon: Activity },
        { id: 'audit', label: 'Immutable Audit Logs', stage: 'S20', icon: ShieldAlert },
        { id: 'search', label: 'Unified Search', stage: 'S20', icon: Search },
        { id: 'security-test', label: 'Security Penetration Suite', stage: 'S21', icon: ShieldCheck },
        { id: 'performance-test', label: 'Performance & Load Tests', stage: 'S22', icon: Gauge },
        { id: 'accessibility', label: 'Accessibility & Responsive', stage: 'S23', icon: Eye },
        { id: 'monitoring', label: 'Monitoring, Backup & Recovery', stage: 'S24', icon: Server },
        { id: 'deployment', label: 'Production Deployment & Go-Live', stage: 'S25', icon: Rocket },
        { id: 'structure', label: 'Academic Structure', stage: 'S6', icon: Layers },
        { id: 'users', label: 'User & Staff Directory', stage: 'S5', icon: Users },
        { id: 'rbac', label: 'RBAC Roles & Policies', stage: 'S4', icon: ShieldAlert },
      ],
    },
    {
      title: 'System & Diagnostics',
      roles: ['SUPER_ADMIN'],
      items: [
        { id: 'workbench', label: 'Auth Workbench', stage: 'S3', icon: Activity },
        { id: 'database', label: 'Database Schema', stage: 'S2', icon: Database },
      ],
    },
  ];

  const activeCategories = isAuthenticated ? categories : authCategories;

  const filteredCategories = activeCategories
    .filter(cat => !cat.roles || cat.roles.includes(role))
    .map(cat => ({
      ...cat,
      items: cat.items.filter(item => !item.roles || item.roles.includes(role))
    }))
    .filter(cat => cat.items.length > 0);

  const handleItemClick = (id: string) => {
    onSelectView(id);
    if (isMobileOpen) {
      onCloseMobile();
    }
  };

  const filterItem = (item: NavItem) => {
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return item.label.toLowerCase().includes(q) || (item.stage && item.stage.toLowerCase().includes(q));
  };

  const sidebarContent = (
    <div
      className={`flex flex-col h-full border-r transition-colors ${
        modeConfig.isDark
          ? 'bg-slate-900/95 border-slate-800 text-slate-300'
          : 'bg-white border-slate-200 text-slate-700'
      }`}
    >
      {/* Brand Top */}
      <div
        className={`p-4 border-b flex items-center justify-between gap-3 ${
          modeConfig.isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div
          onClick={() => handleItemClick('dashboard')}
          className="flex items-center gap-3 cursor-pointer group min-w-0"
        >
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${accentConfig.gradientClass} flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform shrink-0`}
          >
            <School className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h2 className="text-xs font-bold tracking-tight truncate transition">
                Oakridge Academy
              </h2>
              <p className={`text-[10px] ${modeConfig.textMuted} truncate`}>School Diary ERP</p>
            </div>
          )}
        </div>

        {/* Collapse toggle on Desktop */}
        <button
          onClick={onToggleCollapse}
          className={`hidden md:flex p-1.5 rounded-lg transition ${
            modeConfig.isDark
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Close button on Mobile */}
        <button
          onClick={onCloseMobile}
          className={`md:hidden p-1.5 rounded-lg transition ${
            modeConfig.isDark
              ? 'text-slate-400 hover:text-white hover:bg-slate-800'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Optional Search Filter (Only when expanded) */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3 border-b ${modeConfig.isDark ? 'border-slate-800/80' : 'border-slate-200'}`}
          >
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter modules..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className={`w-full border rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none transition-all ${
                  modeConfig.isDark
                    ? 'bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30'
                }`}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {filteredCategories.map((category) => {
          const matchingItems = category.items.filter(filterItem);
          if (matchingItems.length === 0) return null;

          return (
            <div key={category.title} className="space-y-1">
              {!isCollapsed && (
                <div
                  className={`px-2 pb-1 text-[10px] font-bold uppercase tracking-wider ${
                    modeConfig.isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {category.title}
                </div>
              )}
              <div className="space-y-0.5">
                {matchingItems.map((item) => {
                  const isActive = currentView === item.id;
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleItemClick(item.id)}
                      title={isCollapsed ? item.label : undefined}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold transition-all group ${
                        isActive
                          ? `${accentConfig.activeNavClass} shadow-lg shadow-indigo-500/20`
                          : modeConfig.isDark
                          ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive
                              ? 'text-white'
                              : modeConfig.isDark
                              ? 'text-slate-400 group-hover:text-slate-200'
                              : 'text-slate-500 group-hover:text-slate-800'
                          }`}
                        />
                        {!isCollapsed && (
                          <motion.span 
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </div>

                      {!isCollapsed && item.stage && (
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                            isActive
                              ? 'bg-black/20 text-white'
                              : modeConfig.isDark
                              ? 'bg-slate-800 text-slate-400 group-hover:text-slate-300'
                              : 'bg-slate-200 text-slate-600 group-hover:text-slate-800'
                          }`}
                        >
                          {item.stage}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tenant Footer Info */}
      {!isCollapsed && (
        <div
          className={`p-3 border-t ${
            modeConfig.isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div
            className={`border rounded-xl p-2.5 space-y-1 ${
              modeConfig.isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Academic Year</span>
              <span className="text-emerald-500 font-mono text-[10px] font-bold">2025–2026</span>
            </div>
            <div className={`flex items-center justify-between text-[10px] ${modeConfig.textMuted}`}>
              <span>CBSE Affiliated</span>
              <span className="font-mono">sch-oakridge-001</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block transition-all duration-200 shrink-0 sticky top-0 h-screen z-40 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
