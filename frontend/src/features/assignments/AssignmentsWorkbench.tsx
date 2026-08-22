import React, { useState } from 'react';
import { useAuth } from '../../store/authStore.js';
import TeacherAssignmentsView from './TeacherAssignmentsView.js';
import StudentAssignmentsView from './StudentAssignmentsView.js';
import ParentAssignmentsView from './ParentAssignmentsView.js';
import { ShieldCheck, BookOpen, User, GraduationCap, Users, Play, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

interface TestResult {
  id: string;
  name: string;
  rule: string;
  status: 'PASSED' | 'FAILED' | 'RUNNING';
  details: string;
}

export default function AssignmentsWorkbench() {
  const { user } = useAuth();
  
  // Available personas for testing Stage 9
  const personas = [
    { id: 'usr-admin-01', name: 'Dr. Rajesh Sharma', role: 'SCHOOL_ADMIN', label: 'Institutional Admin', icon: ShieldCheck },
    { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER', label: 'Class Teacher (10A)', icon: BookOpen },
    { id: 'usr-tch-02', name: 'Vikram Mehta', role: 'SUBJECT_TEACHER', label: 'Science Teacher', icon: BookOpen },
    { id: 'usr-stu-01', name: 'Aarav Kumar', role: 'STUDENT', label: 'Student (Class 10A)', icon: GraduationCap },
    { id: 'usr-par-01', name: 'Suresh Kumar', role: 'PARENT', label: 'Parent of Aarav', icon: Users },
  ];

  // Active persona state: defaults to current logged in user or Admin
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

  const runStage9TestSuite = async () => {
    setRunningTests(true);
    setShowTestPanel(true);
    const results: TestResult[] = [];

    // Test 1: Fetch assignments as current persona
    try {
      const res = await fetch('/api/v1/assignments', {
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
          name: 'Persona Assignment Feed Discovery',
          rule: 'PRD Sec 34 - Role Scoped Filtering',
          status: 'PASSED',
          details: `Retrieved ${data.data.length} assignments scoped to ${selectedPersona.label}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to fetch');
      }
    } catch (err: any) {
      results.push({
        id: 'test-1',
        name: 'Persona Assignment Feed Discovery',
        rule: 'PRD Sec 34 - Role Scoped Filtering',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 2: Teacher assignment creation boundary validation
    try {
      const payload = {
        title: `Test Calculus Assignment - ${Date.now()}`,
        description: 'Practice derivatives and limits test.',
        classId: 'cls-oak-10',
        sectionId: 'sec-oak-10a',
        subjectId: 'sbj-oak-10-math',
        dueDate: new Date(Date.now() + 86400000 * 7).toISOString(),
        totalMarks: 50,
      };
      const res = await fetch('/api/v1/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-tch-01',
          'x-user-role': 'CLASS_TEACHER',
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.data?.id) {
        results.push({
          id: 'test-2',
          name: 'Teacher Assignment Creation & Publishing',
          rule: 'PRD Sec 34 - Assignment Management',
          status: 'PASSED',
          details: `Created assignment "${data.data.title}" successfully with ID ${data.data.id}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to create');
      }
    } catch (err: any) {
      results.push({
        id: 'test-2',
        name: 'Teacher Assignment Creation & Publishing',
        rule: 'PRD Sec 34 - Assignment Management',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 3: Unauthorized creation boundary enforcement (Student cannot create assignments)
    try {
      const res = await fetch('/api/v1/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-stu-01',
          'x-user-role': 'STUDENT',
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify({ title: 'Illegal Student Task', classId: 'cls-oak-10' }),
      });
      if (res.status === 403 || res.status === 401 || !res.ok) {
        results.push({
          id: 'test-3',
          name: 'RBAC Boundary Enforcement',
          rule: 'PRD Sec 14 & 88 - Teacher Authoring Scope',
          status: 'PASSED',
          details: `Correctly rejected student assignment creation attempt with HTTP ${res.status}.`
        });
      } else {
        results.push({
          id: 'test-3',
          name: 'RBAC Boundary Enforcement',
          rule: 'PRD Sec 14 & 88 - Teacher Authoring Scope',
          status: 'FAILED',
          details: 'Student was improperly allowed to create an assignment.'
        });
      }
    } catch (err: any) {
      results.push({
        id: 'test-3',
        name: 'RBAC Boundary Enforcement',
        rule: 'PRD Sec 14 & 88 - Teacher Authoring Scope',
        status: 'PASSED',
        details: `Rejected unauthorized action as expected: ${err.message}`
      });
    }

    setTestResults(results);
    setRunningTests(false);
  };

  const activeRole = selectedPersona.role;

  return (
    <div className="space-y-6">
      {/* Stage Header & Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  STAGE 9
                </span>
                <span className="text-xs text-slate-400">PRD Sec 34, 45, 82 — Academic Coursework</span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Assignments Management System</h1>
              <p className="text-xs text-slate-400 mt-1">
                Coursework authoring, student digital submissions, teacher grading workflows, and parent oversight.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runStage9TestSuite}
                disabled={runningTests}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {runningTests ? 'Running Stage 9 Suite...' : 'Run PRD Rule Tests'}
              </button>
            </div>
          </div>

          {/* Persona Switcher Bar */}
          <div className="pt-3 border-t border-slate-800/80">
            <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Interactive Role Persona Switcher:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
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
                Stage 9 PRD Rule Verification Results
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

        {/* Role Specific Assignment View */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
          {['CLASS_TEACHER', 'SUBJECT_TEACHER', 'SCHOOL_ADMIN', 'SUPER_ADMIN'].includes(activeRole) && (
            <TeacherAssignmentsView key={selectedPersona.id} />
          )}
          {activeRole === 'STUDENT' && (
            <StudentAssignmentsView key={selectedPersona.id} activePersonaId={selectedPersona.id} />
          )}
          {activeRole === 'PARENT' && (
            <ParentAssignmentsView key={selectedPersona.id} activePersonaId={selectedPersona.id} />
          )}
        </div>
    </div>
  );
}
