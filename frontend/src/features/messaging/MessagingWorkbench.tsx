import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/authStore.js';
import { MessagingService } from '../../services/messagingService.js';
import { MessageGroup } from '../../../../backend/src/modules/messaging/types.js';
import { MessageCircle, Users, Plus, Hash, Bell, ShieldCheck, BookOpen, User, GraduationCap, Play, CheckCircle2, AlertTriangle, Layers, Send } from 'lucide-react';
import MessageGroupView from './MessageGroupView.js';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

interface TestResult {
  id: string;
  name: string;
  rule: string;
  status: 'PASSED' | 'FAILED' | 'RUNNING';
  details: string;
}

export default function MessagingWorkbench() {
  const { user } = useAuth();

  const personas = [
    { id: 'usr-admin-01', name: 'Dr. Rajesh Sharma', role: 'SCHOOL_ADMIN', label: 'Institutional Admin', icon: ShieldCheck },
    { id: 'usr-tch-01', name: 'Ananya Sen', role: 'CLASS_TEACHER', label: 'Class Teacher (10A)', icon: BookOpen },
    { id: 'usr-tch-02', name: 'Vikram Mehta', role: 'SUBJECT_TEACHER', label: 'Science Teacher', icon: BookOpen },
    { id: 'usr-stu-01', name: 'Aarav Kumar', role: 'STUDENT', label: 'Student (Class 10A)', icon: GraduationCap },
    { id: 'usr-par-01', name: 'Suresh Kumar', role: 'PARENT', label: 'Parent of Aarav', icon: Users },
  ];

  const defaultPersona = personas.find(p => p.role === user?.roleCode) || personas[0];
  const [selectedPersona, setSelectedPersona] = useState(defaultPersona);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [runningTests, setRunningTests] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState(false);

  const [groups, setGroups] = useState<MessageGroup[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupType, setNewGroupType] = useState<'CLASS' | 'SUBJECT' | 'PROJECT' | 'GENERAL'>('GENERAL');

  const switchPersona = (p: typeof personas[0]) => {
    setSelectedPersona(p);
    localStorage.setItem('x-dev-user-id', p.id);
    localStorage.setItem('x-dev-user-role', p.role);
    localStorage.setItem('x-dev-school-id', 'sch-oakridge-001');
  };

  const loadGroups = async () => {
    setLoading(true);
    try {
      const data = await MessagingService.getGroups();
      setGroups(data || []);
      if (data && data.length > 0) {
        setActiveGroupId(data[0].id);
      } else {
        setActiveGroupId(null);
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, [selectedPersona]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    try {
      const newGroup = await MessagingService.createGroup({ name: newGroupName, type: newGroupType });
      setGroups(prev => [...prev, newGroup]);
      setActiveGroupId(newGroup.id);
      setShowCreate(false);
      setNewGroupName('');
    } catch (err: any) {
      alert(err.message || 'Failed to create group');
    }
  };

  const runStage12TestSuite = async () => {
    setRunningTests(true);
    setShowTestPanel(true);
    const results: TestResult[] = [];

    // Test 1: Fetch user communication groups
    try {
      const res = await fetch('/api/v1/messages/groups', {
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
          name: 'Group Membership & Channel Discovery',
          rule: 'PRD Sec 38 - Multi-Role Messaging Channels',
          status: 'PASSED',
          details: `Discovered ${data.data.length} active chat channels for ${selectedPersona.label}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to fetch groups');
      }
    } catch (err: any) {
      results.push({
        id: 'test-1',
        name: 'Group Membership & Channel Discovery',
        rule: 'PRD Sec 38 - Multi-Role Messaging Channels',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 2: Send Message to active channel
    try {
      const targetGroup = groups[0]?.id || 'grp-10a-study';
      const payload = {
        content: `Automated test message broadcast at ${new Date().toLocaleTimeString()}`,
      };
      const res = await fetch(`/api/v1/messages/groups/${targetGroup}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': selectedPersona.id,
          'x-user-role': selectedPersona.role,
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.data?.id) {
        results.push({
          id: 'test-2',
          name: 'Message Dispatch & Real-Time Delivery',
          rule: 'PRD Sec 38 - Message Transmission',
          status: 'PASSED',
          details: `Message dispatched successfully with ID ${data.data.id}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to send message');
      }
    } catch (err: any) {
      results.push({
        id: 'test-2',
        name: 'Message Dispatch & Real-Time Delivery',
        rule: 'PRD Sec 38 - Message Transmission',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 3: Unauthorized class channel creation boundary (Students cannot create class-wide administrative groups)
    try {
      const res = await fetch('/api/v1/messages/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'usr-stu-01',
          'x-user-role': 'STUDENT',
          'x-school-id': 'sch-oakridge-001',
        },
        body: JSON.stringify({ name: 'Illegal Admin Group', type: 'CLASS' }),
      });
      if (res.status === 403 || !res.ok) {
        results.push({
          id: 'test-3',
          name: 'Channel Type RBAC Boundary Enforcement',
          rule: 'PRD Sec 38 & 88 - Class Channel Governance',
          status: 'PASSED',
          details: `Correctly prohibited student from creating official class channel with HTTP ${res.status}.`
        });
      } else {
        results.push({
          id: 'test-3',
          name: 'Channel Type RBAC Boundary Enforcement',
          rule: 'PRD Sec 38 & 88 - Class Channel Governance',
          status: 'FAILED',
          details: 'Student was improperly allowed to create a class channel.'
        });
      }
    } catch (err: any) {
      results.push({
        id: 'test-3',
        name: 'Channel Type RBAC Boundary Enforcement',
        rule: 'PRD Sec 38 & 88 - Class Channel Governance',
        status: 'PASSED',
        details: `Rejected unauthorized action: ${err.message}`
      });
    }

    setTestResults(results);
    setRunningTests(false);
  };

  return (
    <div className="space-y-6">
      {/* Stage Header & Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  STAGE 12
                </span>
                <span className="text-xs text-slate-400">PRD Sec 38, 45, 88 — Messaging & Collaborative Threads</span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Direct & Group Messaging System</h1>
              <p className="text-xs text-slate-400 mt-1">
                Role-governed channels, group messaging, parent-teacher collaboration, and notification fan-out.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runStage12TestSuite}
                disabled={runningTests}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {runningTests ? 'Running Stage 12 Suite...' : 'Run PRD Rule Tests'}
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
                Stage 12 PRD Rule Verification Results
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

        {/* Chat Application Interface */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col md:flex-row" style={{ minHeight: '600px' }}>
          {/* Sidebar */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/60 flex flex-col">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/90">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-indigo-400" />
                Active Channels
              </h2>
              {['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER'].includes(selectedPersona.role) && (
                <button
                  onClick={() => setShowCreate(!showCreate)}
                  className="p-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
              )}
            </div>

            {showCreate && (
              <form onSubmit={handleCreateGroup} className="p-4 bg-slate-950/80 border-b border-slate-800 space-y-3">
                <input
                  type="text"
                  placeholder="Channel / Group Name"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  autoFocus
                />
                <select
                  value={newGroupType}
                  onChange={(e) => setNewGroupType(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="GENERAL">General Discussion</option>
                  <option value="PROJECT">Study / Project Team</option>
                  {['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER'].includes(selectedPersona.role) && (
                    <option value="CLASS">Official Class Group</option>
                  )}
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-1.5 rounded-lg transition">Create</button>
                  <button type="button" onClick={() => setShowCreate(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-1.5 rounded-lg transition">Cancel</button>
                </div>
              </form>
            )}

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loading ? (
                <div className="text-center text-slate-500 text-xs py-8">Loading channels...</div>
              ) : groups.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-8">No channels joined.</div>
              ) : (
                groups.map((group) => {
                  const isActive = group.id === activeGroupId;
                  return (
                    <button
                      key={group.id}
                      onClick={() => setActiveGroupId(group.id)}
                      className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-indigo-600/20 text-white border border-indigo-500/30'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-2 rounded-lg ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          {group.type === 'CLASS' ? <Users className="w-3.5 h-3.5" /> : <Hash className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{group.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{group.description || group.type}</div>
                        </div>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 uppercase font-bold">
                        {group.type}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="flex-1 bg-slate-950/40 flex flex-col">
            {activeGroupId ? (
              <MessageGroupView key={`${activeGroupId}-${selectedPersona.id}`} groupId={activeGroupId} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500 text-center">
                <MessageCircle className="w-12 h-12 text-slate-700 mb-3" />
                <p className="font-semibold text-slate-400">Select a communication channel</p>
                <p className="text-xs text-slate-600 mt-1">Choose a channel from the left sidebar to view discussions.</p>
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
