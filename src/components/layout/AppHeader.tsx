import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  LayoutDashboard,
  Search,
  Bell,
  User,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Users,
  ChevronDown,
  LogOut,
  Sparkles,
  Command,
  Check,
  Palette,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../../../frontend/src/store/authStore.js';
import { useTheme } from '../../context/ThemeContext.js';
import NotificationDropdown from './NotificationDropdown.js';
import ThemeSelectorModal from './ThemeSelectorModal.js';

interface AppHeaderProps {
  currentView: string;
  onToggleMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
  onNavigateToNotifications: () => void;
  onNavigateToDashboard?: () => void;
}

export default function AppHeader({
  currentView,
  onToggleMobileSidebar,
  onOpenCommandPalette,
  onNavigateToNotifications,
  onNavigateToDashboard,
}: AppHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { accent, mode, accentConfig, modeConfig, toggleDarkMode } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const getRoleLabel = (roleCode?: string) => {
    switch (roleCode) {
      case 'SUPER_ADMIN': return 'Super Admin';
      case 'SCHOOL_ADMIN': return 'School Admin';
      case 'CLASS_TEACHER': return 'Class Teacher';
      case 'SUBJECT_TEACHER': return 'Subject Teacher';
      case 'STUDENT': return 'Student';
      case 'PARENT': return 'Parent';
      default: return 'Guest';
    }
  };

  const displayName = user ? `${user.firstName} ${user.lastName}` : 'Guest User';
  const displayRole = user ? getRoleLabel(user.roleCode) : 'Guest';
  const DisplayIcon = GraduationCap;

  const getViewTitle = (view: string) => {
    switch (view) {
      case 'dashboard': return { category: 'Overview', title: 'Executive Cockpit & School Health' };
      case 'results': return { category: 'Academics', title: 'Stage 17 · Results & CBSE 9-Point Grading' };
      case 'examinations': return { category: 'Academics', title: 'Stage 16 · Examinations & Seating Management' };
      case 'events': return { category: 'Communication', title: 'Stage 15 · Events & Sports Calendar' };
      case 'queries': return { category: 'Communication', title: 'Stage 14 · Helpdesk & Query Resolution' };
      case 'notifications': return { category: 'Communication', title: 'Stage 13 · Multi-Channel Notifications Dispatcher' };
      case 'messaging': return { category: 'Communication', title: 'Stage 12 · Direct & Group Academic Messaging' };
      case 'announcements': return { category: 'Communication', title: 'Stage 11 · School Announcements & Circulars' };
      case 'timetable': return { category: 'Academics', title: 'Stage 10 · Master Timetable & Schedule Matrix' };
      case 'assignments': return { category: 'Academics', title: 'Stage 9 · Assignments & Homework Portal' };
      case 'notes': return { category: 'Academics', title: 'Stage 8 · Classroom Study Notes & Revision' };
      case 'attendance': return { category: 'Academics', title: 'Stage 7 · Daily Attendance & Roster Tracking' };
      case 'structure': return { category: 'Governance', title: 'Stage 6 · Academic Structure & Hierarchy' };
      case 'users': return { category: 'Governance', title: 'Stage 5 · Institutional User Directory' };
      case 'rbac': return { category: 'Governance', title: 'Stage 4 · Role-Based Access Control (RBAC)' };
      case 'workbench': return { category: 'System', title: 'Stage 3 · Auth & Token Workbench' };
      case 'database': return { category: 'System', title: 'Stage 2 · Relational Schema & Database Explorer' };
      case 'login': return { category: 'Auth', title: 'Sign In to Portal' };
      case 'register': return { category: 'Auth', title: 'Register Account' };
      default: return { category: 'Portal', title: 'School Diary Platform' };
    }
  };

  const viewInfo = getViewTitle(currentView);

  return (
    <header
      className={`sticky top-0 z-30 h-16 backdrop-blur-md border-b transition-colors ${
        modeConfig.isDark
          ? 'bg-slate-900/90 border-slate-800/80 text-slate-100'
          : 'bg-white/90 border-slate-200 text-slate-900'
      }`}
    >
      <div className="workbench-container h-full">
        <div className="h-full flex items-center justify-between gap-3">
      {/* Left side: Hamburger & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className={`md:hidden p-2 rounded-xl transition ${
            modeConfig.isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {currentView !== 'dashboard' && (
          <button
            onClick={onNavigateToDashboard}
            className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border transition text-[11px] font-bold ${
              modeConfig.isDark 
                ? 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Back to</span> Portal
          </button>
        )}

        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentView}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div className={`flex items-center gap-1.5 text-[11px] font-medium ${modeConfig.isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <span>{viewInfo.category}</span>
                <span>/</span>
                <span className={`font-semibold truncate ${accentConfig.textPrimaryClass}`}>{viewInfo.title.split('·')[0]}</span>
              </div>
              <h1 className="text-xs sm:text-sm font-bold tracking-tight truncate">
                {viewInfo.title}
              </h1>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Center / Search bar trigger */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
        <button
          onClick={onOpenCommandPalette}
          className={`w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl border text-xs transition group shadow-inner ${
            modeConfig.isDark
              ? 'bg-slate-950/80 hover:bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            <span>Search modules, stages, or switch role...</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd
              className={`px-1.5 py-0.5 text-[10px] font-mono border rounded ${
                modeConfig.isDark ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-200 text-slate-600 border-slate-300'
              }`}
            >
              ⌘K
            </kbd>
          </div>
        </button>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Color Palette Switcher Button */}
        <button
          onClick={() => setShowThemeModal(true)}
          className={`flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-semibold transition shadow-sm ${
            modeConfig.isDark
              ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-800'
          }`}
          title="Change Color Palette & Theme"
        >
          <div
            className="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-slate-900/30"
            style={{ backgroundColor: accentConfig.primaryColor }}
          />
          <Palette className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden xl:inline text-[11px]">{accentConfig.name.split(' ')[0]}</span>
        </button>

        {/* Quick Dark/Light Toggle */}
        <button
          onClick={toggleDarkMode}
          className={`p-2 rounded-xl transition border ${
            modeConfig.isDark
              ? 'text-slate-400 hover:text-amber-400 hover:bg-slate-800 border-transparent hover:border-slate-700'
              : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100 border-transparent hover:border-slate-200'
          }`}
          title={modeConfig.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {modeConfig.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Mobile search icon */}
        <button
          onClick={onOpenCommandPalette}
          className={`lg:hidden p-2 rounded-xl transition ${
            modeConfig.isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
          title="Search modules"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border text-xs transition shadow-sm ${
              modeConfig.isDark
                ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700 text-slate-200'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-800'
            }`}
          >
            <div className={`p-1 rounded-lg ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass}`}>
              <DisplayIcon className="w-3.5 h-3.5" />
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold truncate max-w-[120px] leading-tight">
                {displayName}
              </div>
              <div className={`text-[10px] ${modeConfig.textMuted} leading-none`}>
                {displayRole}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className={`absolute right-0 top-12 w-64 border rounded-2xl shadow-2xl z-50 p-2 space-y-1 ${
                  modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="p-2 space-y-2">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Authenticated Profile
                  </div>
                  <div className={`p-3 rounded-xl border ${modeConfig.isDark ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="text-xs font-bold">{displayName}</p>
                    <p className={`text-[10px] ${modeConfig.textMuted}`}>{user?.email || 'No active email'}</p>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition text-xs font-bold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out Session
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Dropdown Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className={`p-2 rounded-xl relative transition border border-transparent ${
              modeConfig.isDark
                ? 'text-slate-400 hover:text-white hover:bg-slate-800 hover:border-slate-800'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200'
            }`}
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full animate-pulse ring-2"
              style={{ backgroundColor: accentConfig.primaryColor }}
            />
          </button>

          <NotificationDropdown
            isOpen={showNotifDropdown}
            onClose={() => setShowNotifDropdown(false)}
            onNavigateToNotifications={onNavigateToNotifications}
            personaId={user?.id || 'guest'}
            personaRole={user?.roleCode || 'GUEST'}
          />
        </div>

        {/* Profile / Logout */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <button
              onClick={() => logout()}
              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl border border-transparent hover:border-rose-500/20 transition text-xs font-semibold flex items-center gap-1.5"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xl:inline">Sign Out</span>
            </button>
          </div>
        ) : null}
      </div>

        </div>

      {/* Global Theme Selector Modal */}
      <ThemeSelectorModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
      />
      </div>
    </header>
  );
}

