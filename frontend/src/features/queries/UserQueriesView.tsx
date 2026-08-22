import React, { useState } from 'react';
import { Query, QueryResponse, CreateQueryDTO, RespondQueryDTO } from '../../../../backend/src/modules/queries/types.js';
import { QueryCard } from './QueryCard.js';
import { QueryForm } from './QueryForm.js';
import { QueryResponseForm } from './QueryResponseForm.js';
import { QueryStatusBadge, QueryPriorityBadge, QueryCategoryBadge } from './QueryStatusBadge.js';
import {
  Plus,
  Search,
  CheckCircle2,
  Lock,
  MessageSquare,
  Paperclip,
  ExternalLink,
  Calendar,
  User,
  HelpCircle,
  Clock,
  ShieldAlert,
} from 'lucide-react';

interface UserQueriesViewProps {
  user: any;
  queries: Query[];
  selectedQuery: Query | null;
  responses: QueryResponse[];
  isLoading: boolean;
  onSelectQuery: (q: Query) => void;
  onCreateQuery: (dto: CreateQueryDTO) => Promise<void>;
  onRespondQuery: (dto: RespondQueryDTO) => Promise<void>;
  onCloseQuery: (queryId: string) => Promise<void>;
}

export const UserQueriesView: React.FC<UserQueriesViewProps> = ({
  user,
  queries,
  selectedQuery,
  responses,
  isLoading,
  onSelectQuery,
  onCreateQuery,
  onRespondQuery,
  onCloseQuery,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredQueries = queries.filter(q => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top action header for user */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-400" />
            My Helpdesk Queries
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Submit questions, report academic or administrative issues, and receive official staff responses
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          Submit New Query
        </button>
      </div>

      {/* Main Split-Pane Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List & Filters (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Search & Filter pills */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search my queries..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {['all', 'submitted', 'assigned', 'in_progress', 'responded', 'resolved', 'closed'].map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg font-medium capitalize text-[11px] whitespace-nowrap transition-colors ${
                    statusFilter === st
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Queries list cards */}
          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading queries...</div>
            ) : filteredQueries.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-900/40">
                <HelpCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                No queries found. Click "Submit New Query" to start!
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

        {/* Right Column: Detailed Conversation Thread (7 cols) */}
        <div className="lg:col-span-7">
          {selectedQuery ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-[700px]">
              {/* Header */}
              <div className="border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <QueryCategoryBadge category={selectedQuery.category} />
                      <QueryPriorityBadge priority={selectedQuery.priority} />
                      <QueryStatusBadge status={selectedQuery.status} />
                    </div>
                    <h3 className="text-lg font-bold text-white">{selectedQuery.title}</h3>
                  </div>

                  {selectedQuery.status !== 'closed' && (
                    <button
                      onClick={() => onCloseQuery(selectedQuery.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 transition-colors shrink-0"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Close Query
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-400 mt-3 pt-3 border-t border-slate-800/60">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    Submitted: {new Date(selectedQuery.createdAt).toLocaleString()}
                  </span>
                  {selectedQuery.assigneeName && (
                    <span className="flex items-center gap-1 text-indigo-400">
                      <User className="w-3.5 h-3.5" />
                      Assigned to: {selectedQuery.assigneeName}
                    </span>
                  )}
                </div>
              </div>

              {/* Messages / Thread Area */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                {/* Original Query Message */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-slate-200">You ({selectedQuery.submitterName})</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(selectedQuery.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {selectedQuery.description}
                  </p>

                  {/* Query Attachments */}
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
                      Resolution by {selectedQuery.resolvedByName || 'Staff'}:
                    </div>
                    <p className="whitespace-pre-wrap">{selectedQuery.resolutionNotes}</p>
                    <div className="text-[10px] text-emerald-500 mt-2">
                      Resolved on: {new Date(selectedQuery.resolvedAt || '').toLocaleString()}
                    </div>
                  </div>
                )}

                {/* Thread Responses */}
                {responses.map(r => {
                  const isStaff = r.isStaffResponse;
                  return (
                    <div
                      key={r.id}
                      className={`flex flex-col ${isStaff ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                          isStaff
                            ? 'bg-slate-800/90 border border-indigo-500/30 text-slate-100 rounded-tl-sm'
                            : 'bg-blue-600/20 border border-blue-500/30 text-blue-100 rounded-tr-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                          <span className={`font-semibold ${isStaff ? 'text-indigo-400' : 'text-blue-300'}`}>
                            {r.responderName} {isStaff && <span className="text-[10px] bg-indigo-500/20 px-1.5 py-0.2 rounded border border-indigo-500/30">Staff</span>}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{r.message}</p>

                        {/* Attachments if any */}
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

              {/* Response Composer */}
              {selectedQuery.status !== 'closed' ? (
                <QueryResponseForm isStaff={false} onSubmit={onRespondQuery} />
              ) : (
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-xs text-slate-500">
                  This query ticket has been closed. Submit a new query if you have further inquiries.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl h-[700px] flex flex-col items-center justify-center text-slate-500 p-8 text-center">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-3" />
              <h4 className="text-base font-semibold text-slate-300">No Query Selected</h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Select a query from the list to view its response history, or submit a new inquiry.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Query Form Modal */}
      <QueryForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={onCreateQuery}
      />
    </div>
  );
};
