import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  FileText,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Tag,
  Sparkles,
} from 'lucide-react';
import {
  Event,
  EventCategory,
  TargetAudience,
  CreateEventDTO,
  UpdateEventDTO,
  EventAttachment,
} from '../../services/eventService.js';

interface EventFormProps {
  initialData?: Event | null;
  onClose: () => void;
  onSubmit: (dto: CreateEventDTO | UpdateEventDTO) => Promise<void>;
}

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: 'academic', label: 'Academic & STEM' },
  { value: 'sports', label: 'Sports & Athletics' },
  { value: 'cultural', label: 'Cultural & Arts' },
  { value: 'parent_teacher', label: 'Parent-Teacher (PTM)' },
  { value: 'workshop', label: 'Workshop & Webinar' },
  { value: 'celebration', label: 'National & Cultural Celebration' },
  { value: 'competition', label: 'Inter-School Competition' },
  { value: 'holiday', label: 'School Holiday / Recess' },
  { value: 'other', label: 'General School Activity' },
];

const TARGET_AUDIENCES: { value: TargetAudience; label: string }[] = [
  { value: 'all', label: 'Entire School Community' },
  { value: 'students', label: 'Students Only' },
  { value: 'parents', label: 'Parents Only' },
  { value: 'teachers', label: 'Faculty & Staff Only' },
];

const PRESET_ATTACHMENTS = [
  {
    name: 'Event_Schedule_and_Guidelines.pdf',
    url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    size: 420000,
    mimeType: 'application/pdf',
  },
  {
    name: 'Parent_Consent_and_Rules_Form.pdf',
    url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    size: 280000,
    mimeType: 'application/pdf',
  },
  {
    name: 'Venue_Map_and_Parking_Details.pdf',
    url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    size: 195000,
    mimeType: 'application/pdf',
  },
];

export const EventForm: React.FC<EventFormProps> = ({ initialData, onClose, onSubmit }) => {
  const isEditing = Boolean(initialData);

  // Form State
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState<EventCategory>(initialData?.category || 'academic');
  const [startDate, setStartDate] = useState(
    initialData?.startDate
      ? new Date(initialData.startDate).toISOString().slice(0, 16)
      : new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16)
  );
  const [endDate, setEndDate] = useState(
    initialData?.endDate
      ? new Date(initialData.endDate).toISOString().slice(0, 16)
      : new Date(Date.now() + 86400000 * 3 + 3600000 * 3).toISOString().slice(0, 16)
  );
  const [location, setLocation] = useState(initialData?.location || 'Main Auditorium & STEM Complex');
  const [isVirtual, setIsVirtual] = useState(initialData?.isVirtual || false);
  const [meetingUrl, setMeetingUrl] = useState(initialData?.meetingUrl || '');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>(initialData?.targetAudience || 'all');
  const [registrationRequired, setRegistrationRequired] = useState(initialData?.registrationRequired ?? true);
  const [maxAttendees, setMaxAttendees] = useState<string>(
    initialData?.maxAttendees ? String(initialData.maxAttendees) : '100'
  );
  const [registrationDeadline, setRegistrationDeadline] = useState(
    initialData?.registrationDeadline
      ? new Date(initialData.registrationDeadline).toISOString().slice(0, 16)
      : new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16)
  );
  const [tagsInput, setTagsInput] = useState(initialData?.tags ? initialData.tags.join(', ') : 'Science, Robotics, Workshop');
  const [attachments, setAttachments] = useState<EventAttachment[]>(initialData?.attachments || []);
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status === 'draft' ? 'draft' : 'published');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddAttachment = (preset: typeof PRESET_ATTACHMENTS[0]) => {
    const newAtt: EventAttachment = {
      id: `att-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
      name: preset.name,
      url: preset.url,
      size: preset.size,
      mimeType: preset.mimeType,
      uploadedAt: new Date().toISOString(),
    };
    setAttachments(prev => [...prev, newAtt]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Client-side quick checks
    if (!title.trim() || title.length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
      setError('End Date & Time must be equal to or after Start Date & Time.');
      return;
    }
    if (registrationRequired && registrationDeadline && new Date(registrationDeadline).getTime() > new Date(startDate).getTime()) {
      setError('Registration Deadline must be before or at event start time.');
      return;
    }
    if (isVirtual && (!meetingUrl || !meetingUrl.startsWith('http'))) {
      setError('Please provide a valid virtual meeting URL (starting with http:// or https://).');
      return;
    }

    const payload: CreateEventDTO = {
      title: title.trim(),
      description: description.trim(),
      category,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      location: location.trim(),
      isVirtual,
      meetingUrl: isVirtual ? meetingUrl.trim() : undefined,
      targetAudience,
      registrationRequired,
      maxAttendees: registrationRequired && maxAttendees ? Number(maxAttendees) : undefined,
      registrationDeadline: registrationRequired && registrationDeadline ? new Date(registrationDeadline).toISOString() : undefined,
      tags: tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      attachments,
      status,
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save event');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        id="event-form-modal"
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isEditing ? 'Edit School Event' : 'Create New School Event'}
              </h2>
              <p className="text-xs text-slate-400">Configure event details, schedule, capacity, and attachments</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Title & Category */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Annual Science & Robotics Tech Expo 2026"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as EventCategory)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Audience</label>
                <select
                  value={targetAudience}
                  onChange={e => setTargetAudience(e.target.value as TargetAudience)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {TARGET_AUDIENCES.map(a => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description & Agenda *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Provide a comprehensive summary of the event, scheduled sessions, requirements, and key speakers..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Date & Time Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/50 p-3.5 rounded-xl border border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-400" /> Start Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" /> End Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Location & Virtual Event */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" /> Event Location / Venue *
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-white">
                <input
                  type="checkbox"
                  checked={isVirtual}
                  onChange={e => setIsVirtual(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0"
                />
                <span>Virtual / Online Event</span>
              </label>
            </div>

            <input
              type="text"
              required
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Main Auditorium & STEM Complex, Block B"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />

            {isVirtual && (
              <div className="pt-1">
                <label className="block text-xs font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-cyan-400" /> Meeting Link (Zoom, Google Meet, Teams)
                </label>
                <input
                  type="url"
                  value={meetingUrl}
                  onChange={e => setMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/oak-event-demo"
                  className="w-full bg-slate-950 border border-cyan-500/40 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            )}
          </div>

          {/* Registration Options */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-400" /> Event Registration Settings
              </span>
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={registrationRequired}
                  onChange={e => setRegistrationRequired(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0"
                />
                <span>Require Attendee Registration</span>
              </label>
            </div>

            {registrationRequired && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Max Attendee Capacity (Seats)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxAttendees}
                    onChange={e => setMaxAttendees(e.target.value)}
                    placeholder="e.g. 150"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Registration Deadline
                  </label>
                  <input
                    type="datetime-local"
                    value={registrationDeadline}
                    onChange={e => setRegistrationDeadline(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Attachments Section (PRD Section 41, 88) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Event Attachments & Documents
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500">Quick Attach:</span>
                {PRESET_ATTACHMENTS.slice(0, 2).map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAddAttachment(p)}
                    className="text-[10px] font-medium text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-2 py-0.5 rounded border border-blue-500/20 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-2.5 h-2.5" /> {i === 0 ? 'Schedule PDF' : 'Consent Form'}
                  </button>
                ))}
              </div>
            </div>

            {attachments.length > 0 ? (
              <div className="space-y-1.5">
                {attachments.map(att => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="text-slate-200 truncate">{att.name}</span>
                      <span className="text-[10px] text-slate-500">({Math.round(att.size / 1024)} KB)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-rose-400 hover:text-rose-300 p-1 hover:bg-rose-500/10 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 italic">No attachments attached. Click quick attach above if needed.</p>
            )}
          </div>

          {/* Tags & Publish Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" /> Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder="Science, Robotics, Workshop"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Publication Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="published">Published (Visible to all authorized users)</option>
                <option value="draft">Draft (Private to organizers & admins)</option>
              </select>
            </div>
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
                <>Saving Event...</>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> {isEditing ? 'Update Event' : 'Create & Publish Event'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
