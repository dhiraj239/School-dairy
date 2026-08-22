/**
 * @file Events API Service
 * @module @school-diary/frontend/services/eventService
 * @description Frontend API client for School Events Management and Registrations (PRD Section 33, 39, 40, 41, 68).
 */

import { authApiClient } from './authService.js';

export type EventCategory =
  | 'academic'
  | 'sports'
  | 'cultural'
  | 'parent_teacher'
  | 'holiday'
  | 'workshop'
  | 'celebration'
  | 'competition'
  | 'other';

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';

export type EventRegistrationStatus = 'confirmed' | 'waitlisted' | 'cancelled' | 'attended';

export type TargetAudience = 'all' | 'students' | 'parents' | 'teachers' | 'grades';

export interface EventAttachment {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface Event {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  category: EventCategory;
  status: EventStatus;
  startDate: string;
  endDate: string;
  location: string;
  isVirtual: boolean;
  meetingUrl?: string;
  organizerId: string;
  organizerName: string;
  organizerRole: string;
  organizerEmail?: string;
  targetAudience: TargetAudience;
  targetGrades?: string[];
  registrationRequired: boolean;
  registrationDeadline?: string;
  maxAttendees?: number;
  currentAttendeesCount: number;
  attachments: EventAttachment[];
  tags: string[];
  coverImageUrl?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  userRegistration?: EventRegistration | null;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle?: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  studentGrade?: string;
  status: EventRegistrationStatus;
  notes?: string;
  emergencyContact?: string;
  dietaryRequirements?: string;
  guestsCount: number;
  registeredAt: string;
  cancelledAt?: string;
  cancellationReason?: string;
  attendedAt?: string;
  event?: Event;
}

export interface CreateEventDTO {
  title: string;
  description: string;
  category: EventCategory;
  startDate: string;
  endDate: string;
  location: string;
  isVirtual?: boolean;
  meetingUrl?: string;
  targetAudience?: TargetAudience;
  targetGrades?: string[];
  registrationRequired?: boolean;
  registrationDeadline?: string;
  maxAttendees?: number;
  attachments?: EventAttachment[];
  tags?: string[];
  coverImageUrl?: string;
  status?: EventStatus;
}

export interface UpdateEventDTO extends Partial<CreateEventDTO> {}

export interface RegisterEventDTO {
  notes?: string;
  emergencyContact?: string;
  dietaryRequirements?: string;
  guestsCount?: number;
  studentGrade?: string;
}

export interface EventFilterQuery {
  category?: string;
  status?: string;
  timeframe?: 'upcoming' | 'past' | 'today' | 'all';
  startDate?: string;
  endDate?: string;
  location?: string;
  registrationStatus?: 'open' | 'closed' | 'full' | 'not_required' | 'all';
  targetAudience?: string;
  organizerId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'startDate' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface EventStats {
  totalEvents: number;
  upcomingEvents: number;
  pastEvents: number;
  publishedEvents: number;
  cancelledEvents: number;
  totalRegistrations: number;
  confirmedRegistrations: number;
  attendedRegistrations: number;
  byCategory: Record<EventCategory, number>;
}

export interface PaginatedEventsResponse {
  events: Event[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  stats: EventStats;
}

class EventServiceAPI {
  private getHeaders(): Record<string, string> {
    const token =
      authApiClient.getAccessToken() ||
      (typeof window !== 'undefined' ? localStorage.getItem('sd_access_token') || '' : '');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  public async getEvents(filters: EventFilterQuery = {}): Promise<PaginatedEventsResponse> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, String(val));
      }
    });

    const res = await fetch(`/api/v1/events?${params.toString()}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve school events';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async getEventById(id: string): Promise<Event> {
    const res = await fetch(`/api/v1/events/${id}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve event';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async createEvent(dto: CreateEventDTO): Promise<Event> {
    const res = await fetch('/api/v1/events', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to create event';
      const err: any = new Error(errorMsg);
      err.errors = json.errors;
      throw err;
    }
    return json.data;
  }

  public async updateEvent(id: string, dto: UpdateEventDTO): Promise<Event> {
    const res = await fetch(`/api/v1/events/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to update event';
      const err: any = new Error(errorMsg);
      err.errors = json.errors;
      throw err;
    }
    return json.data;
  }

  public async cancelEvent(id: string, reason: string): Promise<Event> {
    const res = await fetch(`/api/v1/events/${id}/cancel`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ cancellationReason: reason }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to cancel event';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async deleteEvent(id: string): Promise<void> {
    const res = await fetch(`/api/v1/events/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to delete event';
      throw new Error(errorMsg);
    }
  }

  public async registerForEvent(eventId: string, dto: RegisterEventDTO): Promise<EventRegistration> {
    const res = await fetch(`/api/v1/events/${eventId}/register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to complete registration';
      const err: any = new Error(errorMsg);
      err.errors = json.errors;
      throw err;
    }
    return json.data;
  }

  public async getEventRegistrations(eventId: string): Promise<EventRegistration[]> {
    const res = await fetch(`/api/v1/events/${eventId}/registrations`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to fetch registrations';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async getUserRegistrations(): Promise<(EventRegistration & { event?: Event })[]> {
    const res = await fetch('/api/v1/events/my/registrations', {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to retrieve your registrations';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async cancelRegistration(registrationId: string, reason?: string): Promise<EventRegistration> {
    const res = await fetch(`/api/v1/events/registrations/${registrationId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
      body: JSON.stringify({ reason }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to cancel registration';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  public async updateRegistrationStatus(
    registrationId: string,
    status: EventRegistrationStatus
  ): Promise<EventRegistration> {
    const res = await fetch(`/api/v1/events/registrations/${registrationId}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || 'Failed to update registration status';
      throw new Error(errorMsg);
    }
    return json.data;
  }

  /**
   * Export registrations to CSV (PRD Section 68)
   */
  public exportRegistrationsCsv(event: Event, registrations: EventRegistration[]): void {
    const headers = ['Ticket #', 'Name', 'Email', 'Role', 'Grade', 'Status', 'Guests', 'Emergency Contact', 'Registered At', 'Notes'];
    const rows = registrations.map(r => [
      r.ticketNumber,
      `"${r.userName.replace(/"/g, '""')}"`,
      r.userEmail,
      r.userRole,
      r.studentGrade || 'N/A',
      r.status,
      r.guestsCount,
      `"${(r.emergencyContact || '').replace(/"/g, '""')}"`,
      new Date(r.registeredAt).toLocaleString(),
      `"${(r.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Attendees_Roster.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const EventService = new EventServiceAPI();
