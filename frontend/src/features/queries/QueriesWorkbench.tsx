import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/authStore.js';
import { QueryService, StaffMember } from '../../services/queryService.js';
import {
  Query,
  QueryResponse,
  CreateQueryDTO,
  RespondQueryDTO,
  QueryStatus,
  QueryStats,
} from '../../../../backend/src/modules/queries/types.js';
import { UserQueriesView } from './UserQueriesView.js';
import { StaffQueriesView } from './StaffQueriesView.js';
import {
  HelpCircle,
  RefreshCw,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  Building,
  RotateCw,
  Download,
  BookOpen,
  CreditCard,
  Wrench,
} from 'lucide-react';

export const QueriesWorkbench: React.FC = () => {
  const { user } = useAuth();

  const isStaff =
    user?.roleCode === 'CLASS_TEACHER' ||
    user?.roleCode === 'SUBJECT_TEACHER' ||
    user?.roleCode === 'SCHOOL_ADMIN' ||
    user?.roleCode === 'SUPER_ADMIN';

  const [activeTab, setActiveTab] = useState<'my_queries' | 'helpdesk' | 'analytics'>(
    isStaff ? 'helpdesk' : 'my_queries'
  );

  const [queries, setQueries] = useState<Query[]>([]);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [responses, setResponses] = useState<QueryResponse[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [stats, setStats] = useState<QueryStats>({
    total: 0,
    submitted: 0,
    assigned: 0,
    inProgress: 0,
    responded: 0,
    resolved: 0,
    closed: 0,
    byCategory: { academic: 0, administrative: 0, technical: 0, financial: 0, other: 0 },
    byPriority: { low: 0, medium: 0, high: 0 },
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setNotificationMsg({ text, type });
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const response = await QueryService.getQueries();
      setQueries(response.queries);
      setStats(response.stats);

      // If a query is currently selected, refresh its details and thread
      if (selectedQuery) {
        const found = response.queries.find(q => q.id === selectedQuery.id);
        if (found) {
          setSelectedQuery(found);
          const detail = await QueryService.getQueryById(found.id);
          setResponses(detail.responses);
        }
      } else if (response.queries.length > 0) {
        // Auto-select first query
        const first = response.queries[0];
        setSelectedQuery(first);
        const detail = await QueryService.getQueryById(first.id);
        setResponses(detail.responses);
      }

      // If staff, load assignable faculty list
      if (isStaff) {
        const staff = await QueryService.getAssignableStaff();
        setStaffList(staff);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load queries', 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSelectQuery = async (query: Query) => {
    setSelectedQuery(query);
    try {
      const detail = await QueryService.getQueryById(query.id);
      setResponses(detail.responses);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch query thread', 'error');
    }
  };

  const handleCreateQuery = async (dto: CreateQueryDTO) => {
    try {
      const created = await QueryService.createQuery(dto);
      showToast('Query submitted successfully! Our staff will respond soon.');
      await loadData(true);
      await handleSelectQuery(created);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit query', 'error');
      throw err;
    }
  };

  const handleAssignQuery = async (queryId: string, assigneeId: string, department?: string) => {
    try {
      const updated = await QueryService.assignQuery(queryId, { assigneeId, department });
      showToast(`Query assigned to ${updated.assigneeName}`);
      await loadData(true);
      if (selectedQuery?.id === queryId) {
        setSelectedQuery(updated);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to assign query', 'error');
      throw err;
    }
  };

  const handleRespondQuery = async (dto: RespondQueryDTO) => {
    if (!selectedQuery) return;
    try {
      await QueryService.respondToQuery(selectedQuery.id, dto);
      showToast('Response posted successfully');
      // Refresh responses
      const detail = await QueryService.getQueryById(selectedQuery.id);
      setSelectedQuery(detail.query);
      setResponses(detail.responses);
      await loadData(true);
    } catch (err: any) {
      showToast(err.message || 'Failed to post reply', 'error');
      throw err;
    }
  };

  const handleUpdateStatus = async (queryId: string, status: QueryStatus, resolutionNotes?: string) => {
    try {
      const updated = await QueryService.updateStatus(queryId, { status, resolutionNotes });
      showToast(`Query marked as ${status.replace('_', ' ')}`);
      await loadData(true);
      if (selectedQuery?.id === queryId) {
        setSelectedQuery(updated);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update query status', 'error');
      throw err;
    }
  };

  const handleDeleteQuery = async (queryId: string) => {
    try {
      await QueryService.deleteQuery(queryId);
      showToast('Query deleted successfully');
      setSelectedQuery(null);
      await loadData(true);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete query', 'error');
    }
  };

  const handleExportSummary = () => {
    const csvRows = [
      ['ID', 'Title', 'Category', 'Priority', 'Status', 'Submitter', 'Role', 'Assignee', 'Created At'],
      ...queries.map(q => [
        q.id,
        `"${q.title.replace(/"/g, '""')}"`,
        q.category,
        q.priority,
        q.status,
        q.submitterName,
        q.submitterRole,
        q.assigneeName || 'Unassigned',
        q.createdAt,
      ]),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SchoolDiary_Queries_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Queries report exported as CSV');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification Banner */}
      {notificationMsg && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-xl border text-xs font-semibold animate-in slide-in-from-top-2 ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-800'
              : 'bg-red-950/90 text-red-300 border-red-800'
          }`}
        >
          {notificationMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400" />
          )}
          <span>{notificationMsg.text}</span>
        </div>
      )}

      {/* Main Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">General Queries Management</h1>
              <p className="text-xs text-slate-400">
                School-wide inquiry portal, authorization-aware tracking, faculty routing & resolution (PRD Section 37)
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Tools */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl border border-slate-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportSummary}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl border border-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Statistics Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Queries</span>
            <HelpCircle className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{stats.total}</div>
          <div className="text-[10px] text-slate-500 mt-1">Across all categories</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Submitted / Open</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-blue-400">{stats.submitted}</div>
          <div className="text-[10px] text-slate-500 mt-1">Awaiting review</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Assigned</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-400">{stats.assigned}</div>
          <div className="text-[10px] text-slate-500 mt-1">Routed to staff</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>In Progress / Replied</span>
            <RotateCw className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-400">{stats.inProgress + stats.responded}</div>
          <div className="text-[10px] text-slate-500 mt-1">Active conversation</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">{stats.resolved}</div>
          <div className="text-[10px] text-slate-500 mt-1">Solution verified</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Closed</span>
            <Clock className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-400">{stats.closed}</div>
          <div className="text-[10px] text-slate-500 mt-1">Archived tickets</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800">
        {isStaff && (
          <button
            onClick={() => setActiveTab('helpdesk')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'helpdesk'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Staff Helpdesk & Assignment</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('my_queries')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'my_queries'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>{isStaff ? 'My Submitted Inquiries' : 'My Queries & Threads'}</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Category & Resolution Analytics</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'helpdesk' && isStaff && (
        <StaffQueriesView
          user={user}
          queries={queries}
          selectedQuery={selectedQuery}
          responses={responses}
          staffList={staffList}
          isLoading={isLoading}
          onSelectQuery={handleSelectQuery}
          onAssignQuery={handleAssignQuery}
          onRespondQuery={handleRespondQuery}
          onUpdateStatus={handleUpdateStatus}
          onDeleteQuery={handleDeleteQuery}
        />
      )}

      {activeTab === 'my_queries' && (
        <UserQueriesView
          user={user}
          queries={isStaff ? queries.filter(q => q.submitterId === user?.id) : queries}
          selectedQuery={selectedQuery}
          responses={responses}
          isLoading={isLoading}
          onSelectQuery={handleSelectQuery}
          onCreateQuery={handleCreateQuery}
          onRespondQuery={handleRespondQuery}
          onCloseQuery={id => handleUpdateStatus(id, 'closed')}
        />
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Breakdown Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                Inquiries by Category
              </h3>
              <div className="space-y-3">
                {[
                  { name: 'Academic', count: stats.byCategory.academic, color: 'bg-blue-500', text: 'text-blue-400', icon: <BookOpen className="w-4 h-4" /> },
                  { name: 'Administrative', count: stats.byCategory.administrative, color: 'bg-purple-500', text: 'text-purple-400', icon: <Building className="w-4 h-4" /> },
                  { name: 'Technical', count: stats.byCategory.technical, color: 'bg-emerald-500', text: 'text-emerald-400', icon: <Wrench className="w-4 h-4" /> },
                  { name: 'Financial', count: stats.byCategory.financial, color: 'bg-amber-500', text: 'text-amber-400', icon: <CreditCard className="w-4 h-4" /> },
                  { name: 'Other', count: stats.byCategory.other, color: 'bg-slate-500', text: 'text-slate-400', icon: <HelpCircle className="w-4 h-4" /> },
                ].map(item => {
                  const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-300 font-medium">
                          {item.name}
                        </span>
                        <span className="text-slate-400">
                          {item.count} tickets ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Priority & Resolution Rate Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                Priority Breakdown & SLA Resolution
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/40">
                    <div className="text-xs text-red-400 font-semibold uppercase">High</div>
                    <div className="text-xl font-bold text-red-300 mt-1">{stats.byPriority.high}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/40">
                    <div className="text-xs text-amber-400 font-semibold uppercase">Medium</div>
                    <div className="text-xl font-bold text-amber-300 mt-1">{stats.byPriority.medium}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700">
                    <div className="text-xs text-slate-300 font-semibold uppercase">Low</div>
                    <div className="text-xl font-bold text-slate-200 mt-1">{stats.byPriority.low}</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
                    <span>Overall Resolution Rate</span>
                    <span className="text-emerald-400">
                      {stats.total > 0 ? Math.round(((stats.resolved + stats.closed) / stats.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{
                        width: `${stats.total > 0 ? Math.round(((stats.resolved + stats.closed) / stats.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 pt-1">
                    {stats.resolved + stats.closed} of {stats.total} total queries have reached completion.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
