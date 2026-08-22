/**
 * @file School Diary Application Entry Point
 * @module @school-diary/frontend/App
 * @description Modern executive shell featuring categorized sidebar navigation, command palette, global header, and multi-stage workbenches.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  BookOpen,
  Users,
  GraduationCap,
  CreditCard,
} from 'lucide-react';
import { AuthProvider, useAuth } from '../frontend/src/store/authStore.js';
import { ThemeProvider, useTheme } from './context/ThemeContext.js';
import { ToastProvider } from './context/ToastContext.js';
import AdminPortal from './components/portals/AdminPortal.js';
import TeacherPortal from './components/portals/TeacherPortal.js';
import StudentPortal from './components/portals/StudentPortal.js';
import ParentPortal from './components/portals/ParentPortal.js';
import { LoginPage } from '../frontend/src/pages/login.js';
import { RegisterPage } from '../frontend/src/pages/register.js';
import { ForgotPasswordPage } from '../frontend/src/pages/forgot-password.js';
import { ResetPasswordPage } from '../frontend/src/pages/reset-password.js';
import { AuthWorkbench } from '../frontend/src/features/auth/AuthWorkbench.js';
import { RbacWorkbench } from '../frontend/src/features/rbac/RbacWorkbench.js';
import { DatabaseWorkbench } from '../frontend/src/features/database/DatabaseWorkbench.js';
import { UserManagementWorkbench } from '../frontend/src/features/users/UserManagementWorkbench.js';
import { SchoolStructureWorkbench } from '../frontend/src/features/structure/SchoolStructureWorkbench.js';
import { AttendanceWorkbench } from '../frontend/src/features/attendance/AttendanceWorkbench.js';
import ClassroomNotesWorkbench from '../frontend/src/features/classroom-notes/ClassroomNotesWorkbench.js';
import AssignmentsWorkbench from '../frontend/src/features/assignments/AssignmentsWorkbench.js';
import AnnouncementsWorkbench from '../frontend/src/features/announcements/AnnouncementsWorkbench.js';
import TimetableWorkbench from '../frontend/src/features/timetable/TimetableWorkbench.js';
import MessagingWorkbench from '../frontend/src/features/messaging/MessagingWorkbench.js';
import NotificationsWorkbench from '../frontend/src/features/notifications/NotificationsWorkbench.js';
import { QueriesWorkbench } from "../frontend/src/features/queries/QueriesWorkbench.js";
import { EventsWorkbench } from '../frontend/src/features/events/EventsWorkbench.js';
import { ExaminationsWorkbench } from '../frontend/src/features/examinations/ExaminationsWorkbench.js';
import { ResultsWorkbench } from '../frontend/src/features/results/ResultsWorkbench.js';
import CertificatesWorkbench from '../frontend/src/features/certificates/CertificatesWorkbench.js';
import AuditSearchAnalyticsWorkbench from '../frontend/src/features/audit/AuditSearchAnalyticsWorkbench.js';
import SecurityTestDashboard from '../frontend/src/features/security/SecurityTestDashboard.js';
import PerformanceDashboard from '../frontend/src/features/performance/PerformanceDashboard.js';
import AccessibilityDashboard from '../frontend/src/features/accessibility/AccessibilityDashboard.js';
import MonitoringDashboard from '../frontend/src/features/monitoring/MonitoringDashboard.js';
import DeploymentDashboard from '../frontend/src/features/deployment/DeploymentDashboard.js';

import AppSidebar from './components/layout/AppSidebar.js';
import AppHeader from './components/layout/AppHeader.js';
import CommandPalette from './components/layout/CommandPalette.js';
import ExecutiveDashboard from './components/dashboard/ExecutiveDashboard.js';
import ActivityHistoryWorkbench from './components/activity/ActivityHistoryWorkbench.js';

export type ViewType =
  | 'dashboard'
  | 'activity-history'
  | 'certificates'
  | 'audit'
  | 'search'
  | 'analytics'
  | 'security-test'
  | 'performance-test'
  | 'accessibility'
  | 'monitoring'
  | 'deployment'
  | 'results'
  | 'examinations'
  | 'events'
  | 'queries'
  | 'notifications'
  | 'messaging'
  | 'announcements'
  | 'timetable'
  | 'assignments'
  | 'notes'
  | 'attendance'
  | 'structure'
  | 'users'
  | 'rbac'
  | 'login'
  | 'register'
  | 'forgot'
  | 'reset'
  | 'workbench'
  | 'database'
  | 'fees';

function AppContent() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { accent, mode, accentConfig, modeConfig } = useTheme();
  const [currentView, setCurrentView] = useState<ViewType>('login');
  const [resetTokenParam, setResetTokenParam] = useState<string>('');
  const [registerRole, setRegisterRole] = useState<string>('STUDENT');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Handle Authentication Redirects
  useEffect(() => {
    if (!isAuthLoading) {
      const authViews: ViewType[] = ['login', 'register', 'forgot', 'reset'];
      if (!isAuthenticated && !authViews.includes(currentView)) {
        setCurrentView('login');
      } else if (isAuthenticated && authViews.includes(currentView)) {
        setCurrentView('dashboard');
      }
    }
  }, [isAuthenticated, isAuthLoading, currentView]);

  // Global keyboard shortcut: Ctrl+K / Cmd+K to open Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigateToReset = (token: string) => {
    setResetTokenParam(token);
    setCurrentView('reset');
  };

  const authViews: ViewType[] = ['login', 'register', 'forgot', 'reset'];
  const showAuthOnly = !isAuthenticated || authViews.includes(currentView);

  if (showAuthOnly) {
    return (
      <div className={`min-h-screen font-sans antialiased flex flex-col items-center justify-center p-4 transition-colors ${modeConfig.bgApp} ${modeConfig.textMain}`}>
        <div className="w-full max-w-4xl mx-auto py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              {currentView === 'login' && (
                <LoginPage
                  onNavigateToRegister={() => {
                    setRegisterRole('STUDENT');
                    setCurrentView('register');
                  }}
                  onNavigateToRegisterRole={(roleCode) => {
                    setRegisterRole(roleCode);
                    setCurrentView('register');
                  }}
                  onNavigateToForgot={() => setCurrentView('forgot')}
                  onNavigateToWorkbench={() => setCurrentView('attendance')}
                />
              )}

              {currentView === 'register' && (
                <RegisterPage
                  initialRole={registerRole}
                  onNavigateToLogin={() => setCurrentView('login')}
                  onNavigateToRegisterRole={(roleCode) => setRegisterRole(roleCode)}
                />
              )}

              {currentView === 'forgot' && (
                <ForgotPasswordPage
                  onNavigateToLogin={() => setCurrentView('login')}
                  onNavigateToReset={handleNavigateToReset}
                />
              )}

              {currentView === 'reset' && (
                <ResetPasswordPage
                  initialToken={resetTokenParam}
                  onNavigateToLogin={() => setCurrentView('login')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans antialiased flex flex-row transition-colors ${
        modeConfig.isDark
          ? `${modeConfig.bgApp} ${modeConfig.textMain}`
          : `${modeConfig.bgApp} ${modeConfig.textMain}`
      }`}
    >
      {/* Collapsible Categorized Sidebar */}
      <AppSidebar
        currentView={currentView}
        onSelectView={(v) => setCurrentView(v as ViewType)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <AppHeader
          currentView={currentView}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onNavigateToNotifications={() => setCurrentView('notifications')}
          onNavigateToDashboard={() => setCurrentView('dashboard')}
        />

        {/* Dynamic Main Body */}
        <main className="flex-1 min-w-0 py-6">
          <div className="workbench-container">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                {currentView === 'dashboard' && (
                  <>
                    {(user?.roleCode === 'SUPER_ADMIN' || user?.roleCode === 'SCHOOL_ADMIN' || !user) && (
                      <AdminPortal user={user} onNavigate={(v) => setCurrentView(v as ViewType)} />
                    )}
                    {(user?.roleCode === 'CLASS_TEACHER' || user?.roleCode === 'SUBJECT_TEACHER') && (
                      <TeacherPortal user={user} onNavigate={(v) => setCurrentView(v as ViewType)} />
                    )}
                    {user?.roleCode === 'STUDENT' && (
                      <StudentPortal user={user} onNavigate={(v) => setCurrentView(v as ViewType)} />
                    )}
                    {user?.roleCode === 'PARENT' && (
                      <ParentPortal user={user} onNavigate={(v) => setCurrentView(v as ViewType)} />
                    )}
                  </>
                )}

                {currentView === 'certificates' && (
                  <CertificatesWorkbench
                    currentRole={user?.roleCode || 'GUEST'}
                    currentUserId={user?.id || 'usr-guest'}
                    currentUserName={user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
                  />
                )}
                {currentView === 'audit' && <AuditSearchAnalyticsWorkbench initialTab="audit" />}
                {currentView === 'search' && <AuditSearchAnalyticsWorkbench initialTab="search" />}
                {currentView === 'analytics' && <AuditSearchAnalyticsWorkbench initialTab="analytics" />}
                {currentView === 'security-test' && <SecurityTestDashboard />}
                {currentView === 'performance-test' && <PerformanceDashboard />}
                {currentView === 'accessibility' && <AccessibilityDashboard />}
                {currentView === 'monitoring' && <MonitoringDashboard />}
                {currentView === 'deployment' && <DeploymentDashboard />}
                {currentView === 'results' && <ResultsWorkbench />}
                {currentView === 'examinations' && <ExaminationsWorkbench />}
                {currentView === 'events' && <EventsWorkbench currentUser={user} />}
                {currentView === 'notifications' && <NotificationsWorkbench />}
                {currentView === 'messaging' && <MessagingWorkbench />}
                {currentView === 'timetable' && <TimetableWorkbench />}
                {currentView === 'announcements' && <AnnouncementsWorkbench />}
                {currentView === 'assignments' && <AssignmentsWorkbench />}
                {currentView === 'queries' && <QueriesWorkbench />}
                {currentView === 'notes' && <ClassroomNotesWorkbench />}
                {currentView === 'attendance' && <AttendanceWorkbench />}
                {currentView === 'structure' && <SchoolStructureWorkbench />}
                {currentView === 'users' && <UserManagementWorkbench />}
                {currentView === 'rbac' && <RbacWorkbench />}

                {currentView === 'login' && (
                  <LoginPage
                    onNavigateToRegister={() => {
                      setRegisterRole('STUDENT');
                      setCurrentView('register');
                    }}
                    onNavigateToRegisterRole={(roleCode) => {
                      setRegisterRole(roleCode);
                      setCurrentView('register');
                    }}
                    onNavigateToForgot={() => setCurrentView('forgot')}
                    onNavigateToWorkbench={() => setCurrentView('attendance')}
                  />
                )}

                {currentView === 'register' && (
                  <RegisterPage
                    initialRole={registerRole}
                    onNavigateToLogin={() => setCurrentView('login')}
                    onNavigateToRegisterRole={(roleCode) => setRegisterRole(roleCode)}
                  />
                )}

                {currentView === 'forgot' && (
                  <ForgotPasswordPage
                    onNavigateToLogin={() => setCurrentView('login')}
                    onNavigateToReset={handleNavigateToReset}
                  />
                )}

                {currentView === 'reset' && (
                  <ResetPasswordPage
                    initialToken={resetTokenParam}
                    onNavigateToLogin={() => setCurrentView('login')}
                  />
                )}

                {currentView === 'workbench' && (
                  <AuthWorkbench onNavigateToLogin={() => setCurrentView('login')} />
                )}

                {currentView === 'database' && <DatabaseWorkbench />}

                {currentView === 'activity-history' && <ActivityHistoryWorkbench />}

                {currentView === 'fees' && (
                  <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-6">
                      <CreditCard className="w-10 h-10 text-blue-500" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Institutional Fee Management</h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                      This module is currently being integrated with the school's financial system. 
                      You will soon be able to view invoices, pay tuition, and track history here.
                    </p>
                    <button 
                      onClick={() => setCurrentView('dashboard')}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition shadow-md shadow-blue-200 dark:shadow-none"
                    >
                      Return to Portal
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Global Footer */}
        <footer
          className={`border-t py-4 mt-auto transition-colors ${
            modeConfig.isDark
              ? 'border-slate-800/80 bg-slate-950/80 text-slate-400'
              : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          <div className="workbench-container">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Oakridge School Diary ERP · Multi-Role Institutional Management Platform</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span>CBSE 9-Point Scale</span>
                <span>·</span>
                <span>17 Workbenches</span>
                <span>·</span>
                <button
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className={`transition ${accentConfig.textPrimaryClass} hover:underline`}
                >
                  Press <kbd className={`px-1.5 py-0.5 border rounded ${modeConfig.isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'}`}>⌘K</kbd> to search
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Command Palette Dialog */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectView={(v) => setCurrentView(v as ViewType)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

