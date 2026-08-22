import React from 'react';
import { Query } from '../../../../backend/src/modules/queries/types.js';
import { QueryStatusBadge, QueryPriorityBadge, QueryCategoryBadge } from './QueryStatusBadge.js';
import { MessageSquare, Paperclip, Clock, ArrowRight, User } from 'lucide-react';

interface QueryCardProps {
  query: Query;
  isSelected?: boolean;
  onClick: (q: Query) => void;
}

export const QueryCard: React.FC<QueryCardProps> = ({ query, isSelected = false, onClick }) => {
  const formattedDate = new Date(query.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      onClick={() => onClick(query)}
      className={`group relative rounded-xl p-4 transition-all duration-200 cursor-pointer border ${
        isSelected
          ? 'bg-slate-800/90 border-blue-500/70 ring-1 ring-blue-500/40 shadow-lg shadow-blue-500/5'
          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50 shadow-sm'
      }`}
    >
      {/* Header row: Categories & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <QueryCategoryBadge category={query.category} />
          <QueryPriorityBadge priority={query.priority} />
        </div>
        <QueryStatusBadge status={query.status} />
      </div>

      {/* Title */}
      <h4
        className={`text-sm font-semibold mb-1.5 line-clamp-1 group-hover:text-blue-400 transition-colors ${
          isSelected ? 'text-blue-300' : 'text-slate-100'
        }`}
      >
        {query.title}
      </h4>

      {/* Description Snippet */}
      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
        {query.description}
      </p>

      {/* Submitter & Assignee info */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-2.5 border-t border-slate-800/70">
        <div className="flex items-center gap-2 truncate max-w-[60%]">
          <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300 shrink-0">
            {query.submitterName.charAt(0)}
          </div>
          <span className="truncate text-slate-300 font-medium">{query.submitterName}</span>
          <span className="text-[10px] text-slate-500 capitalize">({query.submitterRole.toLowerCase().replace('_', ' ')})</span>
        </div>

        <div className="flex items-center gap-3 shrink-0 text-slate-400 text-[11px]">
          {query.attachments && query.attachments.length > 0 && (
            <span className="flex items-center gap-1 text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded text-[10px]" title={`${query.attachments.length} attachments`}>
              <Paperclip className="w-2.5 h-2.5" />
              {query.attachments.length}
            </span>
          )}

          <span className="flex items-center gap-1 text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded text-[10px]" title={`${query.responseCount || 0} replies`}>
            <MessageSquare className="w-2.5 h-2.5" />
            {query.responseCount || 0}
          </span>

          <span className="flex items-center gap-1 text-slate-500 text-[11px]">
            <Clock className="w-3 h-3" />
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Assignee indicator footer if assigned */}
      {query.assigneeName && (
        <div className="mt-2 text-[11px] text-indigo-300/80 bg-indigo-950/30 border border-indigo-900/30 rounded px-2 py-0.5 flex items-center gap-1.5">
          <User className="w-3 h-3 text-indigo-400 shrink-0" />
          <span className="truncate">Assigned to: <strong className="text-indigo-200">{query.assigneeName}</strong></span>
        </div>
      )}
    </div>
  );
};
