import React from 'react';
import { QueryStatus, QueryPriority, QueryCategory } from '../../../../backend/src/modules/queries/types.js';
import {
  Clock,
  UserCheck,
  RotateCw,
  MessageCircle,
  CheckCircle2,
  Lock,
  AlertCircle,
  BookOpen,
  Building,
  Wrench,
  CreditCard,
  HelpCircle,
} from 'lucide-react';

export const QueryStatusBadge: React.FC<{ status: QueryStatus }> = ({ status }) => {
  switch (status) {
    case 'submitted':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <Clock className="w-3 h-3" /> Submitted
        </span>
      );
    case 'assigned':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <UserCheck className="w-3 h-3" /> Assigned
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <RotateCw className="w-3 h-3 animate-spin-slow" /> In Progress
        </span>
      );
    case 'responded':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <MessageCircle className="w-3 h-3" /> Responded
        </span>
      );
    case 'resolved':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3" /> Resolved
        </span>
      );
    case 'closed':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-700/40 text-slate-400 border border-slate-700">
          <Lock className="w-3 h-3" /> Closed
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
          {status}
        </span>
      );
  }
};

export const QueryPriorityBadge: React.FC<{ priority: QueryPriority }> = ({ priority }) => {
  switch (priority) {
    case 'high':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30 uppercase tracking-wider">
          <AlertCircle className="w-3 h-3" /> High Priority
        </span>
      );
    case 'medium':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
          Medium Priority
        </span>
      );
    case 'low':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-700/50 text-slate-300 border border-slate-600 uppercase tracking-wider">
          Low Priority
        </span>
      );
  }
};

export const QueryCategoryBadge: React.FC<{ category: QueryCategory }> = ({ category }) => {
  switch (category) {
    case 'academic':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-blue-950/60 text-blue-300 border border-blue-800/40">
          <BookOpen className="w-3 h-3 text-blue-400" /> Academic
        </span>
      );
    case 'administrative':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-purple-950/60 text-purple-300 border border-purple-800/40">
          <Building className="w-3 h-3 text-purple-400" /> Admin
        </span>
      );
    case 'technical':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
          <Wrench className="w-3 h-3 text-emerald-400" /> Technical
        </span>
      );
    case 'financial':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-amber-950/60 text-amber-300 border border-amber-800/40">
          <CreditCard className="w-3 h-3 text-amber-400" /> Financial
        </span>
      );
    case 'other':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
          <HelpCircle className="w-3 h-3 text-slate-400" /> General
        </span>
      );
  }
};
