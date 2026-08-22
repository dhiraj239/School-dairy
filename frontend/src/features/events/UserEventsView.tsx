import React, { useState } from 'react';
import {
  Calendar,
  Ticket,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  Video,
  Download,
  FileText,
  AlertCircle,
  XCircle,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import { Event, EventRegistration, EventCategory } from '../../services/eventService.js';
import { EventCard } from './EventCard.js';

interface UserEventsViewProps {
  events: Event[];
  userRegistrations: (EventRegistration & { event?: Event })[];
  loading: boolean;
  search: string;
  categoryFilter: string;
  timeframeFilter: string;
  onSearchChange: (val: string) => void;
  onCategoryFilterChange: (val: string) => void;
  onTimeframeFilterChange: (val: string) => void;
  onRefresh: () => void;
  onSelectEvent: (event: Event) => void;
  onRegisterEvent: (event: Event) => void;
  onCancelRegistration: (registrationId: string) => void;
}

export const UserEventsView: React.FC<UserEventsViewProps> = ({
  events,
  userRegistrations,
  loading,
  search,
  categoryFilter,
  timeframeFilter,
  onSearchChange,
  onCategoryFilterChange,
  onTimeframeFilterChange,
  onRefresh,
  onSelectEvent,
  onRegisterEvent,
  onCancelRegistration,
}) => {
  const [activeTab, setActiveTab] = useState<'explore' | 'my_passes'>('explore');

  const activeRegistrations = userRegistrations.filter(r => r.status !== 'cancelled');

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            School Events & Activities
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Discover upcoming exhibitions, sports tournaments, workshops, and manage your event registration passes
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Explore Events ({events.length})
            </button>
            <button
              onClick={() => setActiveTab('my_passes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'my_passes'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" /> My Registered Passes ({activeRegistrations.length})
            </button>
          </div>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition-colors border border-slate-700/80"
            title="Refresh events"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        </div>
      </div>

      {activeTab === 'explore' ? (
        <>
          {/* Search & Filter Controls */}
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={e => onSearchChange(e.target.value)}
                placeholder="Search events, workshops, sports..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap justify-end">
              <select
                value={timeframeFilter}
                onChange={e => onTimeframeFilterChange(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="upcoming">Upcoming Events</option>
                <option value="today">Happening Today</option>
                <option value="past">Past Events</option>
                <option value="all">All Events</option>
              </select>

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
                <option value="workshop">Workshops</option>
                <option value="celebration">Celebrations</option>
                <option value="holiday">Holidays</option>
              </select>
            </div>
          </div>

          {/* Events Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-3" />
              Loading school events catalog...
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
              <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No Events Found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No events currently match your selected filters. Check back soon for new school schedules and exhibitions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {events.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  isStaff={false}
                  onSelect={onSelectEvent}
                  onRegister={onRegisterEvent}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        /* My Passes Tab */
        <div className="space-y-4">
          {userRegistrations.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
              <Ticket className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-200">No Event Passes Yet</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                You have not registered for any upcoming events. Switch to the Explore tab to reserve your spot.
              </p>
              <button
                onClick={() => setActiveTab('explore')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors inline-flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" /> Explore Events
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userRegistrations.map(reg => {
                const event = reg.event;
                const isCancelled = reg.status === 'cancelled';
                const startDate = event ? new Date(event.startDate) : new Date(reg.registeredAt);

                return (
                  <div
                    key={reg.id}
                    className={`bg-slate-900/90 border rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-colors ${
                      isCancelled ? 'border-slate-800 opacity-60' : 'border-indigo-500/30'
                    }`}
                  >
                    <div>
                      {/* Top Ticket Bar */}
                      <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {reg.ticketNumber}
                          </span>
                          {isCancelled ? (
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              Cancelled
                            </span>
                          ) : reg.status === 'attended' ? (
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Attended
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Confirmed Pass
                            </span>
                          )}
                        </div>

                        {reg.guestsCount > 0 && (
                          <span className="text-[11px] text-purple-300 font-semibold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                            +{reg.guestsCount} Guest(s)
                          </span>
                        )}
                      </div>

                      {/* Event Title */}
                      <h3 className="font-bold text-white text-base mb-2">
                        {reg.eventTitle || event?.title || 'School Event'}
                      </h3>

                      {/* Details Box */}
                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs text-slate-300 mb-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span>
                            {startDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        {event && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span>
                              {new Date(event.startDate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} –{' '}
                              {new Date(event.endDate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )}
                        {event && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span className="truncate">{event.location}</span>
                          </div>
                        )}
                      </div>

                      {/* Notes / Emergency */}
                      {reg.notes && (
                        <p className="text-[11px] text-slate-400 mb-2">
                          <strong className="text-slate-300">Your Note:</strong> {reg.notes}
                        </p>
                      )}

                      {isCancelled && reg.cancellationReason && (
                        <p className="text-[11px] text-rose-400 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20 mb-2">
                          <strong>Cancellation Reason:</strong> {reg.cancellationReason}
                        </p>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 mt-2">
                      {event && (
                        <button
                          onClick={() => onSelectEvent(event)}
                          className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 transition-colors flex items-center gap-1"
                        >
                          Event Info <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {!isCancelled && reg.status !== 'attended' && (
                        <button
                          onClick={() => onCancelRegistration(reg.id)}
                          className="text-xs font-medium text-rose-400 hover:text-rose-300 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                        >
                          Cancel Pass
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
