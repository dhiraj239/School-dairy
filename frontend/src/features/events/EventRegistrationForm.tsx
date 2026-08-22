import React, { useState } from 'react';
import {
  X,
  Ticket,
  Users,
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Phone,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Event, RegisterEventDTO } from '../../services/eventService.js';

interface EventRegistrationFormProps {
  event: Event;
  currentUser: any;
  onClose: () => void;
  onSubmit: (dto: RegisterEventDTO) => Promise<void>;
}

export const EventRegistrationForm: React.FC<EventRegistrationFormProps> = ({
  event,
  currentUser,
  onClose,
  onSubmit,
}) => {
  const [guestsCount, setGuestsCount] = useState<number>(0);
  const [emergencyContact, setEmergencyContact] = useState<string>('+1-555-0199');
  const [dietaryRequirements, setDietaryRequirements] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [studentGrade, setStudentGrade] = useState<string>(currentUser?.gradeLevel || 'Grade 10-A');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const startDate = new Date(event.startDate);
  const remainingSpots = event.maxAttendees ? Math.max(0, event.maxAttendees - event.currentAttendeesCount) : null;
  const totalAttendees = 1 + Number(guestsCount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (remainingSpots !== null && totalAttendees > remainingSpots) {
      setError(`Requested seats (${totalAttendees}) exceeds available capacity (${remainingSpots}).`);
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        guestsCount,
        emergencyContact,
        dietaryRequirements,
        notes,
        studentGrade,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to submit registration');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        id="event-registration-modal"
        className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Event Registration</h2>
              <p className="text-xs text-slate-400">Secure your pass for {event.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Event Brief Info Card */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2 text-xs text-slate-300">
            <h3 className="font-semibold text-white text-sm">{event.title}</h3>
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <span>{startDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>{startDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300 col-span-2">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span className="truncate">{event.location}</span>
              </div>
            </div>

            {remainingSpots !== null && (
              <div className="flex items-center justify-between text-[11px] pt-1 text-slate-400">
                <span>Available capacity:</span>
                <span className="font-bold text-emerald-400">{remainingSpots} seats left</span>
              </div>
            )}
          </div>

          {/* Registrant details */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Registrant Name</label>
              <input
                type="text"
                disabled
                value={currentUser?.name || 'Aarav Kumar'}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-300 cursor-not-allowed opacity-80"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Role / Grade</label>
              <input
                type="text"
                value={studentGrade}
                onChange={e => setStudentGrade(e.target.value)}
                placeholder="e.g. Grade 10-A"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Guest Count */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-400" /> Additional Accompanying Guests
              </span>
              <span className="text-slate-400 font-normal">Max 5 guests</span>
            </label>
            <select
              value={guestsCount}
              onChange={e => setGuestsCount(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value={0}>0 (Just myself)</option>
              <option value={1}>1 guest (+1 seat)</option>
              <option value={2}>2 guests (+2 seats)</option>
              <option value={3}>3 guests (+3 seats)</option>
              <option value={4}>4 guests (+4 seats)</option>
              <option value={5}>5 guests (+5 seats)</option>
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Total passes to reserve: <strong className="text-blue-400">{totalAttendees} attendee(s)</strong>
            </p>
          </div>

          {/* Emergency Contact */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> Emergency Contact Number
            </label>
            <input
              type="text"
              value={emergencyContact}
              onChange={e => setEmergencyContact(e.target.value)}
              placeholder="+1-555-0199"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Dietary / Special Requirements */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Dietary / Accessibility Accommodations
            </label>
            <input
              type="text"
              value={dietaryRequirements}
              onChange={e => setDietaryRequirements(e.target.value)}
              placeholder="e.g. Vegetarian, Wheelchair access, etc. (Optional)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" /> Notes for Organizer
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any specific questions, presentation topic, or booth details..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/20"
            >
              {isSubmitting ? (
                <>Processing Registration...</>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Confirm Registration
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
