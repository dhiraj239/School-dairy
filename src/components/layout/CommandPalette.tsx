import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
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
  Activity,
  Database,
  LayoutDashboard,
  ShieldCheck,
  User,
  X,
  ArrowRight,
  Command,
  Palette,
  Sun,
  Moon,
  FileCheck2,
} from 'lucide-react';
import { useTheme, ACCENT_PALETTES, THEME_MODES, ThemeAccent, ThemeMode } from '../../context/ThemeContext.js';

export interface CommandItem {
  id: string;
  title: string;
  category: 'Academics' | 'Communication' | 'Governance' | 'Developer' | 'Personas' | 'Appearance';
  stage?: string;
  description: string;
  icon: React.ElementType;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectView: (view: string) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectView,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { accent, mode, accentConfig, modeConfig, setAccent, setMode } = useTheme();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global key listener for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const items: CommandItem[] = [
    {
      id: 'dashboard',
      title: 'Executive Dashboard & Metrics',
      category: 'Academics',
      description: 'Institutional metrics, launchpad, and daily activity overview',
      icon: LayoutDashboard,
      action: () => { onSelectView('dashboard'); onClose(); }
    },
    {
      id: 'analytics',
      title: 'Institutional Analytics & Telemetry',
      stage: 'Stage 20',
      category: 'Governance',
      description: 'System engagement metrics, active users, assignment completion, and uptime telemetry',
      icon: Activity,
      action: () => { onSelectView('analytics'); onClose(); }
    },
    {
      id: 'audit',
      title: 'Immutable Audit Logs & Compliance',
      stage: 'Stage 20',
      category: 'Governance',
      description: 'High-risk action trails, authentication attempts, and compliance reports',
      icon: ShieldAlert,
      action: () => { onSelectView('audit'); onClose(); }
    },
    {
      id: 'search',
      title: 'Unified Authorization-Aware Search',
      stage: 'Stage 20',
      category: 'Governance',
      description: 'Query across all institutional modules with relevance ranking',
      icon: Search,
      action: () => { onSelectView('search'); onClose(); }
    },
    {
      id: 'certificates',
      title: 'Certificates & Official Credentials',
      stage: 'Stage 18',
      category: 'Academics',
      description: 'Transfer Certificates, Academic Honors, Public QR Verification, and Tamper-Proof Seals',
      icon: FileCheck2,
      action: () => { onSelectView('certificates'); onClose(); }
    },
    {
      id: 'results',
      title: 'Results & Report Cards',
      stage: 'Stage 17',
      category: 'Academics',
      description: 'CBSE 9-Point Scale, publication approval workflow, and printable marksheet',
      icon: Award,
      action: () => { onSelectView('results'); onClose(); }
    },
    {
      id: 'examinations',
      title: 'Examinations & Seating',
      stage: 'Stage 16',
      category: 'Academics',
      description: 'Exam scheduling, exam centers, hall ticket generation, and conflict audits',
      icon: GraduationCap,
      action: () => { onSelectView('examinations'); onClose(); }
    },
    {
      id: 'events',
      title: 'Events & Sports Calendar',
      stage: 'Stage 15',
      category: 'Communication',
      description: 'School events, sports meets, RSVP management, and calendar feeds',
      icon: Calendar,
      action: () => { onSelectView('events'); onClose(); }
    },
    {
      id: 'queries',
      title: 'Helpdesk & Student Queries',
      stage: 'Stage 14',
      category: 'Communication',
      description: 'Parent/student query tickets, staff assignment, and response tracking',
      icon: HelpCircle,
      action: () => { onSelectView('queries'); onClose(); }
    },
    {
      id: 'notifications',
      title: 'Multi-Channel Notifications',
      stage: 'Stage 13',
      category: 'Communication',
      description: 'In-app feed, email/SMS preferences, unread receipts, and alert triggers',
      icon: Bell,
      action: () => { onSelectView('notifications'); onClose(); }
    },
    {
      id: 'messaging',
      title: 'Direct & Group Messaging',
      stage: 'Stage 12',
      category: 'Communication',
      description: 'Role-governed channels, study circles, parent-teacher collaboration',
      icon: MessageCircle,
      action: () => { onSelectView('messaging'); onClose(); }
    },
    {
      id: 'announcements',
      title: 'School Announcements & Circulars',
      stage: 'Stage 11',
      category: 'Communication',
      description: 'Broadcast notices, priority banners, and targeted audience distribution',
      icon: Megaphone,
      action: () => { onSelectView('announcements'); onClose(); }
    },
    {
      id: 'timetable',
      title: 'Master Timetable & Schedules',
      stage: 'Stage 10',
      category: 'Academics',
      description: 'Daily/weekly class routine, teacher allocation, and conflict diagnostics',
      icon: BookOpen,
      action: () => { onSelectView('timetable'); onClose(); }
    },
    {
      id: 'assignments',
      title: 'Assignments & Homework Submissions',
      stage: 'Stage 9',
      category: 'Academics',
      description: 'Subject homework creation, student turn-in, and teacher grading',
      icon: BookOpen,
      action: () => { onSelectView('assignments'); onClose(); }
    },
    {
      id: 'notes',
      title: 'Classroom Study Notes',
      stage: 'Stage 8',
      category: 'Academics',
      description: 'Faculty classroom notes, revision summaries, and subject resources',
      icon: BookOpen,
      action: () => { onSelectView('notes'); onClose(); }
    },
    {
      id: 'attendance',
      title: 'Daily Attendance Registers',
      stage: 'Stage 7',
      category: 'Academics',
      description: 'Student & teacher attendance, period rosters, and leave approvals',
      icon: Sparkles,
      action: () => { onSelectView('attendance'); onClose(); }
    },
    {
      id: 'structure',
      title: 'School Structure & Hierarchy',
      stage: 'Stage 6',
      category: 'Governance',
      description: 'Grades, classes, sections, subject mappings, and academic years',
      icon: Layers,
      action: () => { onSelectView('structure'); onClose(); }
    },
    {
      id: 'users',
      title: 'User & Staff Directory',
      stage: 'Stage 5',
      category: 'Governance',
      description: 'Student, teacher, parent, and admin profile management & enrollment',
      icon: Users,
      action: () => { onSelectView('users'); onClose(); }
    },
    {
      id: 'rbac',
      title: 'RBAC Roles & Permissions',
      stage: 'Stage 4',
      category: 'Governance',
      description: 'Role-based permission matrices, tenant boundaries, and access audits',
      icon: ShieldAlert,
      action: () => { onSelectView('rbac'); onClose(); }
    },
    {
      id: 'workbench',
      title: 'Authentication & Session Workbench',
      stage: 'Stage 3',
      category: 'Developer',
      description: 'JWT token lifecycle, session inspection, and password verification',
      icon: Activity,
      action: () => { onSelectView('workbench'); onClose(); }
    },
    {
      id: 'database',
      title: 'Database Schema & Tables',
      stage: 'Stage 2',
      category: 'Developer',
      description: 'Relational data models, table indexes, and ERD documentation',
      icon: Database,
      action: () => { onSelectView('database'); onClose(); }
    },
  ];

  // Add Theme/Color Palette Actions
  Object.values(ACCENT_PALETTES).forEach((pal) => {
    items.push({
      id: `theme-accent-${pal.id}`,
      title: `Set Color Theme: ${pal.name}`,
      category: 'Appearance',
      stage: pal.tag,
      description: `Switch primary accent color palette to ${pal.name} (${pal.primaryColor})`,
      icon: Palette,
      action: () => {
        setAccent(pal.id as ThemeAccent);
        onClose();
      },
    });
  });

  // Add Theme Modes
  Object.values(THEME_MODES).forEach((m) => {
    items.push({
      id: `theme-mode-${m.id}`,
      title: `Switch Theme Mode: ${m.name}`,
      category: 'Appearance',
      stage: m.isDark ? 'Dark' : 'Light',
      description: m.description,
      icon: m.isDark ? Moon : Sun,
      action: () => {
        setMode(m.id as ThemeMode);
        onClose();
      },
    });
  });



  const filteredItems = items.filter((item) => {
    const term = query.toLowerCase().trim();
    if (!term) return true;
    return (
      item.title.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term) ||
      (item.stage && item.stage.toLowerCase().includes(term))
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className={`w-full max-w-2xl border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh] ${
          modeConfig.isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Search Input Bar */}
        <div
          className={`p-4 border-b flex items-center gap-3 ${
            modeConfig.isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <Search className={`w-5 h-5 ${accentConfig.textPrimaryClass} shrink-0`} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search modules, color themes, stages, or personas... (e.g. 'emerald', 'light', 'results')"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className={`w-full bg-transparent text-sm focus:outline-none ${
              modeConfig.isDark ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
            }`}
          />
          <kbd
            className={`hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono border rounded-md ${
              modeConfig.isDark ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-200 text-slate-600 border-slate-300'
            }`}
          >
            ESC
          </kbd>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition sm:hidden ${
              modeConfig.isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className={`py-12 text-center text-xs ${modeConfig.textMuted}`}>
              No matching modules, colors, or actions found for "{query}"
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? `${accentConfig.activeNavClass}`
                      : modeConfig.isDark
                      ? 'text-slate-300 hover:bg-slate-800/60'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isSelected
                          ? 'bg-black/20 text-white'
                          : modeConfig.isDark
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold truncate">{item.title}</span>
                        {item.stage && (
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                              isSelected
                                ? 'bg-black/30 text-white'
                                : modeConfig.isDark
                                ? 'bg-slate-800 text-slate-400 border border-slate-700/60'
                                : 'bg-slate-200 text-slate-600 border border-slate-300'
                            }`}
                          >
                            {item.stage}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[11px] truncate leading-tight mt-0.5 ${
                          isSelected ? 'text-white/80' : modeConfig.textMuted
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-black/30 text-white'
                          : modeConfig.isDark
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.category}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div
          className={`p-3 border-t flex items-center justify-between text-[11px] font-mono ${
            modeConfig.isDark ? 'border-slate-800 bg-slate-950/80 text-slate-500' : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
        >
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>Oakridge Platform · {accentConfig.name} Theme</span>
        </div>
      </div>
    </div>
  );
}

