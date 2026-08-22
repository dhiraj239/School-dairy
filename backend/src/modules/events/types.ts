/**
 * @file Events Management Types
 * @module @school-diary/backend/modules/events/types
 * @description Type definitions for Event Management System (PRD Sections 33, 39, 40, 41, 45, 51, 68, 85, 88).
 */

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
  startDate: string; // ISO String
  endDate: string; // ISO String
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
  deletedAt?: string;
  deletedBy?: string;
  createdAt: string;
  updatedAt: string;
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

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  category?: EventCategory;
  startDate?: string;
  endDate?: string;
  location?: string;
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

export interface RegisterEventDTO {
  notes?: string;
  emergencyContact?: string;
  dietaryRequirements?: string;
  guestsCount?: number;
  studentGrade?: string;
}

export interface UpdateRegistrationStatusDTO {
  status: EventRegistrationStatus;
  cancellationReason?: string;
}

export interface CancelEventDTO {
  cancellationReason: string;
}

export interface EventFilterQuery {
  category?: string;
  status?: string;
  timeframe?: 'upcoming' | 'past' | 'today' | 'all';
  startDate?: string;
  endDate?: string;
  location?: string;
  registrationStatus?: 'open' | 'closed' | 'full' | 'not_required';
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
  events: (Event & { userRegistration?: EventRegistration | null })[];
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
