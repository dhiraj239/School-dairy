/**
 * @file Unified Search Component (Stage 20)
 * @module @school-diary/frontend/features/search/UnifiedSearch
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  User,
  GraduationCap,
  Award,
  Calendar,
  FileText,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  Filter,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../../../src/context/ThemeContext.js';
import { searchService, SearchResult } from '../../services/searchService.js';

export default function UnifiedSearch() {
  const { modeConfig, accentConfig } = useTheme();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('ALL');

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      const types = selectedType === 'ALL' ? undefined : [selectedType];
      const res = await searchService.search(query, types);
      setResults(res);
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, selectedType]);

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'STUDENT':
      case 'TEACHER':
        return <User className="w-4 h-4 text-emerald-400" />;
      case 'CLASS':
      case 'SUBJECT':
        return <BookOpen className="w-4 h-4 text-indigo-400" />;
      case 'ASSIGNMENT':
      case 'NOTE':
        return <FileText className="w-4 h-4 text-amber-400" />;
      case 'EVENT':
      case 'ANNOUNCEMENT':
        return <Calendar className="w-4 h-4 text-sky-400" />;
      case 'EXAMINATION':
      case 'RESULT':
      case 'CERTIFICATE':
        return <Award className="w-4 h-4 text-purple-400" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  const filterTabs = [
    { id: 'ALL', label: 'All Entities' },
    { id: 'STUDENT', label: 'Students' },
    { id: 'TEACHER', label: 'Teachers' },
    { id: 'CLASS', label: 'Classes & Subjects' },
    { id: 'ASSIGNMENT', label: 'Assignments & Notes' },
    { id: 'ANNOUNCEMENT', label: 'Announcements' },
    { id: 'CERTIFICATE', label: 'Certificates & Results' },
  ];

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div
        className={`p-6 sm:p-8 rounded-2xl border shadow-sm text-center relative overflow-hidden ${
          modeConfig.isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Stage 20 · Authorization-Aware Search (PRD Section 39)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100">Enterprise Unified Search</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Instantly query across students, teachers, assignments, examinations, report cards, and official certificates.
          </p>

          <div className="relative mt-4">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Search by student name, subject, certificate number, or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-3.5 rounded-2xl text-sm sm:text-base border shadow-inner focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                modeConfig.isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedType(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedType === tab.id
                ? `${accentConfig.btnPrimaryClass} text-white border-transparent shadow`
                : modeConfig.isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-slate-400 animate-pulse text-xs font-semibold">
            Searching institutional records...
          </div>
        ) : query.trim() === '' ? (
          <div
            className={`p-12 rounded-2xl border text-center ${
              modeConfig.isDark ? 'bg-slate-900/40 border-slate-800/60' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Search className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="font-bold text-sm text-slate-300">Begin typing to search the school system</h3>
            <p className="text-xs text-slate-500 mt-1">Try searching for "Aarav", "Mathematics", "TC-2026", or "Science"</p>
          </div>
        ) : results.length === 0 ? (
          <div
            className={`p-12 rounded-2xl border text-center ${
              modeConfig.isDark ? 'bg-slate-900/40 border-slate-800/60' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <h3 className="font-bold text-sm text-slate-300">No matching records found for "{query}"</h3>
            <p className="text-xs text-slate-500 mt-1">Check spelling or broaden your search criteria.</p>
          </div>
        ) : (
          results.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 rounded-2xl border transition flex items-center justify-between gap-4 ${
                modeConfig.isDark
                  ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`p-3 rounded-2xl shrink-0 ${
                    modeConfig.isDark ? 'bg-slate-950 border border-slate-800' : 'bg-slate-100 border border-slate-200'
                  }`}
                >
                  {getEntityIcon(item.entityType)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                      {item.entityType}
                    </span>
                    {item.subtitle && <span className="text-xs text-slate-400 font-medium">{item.subtitle}</span>}
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-100 mt-1">{item.title}</h3>
                  {item.description && <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => alert(`Navigating to ${item.entityType}: ${item.title}`)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 border shrink-0 transition ${
                  modeConfig.isDark
                    ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>View Record</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
