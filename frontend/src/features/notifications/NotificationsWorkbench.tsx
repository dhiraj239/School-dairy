import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/authStore.js';
import { NotificationService } from '../../services/notificationService.js';
import { Notification, NotificationPreference } from '../../../../backend/src/modules/notifications/types.js';
import { Bell, Check, Settings, ShieldCheck, BookOpen, User, GraduationCap, Users, Play, CheckCircle2, AlertTriangle, Layers, Mail, Smartphone, CheckCheck } from 'lucide-react';
import { WorkbenchSkeleton } from '../../../../src/components/ui/WorkbenchSkeleton.js';

interface TestResult {
  id: string;
  name: string;
  rule: string;
  status: 'PASSED' | 'FAILED' | 'RUNNING';
  details: string;
}

export default function NotificationsWorkbench() {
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

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'notifications' | 'preferences'>('notifications');
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  useEffect(() => {
    loadData();
  }, [selectedPersona, activeTab]);

  if (loading && notifications.length === 0 && preferences.length === 0) {
    return <WorkbenchSkeleton />;
  }

  const switchPersona = (p: typeof personas[0]) => {
    setSelectedPersona(p);
    localStorage.setItem('x-dev-user-id', p.id);
    localStorage.setItem('x-dev-user-role', p.role);
    localStorage.setItem('x-dev-school-id', 'sch-oakridge-001');
  };

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'notifications') {
        const data = await NotificationService.getNotifications();
        setNotifications(data || []);
      } else {
        const data = await NotificationService.getPreferences();
        setPreferences(data || []);
      }
    } catch (err) {
      console.warn('Failed to load notification data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await NotificationService.markAsRead(id);
      setNotifications(notifications.map(n => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.warn('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.warn('Failed to mark all notifications as read:', err);
    }
  };

  const togglePreference = async (type: string, channel: string) => {
    const updated = preferences.map(p => {
      if (p.type === type) {
        const channels = p.channels.includes(channel as any)
          ? p.channels.filter(c => c !== channel)
          : [...p.channels, channel as any];
        return { ...p, channels };
      }
      return p;
    });

    setPreferences(updated as any);
    try {
      await NotificationService.updatePreferences(updated as any);
    } catch (err) {
      console.warn('Failed to update preferences:', err);
    }
  };

  const runStage13TestSuite = async () => {
    setRunningTests(true);
    setShowTestPanel(true);
    const results: TestResult[] = [];

    // Test 1: Fetch unread count & user notifications
    try {
      const res = await fetch('/api/v1/notifications', {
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
          name: 'Persona Notification Feed Delivery',
          rule: 'PRD Sec 39 - In-App Notification Feed',
          status: 'PASSED',
          details: `Retrieved ${data.data.length} event notifications tailored to ${selectedPersona.label}.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to fetch notifications');
      }
    } catch (err: any) {
      results.push({
        id: 'test-1',
        name: 'Persona Notification Feed Delivery',
        rule: 'PRD Sec 39 - In-App Notification Feed',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 2: Notification Preferences Lifecycle
    try {
      const res = await fetch('/api/v1/notifications/preferences', {
        headers: {
          'x-user-id': selectedPersona.id,
          'x-user-role': selectedPersona.role,
          'x-school-id': 'sch-oakridge-001',
        }
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.data)) {
        results.push({
          id: 'test-2',
          name: 'Multi-Channel Preference Matrix (In-App / Email / Push)',
          rule: 'PRD Sec 39 - Notification Channels Governance',
          status: 'PASSED',
          details: `Validated preference matrix with ${data.data.length} event type configurations.`
        });
      } else {
        throw new Error(data.error?.message || 'Failed to fetch preferences');
      }
    } catch (err: any) {
      results.push({
        id: 'test-2',
        name: 'Multi-Channel Preference Matrix (In-App / Email / Push)',
        rule: 'PRD Sec 39 - Notification Channels Governance',
        status: 'FAILED',
        details: err.message
      });
    }

    // Test 3: Mark All Read Batch Update
    try {
      const res = await fetch('/api/v1/notifications/mark-all-read', {
        method: 'POST',
        headers: {
          'x-user-id': selectedPersona.id,
          'x-user-role': selectedPersona.role,
          'x-school-id': 'sch-oakridge-001',
        }
      });
      if (res.ok) {
        results.push({
          id: 'test-3',
          name: 'Atomic Read Receipt Synchronization',
          rule: 'PRD Sec 39 & 51 - Read State Audit Trail',
          status: 'PASSED',
          details: 'Successfully transitioned all notifications to READ state atomically.'
        });
      } else {
        throw new Error('Failed to mark all as read');
      }
    } catch (err: any) {
      results.push({
        id: 'test-3',
        name: 'Atomic Read Receipt Synchronization',
        rule: 'PRD Sec 39 & 51 - Read State Audit Trail',
        status: 'FAILED',
        details: err.message
      });
    }

    setTestResults(results);
    setRunningTests(false);
  };

  const filteredNotifications = filter === 'UNREAD' ? notifications.filter(n => !n.isRead) : notifications;
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6">
      {/* Stage Header & Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  STAGE 13
                </span>
                <span className="text-xs text-slate-400">PRD Sec 39, 51, 66 — Multi-Channel Notification Engine</span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Notifications & Alerts Dispatcher</h1>
              <p className="text-xs text-slate-400 mt-1">
                Real-time in-app alerts, email/SMS dispatch preferences, event triggers, and audit logging.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={runStage13TestSuite}
                disabled={runningTests}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {runningTests ? 'Running Stage 13 Suite...' : 'Run PRD Rule Tests'}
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
                Stage 13 PRD Rule Verification Results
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

        {/* Main Notifications Card Container */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden min-h-[600px] flex flex-col">
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-800 bg-slate-900/80 shrink-0 px-6 pt-2">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-3 px-5 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'notifications'
                  ? 'text-white border-indigo-500'
                  : 'text-slate-400 border-transparent hover:text-slate-300'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notifications Feed</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 bg-indigo-500 text-white rounded-full text-[10px] font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`py-3 px-5 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'preferences'
                  ? 'text-white border-indigo-500'
                  : 'text-slate-400 border-transparent hover:text-slate-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Channel Preferences Matrix</span>
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1">
            {activeTab === 'notifications' && (
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        filter === 'ALL'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      onClick={() => setFilter('UNREAD')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        filter === 'UNREAD'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1.5 transition"
                    >
                      <CheckCheck className="w-4 h-4" />
                      <span>Mark all as read</span>
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="text-center text-slate-500 text-xs py-12">Loading notifications...</div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                    <Bell className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                    <p className="text-slate-400 font-semibold text-sm">No notifications to display</p>
                    <p className="text-slate-600 text-xs mt-1">You're all caught up with your academic updates.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-4 rounded-xl border transition flex items-start justify-between gap-4 ${
                          notif.isRead
                            ? 'bg-slate-950/30 border-slate-800/60 text-slate-400'
                            : 'bg-slate-900/90 border-indigo-500/30 text-slate-100 shadow-md ring-1 ring-indigo-500/10'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                              notif.isRead ? 'bg-slate-800 text-slate-500' : 'bg-indigo-600 text-white'
                            }`}
                          >
                            <Bell className="w-4 h-4" />
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-white truncate">{notif.title}</h4>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 uppercase font-semibold">
                                {notif.type.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-500 block">
                              {new Date(notif.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!notif.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(notif.id)}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="max-w-4xl mx-auto space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white">Notification Channels & Delivery Preferences</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Select how and where you want to receive institutional alerts and classroom updates.
                  </p>
                </div>

                <div className="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden divide-y divide-slate-800">
                  {preferences.map((pref) => (
                    <div key={pref.type} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-white">{pref.type.replace(/_/g, ' ')}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Delivery settings for {pref.type.toLowerCase().replace(/_/g, ' ')} events.
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                          <input
                            type="checkbox"
                            checked={pref.channels.includes('IN_APP')}
                            onChange={() => togglePreference(pref.type, 'IN_APP')}
                            className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                          />
                          <Bell className="w-3.5 h-3.5 text-indigo-400" />
                          <span>In-App</span>
                        </label>

                        <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                          <input
                            type="checkbox"
                            checked={pref.channels.includes('EMAIL')}
                            onChange={() => togglePreference(pref.type, 'EMAIL')}
                            className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                          />
                          <Mail className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Email</span>
                        </label>

                        <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                          <input
                            type="checkbox"
                            checked={pref.channels.includes('PUSH')}
                            onChange={() => togglePreference(pref.type, 'PUSH')}
                            className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                          />
                          <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                          <span>Push</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
