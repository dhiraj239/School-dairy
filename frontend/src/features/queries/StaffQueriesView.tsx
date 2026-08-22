import React, { useState } from 'react';
import {
  Query,
  QueryResponse,
  RespondQueryDTO,
  QueryCategory,
  QueryPriority,
  QueryStatus,
} from '../../../../backend/src/modules/queries/types.js';
import { StaffMember } from '../../services/queryService.js';
import { QueryCard } from './QueryCard.js';
import { QueryResponseForm } from './QueryResponseForm.js';
import { QueryStatusBadge, QueryPriorityBadge, QueryCategoryBadge } from './QueryStatusBadge.js';
import {
  Search,
  Filter,
  UserCheck,
  CheckCircle2,
  Lock,
  MessageSquare,
  Paperclip,
  Calendar,
  Building,
  User,
  RotateCw,
  Trash2,
  Check,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';

interface StaffQueriesViewProps {
  user: any;
  queries: Query[];
  selectedQuery: Query | null;
  responses: QueryResponse[];
  staffList: StaffMember[];
  isLoading: boolean;
  onSelectQuery: (q: Query) => void;
  onAssignQuery: (queryId: string, assigneeId: string, department?: string) => Promise<void>;
  onRespondQuery: (dto: RespondQueryDTO) => Promise<void>;
  onUpdateStatus: (queryId: string, status: QueryStatus, resolutionNotes?: string) => Promise<void>;
  onDeleteQuery?: (queryId: string) => Promise<void>;
}

export const StaffQueriesView: React.FC<StaffQueriesViewProps> = ({
  user,
  queries,
  selectedQuery,
  responses,
  staffList,
  isLoading,
  onSelectQuery,
  onAssignQuery,
  onRespondQuery,
  onUpdateStatus,
  onDeleteQuery,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  // Modals & Dialogs State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignDepartment, setAssignDepartment] = useState('');
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isAdmin = user?.roleCode === 'SUPER_ADMIN' || user?.roleCode === 'SCHOOL_ADMIN';

  const filteredQueries = queries.filter(q => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.submitterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (q.assigneeName && q.assigneeName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'all' || q.category === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || q.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    const matchesAssignee =
      assigneeFilter === 'all'
        ? true
        : assigneeFilter === 'unassigned'
        ? !q.assigneeId
        : q.assigneeId === assigneeFilter;

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus && matchesAssignee;
  });

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery || !selectedStaffId) return;

    setActionError(null);
    setIsActionLoading(true);
    try {
      await onAssignQuery(selectedQuery.id, selectedStaffId, assignDepartment || undefined);
      setIsAssignModalOpen(false);
      setSelectedStaffId('');
    } catch (err: any) {
      setActionError(err.message || 'Failed to assign query');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery) return;

    setActionError(null);
    setIsActionLoading(true);
    try {
      await onUpdateStatus(selectedQuery.id, 'resolved', resolutionNotes.trim() || undefined);
      setIsResolveModalOpen(false);
      setResolutionNotes('');
    } catch (err: any) {
      setActionError(err.message || 'Failed to mark query as resolved');
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Staff Helpdesk Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            Staff Query Helpdesk & Resolution
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage inquiries, assign queries to faculty/departments, and track ticket resolutions
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          <User className="w-3.5 h-3.5" />
          <span>Role: {user?.roleName || user?.roleCode || 'Staff'}</span>
        </div>
      </div>

      {/* Split-Pane Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Filter and Queries list (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by title, student, teacher..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Select Dropdowns */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">All Categories</option>
                <option value="academic">Academic</option>
                <option value="administrative">Administrative</option>
                <option value="technical">Technical</option>
                <option value="financial">Financial</option>
                <option value="other">Other</option>
              </select>

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {['all', 'submitted', 'assigned', 'in_progress', 'responded', 'resolved', 'closed'].map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg font-medium capitalize text-[11px] whitespace-nowrap transition-colors ${
                    statusFilter === st
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Query list items */}
          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading helpdesk queries...</div>
            ) : filteredQueries.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-900/40">
                <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                No queries found matching the selected filters.
              </div>
            ) : (
              filteredQueries.map(q => (
                <QueryCard
                  key={q.id}
                  query={q}
                  isSelected={selectedQuery?.id === q.id}
                  onClick={onSelectQuery}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Column: Query Detail & Response Thread (7 cols) */}
        <div className="lg:col-span-7">
          {selectedQuery ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-[700px]">
              {/* Header with Admin actions */}
              <div className="border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <QueryCategoryBadge category={selectedQuery.category} />
                      <QueryPriorityBadge priority={selectedQuery.priority} />
                      <QueryStatusBadge status={selectedQuery.status} />
                    </div>
                    <h3 className="text-lg font-bold text-white">{selectedQuery.title}</h3>
                  </div>

                  {/* Actions Buttons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Assign button for Admins */}
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setSelectedStaffId(selectedQuery.assigneeId || '');
                          setAssignDepartment(selectedQuery.department || '');
                          setIsAssignModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        {selectedQuery.assigneeId ? 'Reassign' : 'Assign'}
                      </button>
                    )}

                    {/* Resolve button */}
                    {selectedQuery.status !== 'resolved' && selectedQuery.status !== 'closed' && (
                      <button
                        onClick={() => {
                          setResolutionNotes('');
                          setIsResolveModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Resolved
                      </button>
                    )}

                    {/* Delete button (Admins only) */}
                    {isAdmin && onDeleteQuery && (
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this query ticket?')) {
                            onDeleteQuery(selectedQuery.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                        title="Delete Query"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Submitter & Assignee bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400 mt-3 pt-3 border-t border-slate-800/60">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Submitter: <strong className="text-slate-200">{selectedQuery.submitterName}</strong> ({selectedQuery.submitterRole})</span>
                  </div>

                  <div className="flex items-center gap-1.5 truncate">
                    <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Department: <strong className="text-slate-200">{selectedQuery.department || 'General'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Messages / Response Thread */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                {/* Initial Submitter Box */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-blue-400">{selectedQuery.submitterName} ({selectedQuery.submitterRole})</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(selectedQuery.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {selectedQuery.description}
                  </p>

                  {/* Attachments if any */}
                  {selectedQuery.attachments && selectedQuery.attachments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap gap-2">
                      {selectedQuery.attachments.map(att => (
                        <a
                          key={att.id}
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-xs text-blue-400 hover:text-blue-300 border border-slate-700 transition-colors"
                        >
                          <Paperclip className="w-3 h-3" />
                          <span>{att.name}</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-1" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Resolution Notes Box if resolved */}
                {selectedQuery.status === 'resolved' && selectedQuery.resolutionNotes && (
                  <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-xl p-4 text-xs text-emerald-200">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400 mb-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Resolution Record:
                    </div>
                    <p className="whitespace-pre-wrap">{selectedQuery.resolutionNotes}</p>
                    <div className="text-[10px] text-emerald-500 mt-2">
                      Resolved by {selectedQuery.resolvedByName || 'Staff'} on {new Date(selectedQuery.resolvedAt || '').toLocaleString()}
                    </div>
                  </div>
                )}

                {/* Responses */}
                {responses.map(r => {
                  const isStaff = r.isStaffResponse;
                  return (
                    <div
                      key={r.id}
                      className={`flex flex-col ${isStaff ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                          isStaff
                            ? 'bg-indigo-950/40 border border-indigo-500/40 text-indigo-100 rounded-tr-sm'
                            : 'bg-slate-800/90 border border-slate-700 text-slate-100 rounded-tl-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                          <span className={`font-semibold ${isStaff ? 'text-indigo-300' : 'text-blue-300'}`}>
                            {r.responderName} {isStaff && <span className="text-[10px] bg-indigo-500/20 px-1.5 py-0.2 rounded border border-indigo-500/30">Staff Response</span>}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{r.message}</p>

                        {/* Attachments */}
                        {r.attachments && r.attachments.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex flex-wrap gap-2">
                            {r.attachments.map(att => (
                              <a
                                key={att.id}
                                href={att.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/60 text-xs text-blue-300 hover:underline"
                              >
                                <Paperclip className="w-3 h-3" />
                                <span>{att.name}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Staff Response Composer */}
              <QueryResponseForm isStaff={true} onSubmit={onRespondQuery} />
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl h-[700px] flex flex-col items-center justify-center text-slate-500 p-8 text-center">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-3" />
              <h4 className="text-base font-semibold text-slate-300">Select a Query Ticket</h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Choose an inquiry from the queue on the left to assign, respond, or resolve.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Staff Assignment Modal */}
      {isAssignModalOpen && selectedQuery && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-bold text-white mb-1">Assign Query Ticket</h3>
            <p className="text-xs text-slate-400 mb-4">
              Select a faculty member or department lead to handle "{selectedQuery.title}"
            </p>

            {actionError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                {actionError}
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Select Staff Member *
                </label>
                <select
                  required
                  value={selectedStaffId}
                  onChange={e => setSelectedStaffId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose faculty / administrator --</option>
                  {staffList.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.roleName} - {st.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Department / Office
                </label>
                <input
                  type="text"
                  value={assignDepartment}
                  onChange={e => setAssignDepartment(e.target.value)}
                  placeholder="e.g. Mathematics Department, Transport Office"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedStaffId || isActionLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  {isActionLoading ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolution Notes Modal */}
      {isResolveModalOpen && selectedQuery && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-bold text-white mb-1">Mark Query as Resolved</h3>
            <p className="text-xs text-slate-400 mb-4">
              Document resolution summary and action taken for "{selectedQuery.title}"
            </p>

            {actionError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                {actionError}
              </div>
            )}

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Resolution Summary / Official Note
                </label>
                <textarea
                  rows={4}
                  required
                  value={resolutionNotes}
                  onChange={e => setResolutionNotes(e.target.value)}
                  placeholder="Explain how this issue was resolved and what steps were taken..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsResolveModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!resolutionNotes.trim() || isActionLoading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  {isActionLoading ? 'Saving...' : 'Resolve Query'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
