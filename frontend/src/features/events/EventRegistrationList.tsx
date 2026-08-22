import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  Search,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  Ticket,
  Filter,
  UserCheck,
  AlertCircle,
  Phone,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import {
  Event,
  EventRegistration,
  EventRegistrationStatus,
  EventService,
} from '../../services/eventService.js';

interface EventRegistrationListProps {
  event: Event;
  onClose: () => void;
  onRefreshEvent?: () => void;
}

export const EventRegistrationList: React.FC<EventRegistrationListProps> = ({
  event,
  onClose,
  onRefreshEvent,
}) => {
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await EventService.getEventRegistrations(event.id);
      setRegistrations(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch attendee registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [event.id]);

  const handleUpdateStatus = async (regId: string, status: EventRegistrationStatus) => {
    try {
      setActionLoadingId(regId);
      await EventService.updateRegistrationStatus(regId, status);
      await fetchRegistrations();
      if (onRefreshEvent) onRefreshEvent();
    } catch (err: any) {
      alert(`Status update failed: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancelRegistration = async (regId: string) => {
    if (!window.confirm('Are you sure you want to cancel this registration?')) return;
    try {
      setActionLoadingId(regId);
      await EventService.cancelRegistration(regId, 'Cancelled by event organizer');
      await fetchRegistrations();
      if (onRefreshEvent) onRefreshEvent();
    } catch (err: any) {
      alert(`Cancellation failed: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleExport = () => {
    EventService.exportRegistrationsCsv(event, registrations);
  };

  const filteredRegistrations = registrations.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase().trim();
      return (
        r.userName.toLowerCase().includes(q) ||
        r.userEmail.toLowerCase().includes(q) ||
        r.ticketNumber.toLowerCase().includes(q) ||
        (r.studentGrade && r.studentGrade.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const totalRegisteredAttendees = registrations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + 1 + (r.guestsCount || 0), 0);

  const totalConfirmed = registrations.filter(r => r.status === 'confirmed').length;
  const totalAttended = registrations.filter(r => r.status === 'attended').length;
  const totalCancelled = registrations.filter(r => r.status === 'cancelled').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        id="event-roster-modal"
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Attendee Roster & Check-In</h2>
              <p className="text-xs text-slate-400 truncate max-w-lg">{event.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              disabled={registrations.length === 0}
              className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 disabled:opacity-40 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" /> Export CSV
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Metric Bar */}
        <div className="grid grid-cols-4 gap-3 p-4 bg-slate-950/40 border-b border-slate-800 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl">
            <p className="text-slate-400 text-[11px]">Total Headcount</p>
            <p className="text-base font-bold text-white mt-0.5">
              {totalRegisteredAttendees}{' '}
              {event.maxAttendees && <span className="text-xs text-slate-400 font-normal">/ {event.maxAttendees}</span>}
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl">
            <p className="text-slate-400 text-[11px]">Confirmed Passes</p>
            <p className="text-base font-bold text-blue-400 mt-0.5">{totalConfirmed}</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl">
            <p className="text-slate-400 text-[11px]">Checked-In / Attended</p>
            <p className="text-base font-bold text-emerald-400 mt-0.5">{totalAttended}</p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl">
            <p className="text-slate-400 text-[11px]">Cancelled</p>
            <p className="text-base font-bold text-rose-400 mt-0.5">{totalCancelled}</p>
          </div>
        </div>

        {/* Toolbar Filter & Search */}
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/20">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, ticket #, email..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Statuses ({registrations.length})</option>
              <option value="confirmed">Confirmed</option>
              <option value="attended">Attended</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Registration Table / List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
              <Clock className="w-6 h-6 animate-spin text-blue-500 mb-2" />
              Loading attendee records...
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>{error}</span>
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              <Users className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p className="font-semibold text-slate-300">No registrations found</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {search || statusFilter !== 'all' ? 'Try adjusting your search filters.' : 'No attendees have registered for this event yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRegistrations.map(reg => {
                const isActionLoading = actionLoadingId === reg.id;
                return (
                  <div
                    key={reg.id}
                    className="bg-slate-950/70 hover:bg-slate-950 border border-slate-800 rounded-xl p-3.5 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-blue-400 font-bold border border-slate-700">
                          {reg.ticketNumber}
                        </span>
                        <h4 className="font-bold text-white">{reg.userName}</h4>
                        <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                          {reg.userRole}
                        </span>
                        {reg.studentGrade && (
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                            {reg.studentGrade}
                          </span>
                        )}
                        {reg.guestsCount > 0 && (
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 font-semibold">
                            +{reg.guestsCount} Guest(s)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-500" /> {reg.userEmail}
                        </span>
                        {reg.emergencyContact && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-500" /> {reg.emergencyContact}
                          </span>
                        )}
                        <span>Registered {new Date(reg.registeredAt).toLocaleDateString()}</span>
                      </div>

                      {reg.notes && (
                        <p className="text-[11px] text-amber-300/90 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 mt-1">
                          <strong>Note:</strong> {reg.notes}
                        </p>
                      )}

                      {reg.dietaryRequirements && (
                        <p className="text-[11px] text-purple-300/90 bg-purple-500/5 px-2 py-0.5 rounded border border-purple-500/10 mt-1">
                          <strong>Dietary / Access:</strong> {reg.dietaryRequirements}
                        </p>
                      )}
                    </div>

                    {/* Status badge & Quick Actions */}
                    <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                      {reg.status === 'attended' ? (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Checked-In
                        </span>
                      ) : reg.status === 'cancelled' ? (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Cancelled
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Confirmed
                        </span>
                      )}

                      {reg.status === 'confirmed' && (
                        <button
                          disabled={isActionLoading}
                          onClick={() => handleUpdateStatus(reg.id, 'attended')}
                          className="px-2.5 py-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors flex items-center gap-1"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Check-In
                        </button>
                      )}

                      {reg.status !== 'cancelled' && (
                        <button
                          disabled={isActionLoading}
                          onClick={() => handleCancelRegistration(reg.id)}
                          className="px-2 py-1 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Cancel Registration"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
