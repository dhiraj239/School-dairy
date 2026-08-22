import React from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  Ticket,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Tag,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { Event, EventCategory } from '../../services/eventService.js';

interface EventCardProps {
  event: Event;
  isStaff: boolean;
  onSelect: (event: Event) => void;
  onRegister?: (event: Event) => void;
  onManageRegistrations?: (event: Event) => void;
  onEdit?: (event: Event) => void;
  onCancel?: (event: Event) => void;
}

const CATEGORY_COLORS: Record<EventCategory, { bg: string; text: string; border: string }> = {
  academic: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  sports: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  cultural: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  parent_teacher: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  holiday: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20' },
  workshop: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  celebration: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20' },
  competition: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  other: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' },
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isStaff,
  onSelect,
  onRegister,
  onManageRegistrations,
  onEdit,
  onCancel,
}) => {
  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const now = new Date();
  const isPast = endDate.getTime() < now.getTime();
  const isToday = startDate.toDateString() === now.toDateString();
  const isRegistered = Boolean(event.userRegistration);

  const categoryStyle = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;

  const isFull = event.maxAttendees ? event.currentAttendeesCount >= event.maxAttendees : false;
  const isDeadlinePassed = event.registrationDeadline ? new Date(event.registrationDeadline).getTime() < now.getTime() : false;
  const canRegister = event.registrationRequired && event.status === 'published' && !isPast && !isDeadlinePassed && !isFull && !isRegistered;

  const capacityPercent = event.maxAttendees ? Math.min(100, Math.round((event.currentAttendeesCount / event.maxAttendees) * 100)) : 0;

  return (
    <div
      id={`event-card-${event.id}`}
      className={`group relative bg-slate-900/90 hover:bg-slate-850 border rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between shadow-lg ${
        event.status === 'cancelled'
          ? 'border-rose-900/40 opacity-75'
          : isRegistered
          ? 'border-indigo-500/40 shadow-indigo-500/5'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      <div>
        {/* Top Badges & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border uppercase tracking-wider ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
            >
              {event.category.replace('_', ' ')}
            </span>

            {event.status === 'cancelled' ? (
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Cancelled
              </span>
            ) : isToday ? (
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                Happening Today
              </span>
            ) : isPast ? (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                Completed
              </span>
            ) : (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                Upcoming
              </span>
            )}

            {event.isVirtual && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center gap-1">
                <Video className="w-3 h-3" /> Virtual
              </span>
            )}
          </div>

          {isRegistered && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5" /> Registered
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelect(event)}
          className="text-base font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-2 cursor-pointer mb-2"
        >
          {event.title}
        </h3>

        {/* Description snippet */}
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">{event.description}</p>

        {/* Key Event Details Grid */}
        <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="font-medium text-slate-200">
              {startDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>
              {startDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} –{' '}
              {endDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px] text-slate-400">
            <span>
              Organized by <strong className="text-slate-300">{event.organizerName}</strong>
            </span>
            <span>Target: <strong className="capitalize text-slate-300">{event.targetAudience}</strong></span>
          </div>
        </div>

        {/* Capacity / Registration Bar */}
        {event.registrationRequired && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                Attendees & Capacity:
              </span>
              <span className="font-semibold text-slate-200">
                {event.currentAttendeesCount} {event.maxAttendees ? `/ ${event.maxAttendees}` : 'registered'}
                {isFull && <span className="ml-1.5 text-rose-400 font-bold">(Full)</span>}
              </span>
            </div>

            {event.maxAttendees && (
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    capacityPercent >= 90
                      ? 'bg-rose-500'
                      : capacityPercent >= 70
                      ? 'bg-amber-500'
                      : 'bg-blue-500'
                  }`}
                  style={{ width: `${capacityPercent}%` }}
                />
              </div>
            )}

            {event.registrationDeadline && (
              <p className="text-[11px] text-slate-400 mt-1">
                Deadline:{' '}
                <span className={isDeadlinePassed ? 'text-rose-400 font-semibold' : 'text-slate-300 font-medium'}>
                  {new Date(event.registrationDeadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  {isDeadlinePassed && ' (Passed)'}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Attachments preview indicator */}
        {event.attachments && event.attachments.length > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-3">
            <FileText className="w-3 h-3 text-blue-400" />
            <span>{event.attachments.length} attachment{event.attachments.length > 1 ? 's' : ''} available</span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 mt-auto">
        <button
          id={`event-details-btn-${event.id}`}
          onClick={() => onSelect(event)}
          className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 transition-colors flex items-center gap-1"
        >
          View Details <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2">
          {isStaff ? (
            <>
              {event.registrationRequired && onManageRegistrations && (
                <button
                  id={`event-roster-btn-${event.id}`}
                  onClick={() => onManageRegistrations(event)}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors flex items-center gap-1"
                  title="View attendee registrations"
                >
                  <Users className="w-3.5 h-3.5" /> Roster ({event.currentAttendeesCount})
                </button>
              )}
              {onEdit && event.status !== 'cancelled' && (
                <button
                  id={`event-edit-btn-${event.id}`}
                  onClick={() => onEdit(event)}
                  className="text-xs font-medium text-slate-400 hover:text-slate-200 px-2 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Edit
                </button>
              )}
            </>
          ) : (
            <>
              {canRegister && onRegister && (
                <button
                  id={`event-register-btn-${event.id}`}
                  onClick={() => onRegister(event)}
                  className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-blue-500/20"
                >
                  <Ticket className="w-3.5 h-3.5" /> Register
                </button>
              )}
              {isRegistered && (
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-500/30">
                  {event.userRegistration?.ticketNumber}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
