import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Users,
  Search,
  Filter,
  RefreshCw,
  LayoutGrid,
  List,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Video,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Event, EventCategory, EventStats } from '../../services/eventService.js';
import { EventCard } from './EventCard.js';

interface AdminEventsViewProps {
  events: Event[];
  stats: EventStats;
  loading: boolean;
  search: string;
  categoryFilter: string;
  timeframeFilter: string;
  onSearchChange: (val: string) => void;
  onCategoryFilterChange: (val: string) => void;
  onTimeframeFilterChange: (val: string) => void;
  onRefresh: () => void;
  onCreateEvent: () => void;
  onSelectEvent: (event: Event) => void;
  onEditEvent: (event: Event) => void;
  onManageRegistrations: (event: Event) => void;
  onCancelEvent: (event: Event) => void;
  onDeleteEvent: (event: Event) => void;
}

export const AdminEventsView: React.FC<AdminEventsViewProps> = ({
  events,
  stats,
  loading,
  search,
  categoryFilter,
  timeframeFilter,
  onSearchChange,
  onCategoryFilterChange,
  onTimeframeFilterChange,
  onRefresh,
  onCreateEvent,
  onSelectEvent,
  onEditEvent,
  onManageRegistrations,
  onCancelEvent,
  onDeleteEvent,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            Events Management Desk
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Organize institutional schedules, tech exhibitions, athletics meets, webinars, and manage attendee rosters
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition-colors border border-slate-700/80"
            title="Refresh events list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          <button
            id="admin-create-event-btn"
            onClick={onCreateEvent}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" /> Create New Event
          </button>
        </div>
      </div>

      {/* KPI Metric Cards (PRD Section 68) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
          <p className="text-[11px] font-medium text-slate-400">Total Events</p>
          <p className="text-xl font-extrabold text-white mt-1">{stats.totalEvents}</p>
          <span className="text-[10px] text-slate-500 font-mono">Published: {stats.publishedEvents}</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
          <p className="text-[11px] font-medium text-slate-400">Upcoming Events</p>
          <p className="text-xl font-extrabold text-blue-400 mt-1">{stats.upcomingEvents}</p>
          <span className="text-[10px] text-blue-300/80 font-mono">Active registration</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
          <p className="text-[11px] font-medium text-slate-400">Completed Events</p>
          <p className="text-xl font-extrabold text-slate-300 mt-1">{stats.pastEvents}</p>
          <span className="text-[10px] text-slate-500 font-mono">Archived records</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
          <p className="text-[11px] font-medium text-slate-400">Total Registrations</p>
          <p className="text-xl font-extrabold text-indigo-400 mt-1">{stats.totalRegistrations}</p>
          <span className="text-[10px] text-indigo-300/80 font-mono">Confirmed passes</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl col-span-2 md:col-span-1">
          <p className="text-[11px] font-medium text-slate-400">Checked-In Attendees</p>
          <p className="text-xl font-extrabold text-emerald-400 mt-1">{stats.attendedRegistrations}</p>
          <span className="text-[10px] text-emerald-300/80 font-mono">Attended rate: {stats.totalRegistrations ? Math.round((stats.attendedRegistrations / stats.totalRegistrations) * 100) : 0}%</span>
        </div>
      </div>

      {/* Filter and Search Bar (PRD Section 39, 40) */}
      <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            id="admin-events-search-input"
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search by title, location, organizer..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap justify-end">
          {/* Timeframe selector */}
          <select
            value={timeframeFilter}
            onChange={e => onTimeframeFilterChange(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Timeframes</option>
            <option value="upcoming">Upcoming Events</option>
            <option value="today">Happening Today</option>
            <option value="past">Completed / Past</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={e => onCategoryFilterChange(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="academic">Academic & STEM</option>
            <option value="sports">Sports & Athletics</option>
            <option value="cultural">Cultural & Arts</option>
            <option value="parent_teacher">Parent-Teacher (PTM)</option>
            <option value="workshop">Workshops & Webinars</option>
            <option value="celebration">Celebrations</option>
            <option value="holiday">School Holidays</option>
            <option value="other">Other</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Events Presentation (Grid or Table) */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-3" />
          Loading school events...
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-200">No School Events Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {search || categoryFilter !== 'all' || timeframeFilter !== 'all'
              ? 'No events match the active search or category filters.'
              : 'Start by creating your first school event or tech exhibition.'}
          </p>
          <button
            onClick={onCreateEvent}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Event
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isStaff={true}
              onSelect={onSelectEvent}
              onManageRegistrations={onManageRegistrations}
              onEdit={onEditEvent}
              onCancel={onCancelEvent}
            />
          ))}
        </div>
      ) : (
        /* Detailed Table View */
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Event Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Attendees / Cap</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {events.map(event => {
                  const start = new Date(event.startDate);
                  const isCancelled = event.status === 'cancelled';
                  return (
                    <tr key={event.id} className="hover:bg-slate-850/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white line-clamp-1 hover:text-blue-400 cursor-pointer" onClick={() => onSelectEvent(event)}>
                          {event.title}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>Org: {event.organizerName}</span>
                          {event.attachments && event.attachments.length > 0 && (
                            <span className="flex items-center gap-0.5 text-blue-400">
                              <FileText className="w-3 h-3" /> {event.attachments.length}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium uppercase bg-slate-800 text-slate-300 border border-slate-700">
                          {event.category.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-[11px]">
                        <div className="text-slate-200 font-medium">
                          {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="text-slate-500">
                          {start.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs truncate text-[11px]">
                        {event.isVirtual ? (
                          <span className="text-cyan-400 flex items-center gap-1">
                            <Video className="w-3 h-3" /> Virtual Event
                          </span>
                        ) : (
                          event.location
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-[11px]">
                        {event.registrationRequired ? (
                          <div className="font-semibold text-slate-200">
                            {event.currentAttendeesCount} {event.maxAttendees ? `/ ${event.maxAttendees}` : ''}
                          </div>
                        ) : (
                          <span className="text-slate-500">Not Required</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {isCancelled ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Cancelled
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            {event.status}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {event.registrationRequired && (
                            <button
                              onClick={() => onManageRegistrations(event)}
                              className="p-1.5 rounded-lg text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 transition-colors"
                              title="Attendee Roster"
                            >
                              <Users className="w-4 h-4" />
                            </button>
                          )}
                          {!isCancelled && (
                            <button
                              onClick={() => onEditEvent(event)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                              title="Edit Event"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          {!isCancelled && (
                            <button
                              onClick={() => onCancelEvent(event)}
                              className="p-1.5 rounded-lg text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
                              title="Cancel Event"
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteEvent(event)}
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                            title="Delete Event"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
