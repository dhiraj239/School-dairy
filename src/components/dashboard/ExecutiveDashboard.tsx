import React from 'react';
import { motion } from 'motion/react';
import {
  Award,
  GraduationCap,
  Calendar,
  BookOpen,
  Sparkles,
  Megaphone,
  MessageCircle,
  HelpCircle,
  Bell,
  Users,
  ShieldCheck,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  Layers,
  Palette,
  Sun,
  Moon,
  Check,
  FileCheck2,
  Activity,
  ShieldAlert,
  Search,
} from 'lucide-react';
import { useTheme, ACCENT_PALETTES, THEME_MODES, ThemeAccent, ThemeMode } from '../../context/ThemeContext.js';
import { useToast } from '../../context/ToastContext.js';

interface ExecutiveDashboardProps {
  onNavigate: (view: string) => void;
  selectedPersona: {
    id: string;
    name: string;
    role: string;
    label: string;
    icon: React.ElementType;
  };
  onSelectPersona: (persona: any) => void;
  personas: Array<{
    id: string;
    name: string;
    role: string;
    label: string;
    icon: React.ElementType;
  }>;
}

export default function ExecutiveDashboard({
  onNavigate,
  selectedPersona,
  onSelectPersona,
  personas,
}: ExecutiveDashboardProps) {
  const PersonaIcon = selectedPersona.icon || Users;
  const { accent, mode, accentConfig, modeConfig, setAccent, setMode } = useTheme();
  const { showToast } = useToast();

  const handlePersonaChange = (p: any) => {
    onSelectPersona(p);
    showToast('success', 'Persona Switched', `Now acting as ${p.name} (${p.label})`, 3000);
  };

  const handleThemeChange = (newMode: ThemeMode) => {
    setMode(newMode);
    showToast('info', 'Interface Updated', `Theme set to ${newMode.toUpperCase()} mode`, 2000);
  };

  const handleAccentChange = (newAccent: ThemeAccent) => {
    setAccent(newAccent);
    showToast('success', 'Color Palette Updated', `Applied ${newAccent} accent theme`, 2000);
  };

  const quickLaunch = [
    {
      id: 'analytics',
      title: 'Institutional Analytics',
      stage: 'Stage 20',
      desc: 'Real-time telemetry, engagement metrics, assignment completion, and uptime tracking',
      icon: Activity,
      color: 'from-purple-500/25 to-indigo-500/10 border-purple-500/30 text-purple-400',
      badge: 'Telemetry',
    },
    {
      id: 'audit',
      title: 'Immutable Audit Logs',
      stage: 'Stage 20',
      desc: 'High-risk action compliance trails, security monitoring, and tamper-resistant logs',
      icon: ShieldAlert,
      color: 'from-rose-500/25 to-pink-500/10 border-rose-500/30 text-rose-400',
      badge: 'Compliance',
    },
    {
      id: 'search',
      title: 'Unified Search',
      stage: 'Stage 20',
      desc: 'Authorization-aware cross-module search across all students, staff, and records',
      icon: Search,
      color: 'from-sky-500/25 to-cyan-500/10 border-sky-500/30 text-sky-400',
      badge: 'Index Engine',
    },
    {
      id: 'certificates',
      title: 'Certificates & Credentials',
      stage: 'Stage 18',
      desc: 'Transfer Certificates, Academic Honors, Public QR Verification, and Tamper-Proof Seals',
      icon: FileCheck2,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
      badge: 'QR Verified',
    },
    {
      id: 'results',
      title: 'Results & Report Cards',
      stage: 'Stage 17',
      desc: 'CBSE 9-Point Scale, Section 66 Publication Workflow, and Printable Marksheets',
      icon: Award,
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
      badge: 'CBSE Compliant',
    },
    {
      id: 'examinations',
      title: 'Examinations & Seating',
      stage: 'Stage 16',
      desc: 'Master examination timetables, room seating arrangements, and hall tickets',
      icon: GraduationCap,
      color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400',
      badge: 'Term 2 Active',
    },
    {
      id: 'timetable',
      title: 'Master Timetable',
      stage: 'Stage 10',
      desc: 'Weekly class schedule matrix, teacher period allocations, and conflict checks',
      icon: BookOpen,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
      badge: 'Conflict Free',
    },
    {
      id: 'assignments',
      title: 'Assignments & Homework',
      stage: 'Stage 9',
      desc: 'Classroom homework distribution, digital submissions, and teacher evaluations',
      icon: BookOpen,
      color: 'from-purple-500/20 to-violet-500/10 border-purple-500/30 text-purple-400',
      badge: '3 Due Today',
    },
    {
      id: 'announcements',
      title: 'School Circulars',
      stage: 'Stage 11',
      desc: 'Institutional notices, principal broadcasts, and targeted circulars',
      icon: Megaphone,
      color: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-400',
      badge: '2 New',
    },
    {
      id: 'messaging',
      title: 'Academic Messaging',
      stage: 'Stage 12',
      desc: 'Study circles, parent-teacher collaboration threads, and faculty sync',
      icon: MessageCircle,
      color: 'from-indigo-500/20 to-blue-500/10 border-indigo-500/30 text-indigo-400',
      badge: 'Live Channels',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={containerVariants}
      className="space-y-6 pb-12"
    >
      {/* Welcome Hero Banner */}
      <motion.div
        variants={itemVariants}
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 shadow-2xl transition-all ${
          modeConfig.isDark
            ? 'bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-slate-800'
            : 'bg-gradient-to-r from-white via-slate-50 to-slate-100 border-slate-200'
        }`}
      >
        <div
          className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: accentConfig.primaryColor }}
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${accentConfig.badgeClass}`}>
                Institutional Portal
              </span>
              <span className={`text-xs ${modeConfig.textMuted}`}>Oakridge International Academy · CBSE Affiliated</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {selectedPersona.name}
            </h1>
            <p className={`text-xs sm:text-sm max-w-2xl leading-relaxed ${modeConfig.isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Operating as <strong className={accentConfig.textPrimaryClass}>{selectedPersona.label}</strong>. You have full access to view and manage academic modules, evaluations, examination rosters, and institutional communications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('results')}
              className={`px-4 py-2.5 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg ${accentConfig.btnPrimaryClass}`}
            >
              <Award className="w-4 h-4" />
              <span>Explore Stage 17 Results</span>
            </button>
            <button
              onClick={() => onNavigate('examinations')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition ${
                modeConfig.isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Exam Timetables</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Interactive Theme & Accent Color Bar */}
      <div
        className={`p-5 rounded-2xl border shadow-lg transition-all ${
          modeConfig.isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg bg-gradient-to-tr ${accentConfig.gradientClass} text-white shadow-sm`}>
                <Palette className="w-4 h-4" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold tracking-tight">Theme & Color Palette</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${accentConfig.badgeClass}`}>
                {accentConfig.name}
              </span>
            </div>
            <p className={`text-xs ${modeConfig.textMuted}`}>
              Select your preferred color theme or switch between Dark, Light, and Charcoal styles.
            </p>
          </div>

          {/* Swatches & Mode Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/40 border border-slate-800">
              {Object.values(ACCENT_PALETTES).map((pal) => {
                const isSelected = accent === pal.id;
                return (
                  <button
                    key={pal.id}
                    onClick={() => handleAccentChange(pal.id as ThemeAccent)}
                    title={`${pal.name} (${pal.tag})`}
                    className={`w-7 h-7 rounded-lg transition-all flex items-center justify-center relative group ${
                      isSelected ? 'ring-2 ring-white scale-110 shadow-md' : 'opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{ backgroundColor: pal.primaryColor }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                  </button>
                );
              })}
            </div>

            {/* Mode Selectors */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/40 border border-slate-800">
              {Object.values(THEME_MODES).map((m) => {
                const isSelected = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleThemeChange(m.id as ThemeMode)}
                    title={m.name}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.id === 'dark' && <Moon className="w-3.5 h-3.5 inline mr-1" />}
                    {m.id === 'light' && <Sun className="w-3.5 h-3.5 inline mr-1" />}
                    {m.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -5 }}
          className={`border rounded-2xl p-5 shadow-lg flex items-center justify-between transition-all ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800/80' : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-1">
            <span className={`text-xs font-semibold ${modeConfig.textMuted}`}>Total Enrolled Students</span>
            <div className="text-2xl font-bold tracking-tight">1,420</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>100% Enrolled (Grades 1–12)</span>
            </div>
          </div>
          <div className={`p-3 rounded-xl ${accentConfig.bgSubtleClass} ${accentConfig.textPrimaryClass} border ${accentConfig.borderSubtleClass}`}>
            <Users className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className={`border rounded-2xl p-5 shadow-lg flex items-center justify-between transition-all ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800/80' : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-1">
            <span className={`text-xs font-semibold ${modeConfig.textMuted}`}>Today's Attendance</span>
            <div className="text-2xl font-bold tracking-tight">96.4%</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Class 10-A: 98.2%</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className={`border rounded-2xl p-5 shadow-lg flex items-center justify-between transition-all ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800/80' : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-1">
            <span className={`text-xs font-semibold ${modeConfig.textMuted}`}>Term 2 Results Status</span>
            <div className="text-2xl font-bold tracking-tight">Published</div>
            <div className={`flex items-center gap-1 text-[11px] font-semibold ${accentConfig.textPrimaryClass}`}>
              <Award className="w-3.5 h-3.5" />
              <span>CBSE 9-Point Scale</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Award className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className={`border rounded-2xl p-5 shadow-lg flex items-center justify-between transition-all ${
            modeConfig.isDark ? 'bg-slate-900 border-slate-800/80' : 'bg-white border-slate-200'
          }`}
        >
          <div className="space-y-1">
            <span className={`text-xs font-semibold ${modeConfig.textMuted}`}>Active Exam Schedule</span>
            <div className="text-2xl font-bold tracking-tight">Final Boards</div>
            <div className="flex items-center gap-1 text-[11px] text-blue-500 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>Starts March 2, 2026</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
        </motion.div>
      </motion.div>

      {/* Quick Launch Launchpad Grid */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Layers className={`w-4 h-4 ${accentConfig.textPrimaryClass}`} />
            Institutional Workbenches & Stage Modules
          </h2>
          <span className={`text-xs ${modeConfig.textMuted}`}>17 Functional Stages</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLaunch.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(item.id)}
                className={`p-5 rounded-2xl bg-gradient-to-br ${item.color} ${
                  modeConfig.isDark ? 'bg-slate-900' : 'bg-white'
                } border cursor-pointer transition-all duration-200 shadow-lg group relative overflow-hidden flex flex-col justify-between`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`p-2.5 rounded-xl border ${
                        modeConfig.isDark ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          modeConfig.isDark ? 'bg-slate-950/80 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}
                      >
                        {item.stage}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${accentConfig.badgeClass}`}>
                        {item.badge}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold transition-colors flex items-center gap-1.5">
                      <span>{item.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${modeConfig.textMuted}`}>{item.desc}</p>
                  </div>
                </div>

                <div className={`pt-4 mt-2 border-t flex items-center justify-between text-[11px] font-semibold ${
                  modeConfig.isDark ? 'border-slate-800/60' : 'border-slate-200'
                } ${accentConfig.textPrimaryClass}`}>
                  <span>Open Module</span>
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                  >
                    →
                  </motion.span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Two Column Section: Notices & Persona Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Notices & Schedule */}
        <div className="lg:col-span-2 space-y-4">
          <div
            className={`border rounded-2xl p-5 shadow-xl space-y-4 ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Megaphone className={`w-4 h-4 ${accentConfig.textPrimaryClass}`} />
                Latest Official Circulars & Notices
              </h3>
              <button
                onClick={() => onNavigate('announcements')}
                className={`text-xs font-semibold ${accentConfig.textPrimaryClass} hover:underline`}
              >
                View all →
              </button>
            </div>

            <div className="space-y-3">
              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  modeConfig.isDark ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">Annual Science & Innovation Exhibition 2026</span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 uppercase">
                    HIGH PRIORITY
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${modeConfig.textMuted}`}>
                  Registrations for inter-school physics, chemistry, and robotics exhibits are now open for Class 9 to 12.
                </p>
                <div className={`text-[10px] pt-1 ${modeConfig.textMuted}`}>Target: Students & Faculty · Academic Term 2</div>
              </div>

              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  modeConfig.isDark ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">Term 2 Parent-Teacher Consultation Schedule</span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                    EVENT
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${modeConfig.textMuted}`}>
                  Individual slot booking for Class 10 academic performance reviews is now live in the Parent Portal.
                </p>
                <div className={`text-[10px] pt-1 ${modeConfig.textMuted}`}>Target: Parents & Teachers · Section 10-A</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Test Personas */}
        <div className="space-y-4">
          <div
            className={`border rounded-2xl p-5 shadow-xl space-y-3 ${
              modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Users className={`w-4 h-4 ${accentConfig.textPrimaryClass}`} />
              Role Personas & RBAC Scopes
            </h3>
            <p className={`text-xs leading-relaxed ${modeConfig.textMuted}`}>
              Switch roles to experience how the portal adapts to administrators, teachers, students, and parents.
            </p>

            <div className="space-y-2 pt-1">
              {personas.map((p) => {
                const isSelected = selectedPersona.id === p.id;
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => handlePersonaChange(p)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? `${accentConfig.bgSubtleClass} border ${accentConfig.borderSubtleClass} ring-1`
                        : modeConfig.isDark
                        ? 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/60'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-2 rounded-lg ${
                          isSelected ? `bg-gradient-to-tr ${accentConfig.gradientClass} text-white` : modeConfig.isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{p.name}</div>
                        <div className={`text-[10px] truncate ${modeConfig.textMuted}`}>{p.label}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold text-white shadow-sm bg-gradient-to-r ${accentConfig.gradientClass}`}>
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

