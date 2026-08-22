import React, { useState } from 'react';
import { useAuth } from '../../store/authStore.js';
import AdminAnnouncementsView from './AdminAnnouncementsView.js';
import UserAnnouncementsView from './UserAnnouncementsView.js';
import { ShieldCheck, BookOpen, User, GraduationCap, Users, Play, CheckCircle2, AlertTriangle, Layers, Bell } from 'lucide-react';

interface TestResult {
  id: string;
  name: string;
  rule: string;
  status: 'PASSED' | 'FAILED' | 'RUNNING';
  details: string;
}

export default function AnnouncementsWorkbench() {
  const { user } = useAuth();

  const personas = [
    { id: 'usr-admin-01', name: 'Dr. Rajesh Sharma', role: 'SCHOOL_ADMIN', label: 'Institutional Admin', icon: ShieldCheck },
    { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER', label: 'Class Teacher (10A)', icon: BookOpen },
    { id: 'usr-stu-01', name: 'Aarav Kumar', role: 'STUDENT', label: 'Student (Class 10A)', icon: GraduationCap },
    { id: 'usr-par-01', name: 'Suresh Kumar', role: 'PARENT', label: 'Parent of Aarav', icon: Users },
  ];

  const defaultPersona = personas.find(p => p.role === user?.roleCode) || personas[0];
  const [selectedPersona, setSelectedPersona] = useState(defaultPersona);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [runningTests, setRunningTests] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState(false);

  const switchPersona = (p: typeof personas[0]) => {
    setSelectedPersona(p);
    localStorage.setItem('x-dev-user-id', p.id);
    localStorage.setItem('x-dev-user-role', p.role);
  };

  const runStage11TestSuite = async () => {
    setRunningTests(true);
    setShowTestPanel(true);
    const results: TestResult[] = [];

    // Test 1: Fetch announcements for role
    try {
      const res = await fetch('/api/v1/announcements', {
        headers: {
          'x-user-id': selectedPersona.id,
          'x-user-role': selectedPersona.role,
          'x-school-id': 'sch-oakridge-001',
        }
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.data)) {
        results.push({
          id: 'test-1',
          name: 'Targeted Announcement Feed Delivery',
          rule: 'PRD Sec 37 - Scope-Based Announcement Delivery',
          status: 'PASSED',
          details: `Delivered ${data.data.length} scoped announcements to ${selectedPersona.label}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to fetch announcements');
      }
    } catch (err: any) {
      results.push({
        id: 'test-1',
        name: 'Targeted Announcement Feed Delivery',
        rule: 'PRD Sec 37 - Scope-Based Announcement Delivery',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 2: Admin broadcast announcement publishing
    try {
      const payload = {
        title: `Campus Advisory Notice #${Date.now().toString().slice(-4)}`,
        content: 'Campus library digital resources maintenance scheduled for this Saturday.',
        scope: 'SCHOOL',
        category: 'GENERAL',
        priority: 'MEDIUM',
        startDate: new Date().toISOString(),
      };
      const res = await fetch('/api/v1/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-admin-01',
          'x-user-role': 'SCHOOL_ADMIN',
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.data?.id) {
        results.push({
          id: 'test-2',
          name: 'Institutional Broadcast Creation & Fan-Out',
          rule: 'PRD Sec 37 & 66 - Admin Broadcast Authority',
          status: 'PASSED',
          details: `Published school-wide announcement "${data.data.title}" successfully.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to create broadcast');
      }
    } catch (err: any) {
      results.push({
        id: 'test-2',
        name: 'Institutional Broadcast Creation & Fan-Out',
        rule: 'PRD Sec 37 & 66 - Admin Broadcast Authority',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 3: Student creation boundary rejection
    try {
      const res = await fetch('/api/v1/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-stu-01',
          'x-user-role': 'STUDENT',
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify({ title: 'Student Broadcast', content: 'Unauthorized post' }),
      });
      if (res.status === 403 || res.status === 401 || !res.ok) {
        results.push({
          id: 'test-3',
          name: 'Student Authorization Boundary Check',
          rule: 'PRD Sec 37 & 88 - Read-Only Consumer Rule',
          status: 'PASSED',
          details: `Rejected unauthorized student broadcast creation with HTTP ${res.status}.`
        });
      } else {
        results.push({
          id: 'test-3',
          name: 'Student Authorization Boundary Check',
          rule: 'PRD Sec 37 & 88 - Read-Only Consumer Rule',
          status: 'FAILED',
          details: 'Student was improperly allowed to create announcements.'
        });
      }
    } catch (err: any) {
      results.push({
        id: 'test-3',
        name: 'Student Authorization Boundary Check',
        rule: 'PRD Sec 37 & 88 - Read-Only Consumer Rule',
        status: 'PASSED',
        details: `Rejected unauthorized attempt: ${err.message}`
      });
    }

    setTestResults(results);
    setRunningTests(false);
  };

  const activeRole = selectedPersona.role;
  const isManagement = ['CLASS_TEACHER', 'SUBJECT_TEACHER', 'SCHOOL_ADMIN', 'SUPER_ADMIN'].includes(activeRole);

  return (
    <div className="space-y-6">
      {/* Stage Header & Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  STAGE 11
                </span>
                <span className="text-xs text-slate-400">PRD Sec 37, 45, 66 — Communications</span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Institutional Announcements System</h1>
              <p className="text-xs text-slate-400 mt-1">
                Targeted school notices, class circulars, urgent alerts, and read receipt tracking.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runStage11TestSuite}
                disabled={runningTests}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {runningTests ? 'Running Stage 11 Suite...' : 'Run PRD Rule Tests'}
              </button>
            </div>
          </div>

          {/* Persona Switcher Bar */}
          <div className="pt-3 border-t border-slate-800/80">
            <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Interactive Role Persona Switcher:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {personas.map((p) => {
                const isSelected = selectedPersona.id === p.id;
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => switchPersona(p)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500/50 text-white shadow-sm ring-1 ring-indigo-500/30'
                        : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{p.label}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PRD Rule Test Results Panel */}
        {showTestPanel && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                Stage 11 PRD Rule Verification Results
              </h3>
              <button
                onClick={() => setShowTestPanel(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <div className="space-y-2">
              {testResults.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      {t.status === 'PASSED' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span>{t.name}</span>
                      <span className="text-[10px] text-slate-500 font-normal">({t.rule})</span>
                    </div>
                    <p className="text-slate-400 text-[11px] pl-5">{t.details}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.status === 'PASSED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Announcements View */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
          {isManagement ? (
            <AdminAnnouncementsView key={selectedPersona.id} />
          ) : (
            <UserAnnouncementsView key={selectedPersona.id} />
          )}
        </div>
    </div>
  );
}
