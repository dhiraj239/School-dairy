/**
 * @file Events Management Service
 * @module @school-diary/backend/modules/events/service
 * @description Business logic, authorization enforcement, notification triggers, and audit trails for School Events (PRD Sections 33, 39, 40, 41, 45, 49, 51, 68, 85, 88).
 */

import { eventRepository } from './repository.js';
import {
  CreateEventDTO,
  UpdateEventDTO,
  RegisterEventDTO,
  UpdateRegistrationStatusDTO,
  CancelEventDTO,
  EventFilterQuery,
} from './types.js';
import { EventValidator } from './validator.js';
import { userRepository } from '../users/repository.js';
import { notificationService } from '../notifications/service.js';

export class EventService {
  /**
   * Get events with authorization-aware filtering (PRD Section 33, 39, 40)
   */
  async getEvents(user: any, filters: EventFilterQuery = {}) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;

    const queryFilters: EventFilterQuery = { ...filters };

    // Role-based visibility enforcement
    const isStaffOrAdmin =
      userRole === 'SUPER_ADMIN' ||
      userRole === 'SCHOOL_ADMIN' ||
      userRole === 'CLASS_TEACHER' ||
      userRole === 'SUBJECT_TEACHER';

    // If student or parent, restrict to published events only
    if (!isStaffOrAdmin) {
      if (!queryFilters.status || queryFilters.status === 'all' || queryFilters.status === 'draft') {
        queryFilters.status = 'published';
      }
    }

    return eventRepository.findAll(queryFilters, userId);
  }

  /**
   * Get single event by ID with authorization check
   */
  async getEventById(id: string, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;

    const event = await eventRepository.findById(id, userId);
    if (!event) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const isStaffOrAdmin =
      userRole === 'SUPER_ADMIN' ||
      userRole === 'SCHOOL_ADMIN' ||
      userRole === 'CLASS_TEACHER' ||
      userRole === 'SUBJECT_TEACHER';

    // Draft events only visible to organizer or admins
    if (event.status === 'draft' && !isStaffOrAdmin && event.organizerId !== userId) {
      const error: any = new Error('Access denied: Event is not yet published');
      error.statusCode = 403;
      throw error;
    }

    return event;
  }

  /**
   * Create a new School Event (Admin / Teacher Organizers only)
   */
  async createEvent(dto: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email || 'Staff Member';
    const schoolId = user.schoolId || 'sch-oakridge-001';

    // Authorization check (Section 33, 85)
    if (userRole === 'STUDENT' || userRole === 'PARENT') {
      const error: any = new Error('Unauthorized: Only school administrators and teachers can create events');
      error.statusCode = 403;
      throw error;
    }

    const validation = EventValidator.validateCreate(dto);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const newEvent = await eventRepository.create(validation.data, {
      id: userId,
      name: fullName,
      role: userRole,
      email: user.email,
      schoolId,
    });

    // Notification Triggers (PRD Section 49 / Stage 13)
    if (newEvent.status === 'published') {
      try {
        await notificationService.sendNotification({
          userId: 'usr-admin-01',
          schoolId,
          type: 'EVENT_CREATED',
          title: `New Event Published: ${newEvent.title}`,
          message: `${fullName} has scheduled a new ${newEvent.category} event "${newEvent.title}" on ${new Date(newEvent.startDate).toLocaleDateString()}.`,
          actionUrl: `/events/${newEvent.id}`,
        });
      } catch (notifErr) {
        console.warn('[Events] Notification dispatch warning:', notifErr);
      }
    }

    // Audit Trail (PRD Section 51)
    userRepository.logActivity({
      action: 'EVENT_CREATED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'staff@oakridgeacademy.edu', role: userRole },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Created ${newEvent.status} event "${newEvent.title}" in category ${newEvent.category}`,
      details: { eventId: newEvent.id, category: newEvent.category, registrationRequired: newEvent.registrationRequired },
    });

    return newEvent;
  }

  /**
   * Update an existing event
   */
  async updateEvent(id: string, dto: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Staff Member';

    const existing = await eventRepository.findById(id);
    if (!existing) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOrganizer = existing.organizerId === userId;

    if (!isAdmin && !isOrganizer) {
      const error: any = new Error('Unauthorized: Only administrators or the assigned event organizer can edit this event');
      error.statusCode = 403;
      throw error;
    }

    const validation = EventValidator.validateUpdate(dto, existing);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const updated = await eventRepository.update(id, validation.data);

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_UPDATED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'staff@oakridgeacademy.edu', role: userRole },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Updated event details for "${existing.title}"`,
      details: { eventId: id, updatedFields: Object.keys(validation.data) },
    });

    return updated;
  }

  /**
   * Cancel an event (with registrant broadcast notification)
   */
  async cancelEvent(id: string, dto: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Staff Member';

    const existing = await eventRepository.findById(id);
    if (!existing) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOrganizer = existing.organizerId === userId;

    if (!isAdmin && !isOrganizer) {
      const error: any = new Error('Unauthorized: Only administrators or the event organizer can cancel this event');
      error.statusCode = 403;
      throw error;
    }

    const validation = EventValidator.validateCancel(dto);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const updated = await eventRepository.update(id, {
      status: 'cancelled',
      cancellationReason: validation.data.cancellationReason,
      cancelledAt: new Date().toISOString(),
      cancelledBy: userId,
    });

    // Notify all registered attendees (PRD Section 49)
    try {
      const registrations = await eventRepository.findRegistrationsByEventId(id);
      const activeRegs = registrations.filter(r => r.status === 'confirmed');

      for (const reg of activeRegs) {
        await notificationService.sendNotification({
          userId: reg.userId,
          schoolId: existing.schoolId,
          type: 'EVENT_CANCELLED',
          title: `Event Cancelled: ${existing.title}`,
          message: `The event "${existing.title}" scheduled for ${new Date(existing.startDate).toLocaleDateString()} has been cancelled. Reason: ${validation.data.cancellationReason}`,
          actionUrl: `/events/${existing.id}`,
        });
      }
    } catch (notifErr) {
      console.warn('[Events] Cancellation broadcast warning:', notifErr);
    }

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_CANCELLED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'staff@oakridgeacademy.edu', role: userRole },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Cancelled event "${existing.title}". Reason: ${validation.data.cancellationReason}`,
      details: { eventId: id, reason: validation.data.cancellationReason },
    });

    return updated;
  }

  /**
   * Soft Delete an Event (PRD Section 72)
   */
  async deleteEvent(id: string, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Staff Member';

    const existing = await eventRepository.findById(id);
    if (!existing) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOrganizer = existing.organizerId === userId;

    if (!isAdmin && !isOrganizer) {
      const error: any = new Error('Unauthorized: Only administrators or the event organizer can delete this event');
      error.statusCode = 403;
      throw error;
    }

    await eventRepository.softDelete(id, userId);

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_DELETED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'staff@oakridgeacademy.edu', role: userRole },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Soft-deleted event record "${existing.title}"`,
      details: { eventId: id },
    });

    return { success: true, message: 'Event successfully deleted' };
  }

  // --- Registration Operations ---

  /**
   * Register authenticated user for an event (PRD Section 33, 45, 85)
   */
  async registerForEvent(eventId: string, dto: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email || 'User';
    const email = user.email || 'user@oakridgeacademy.edu';

    const event = await eventRepository.findById(eventId);
    if (!event) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    if (event.status !== 'published') {
      const error: any = new Error('Registration is not available for this event status');
      error.statusCode = 400;
      throw error;
    }

    if (!event.registrationRequired) {
      const error: any = new Error('This event does not require registration. All attendees are welcome!');
      error.statusCode = 400;
      throw error;
    }

    const now = new Date().getTime();

    // Check past event
    if (new Date(event.startDate).getTime() <= now) {
      const error: any = new Error('Cannot register for a past or ongoing event');
      error.statusCode = 400;
      throw error;
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date(event.registrationDeadline).getTime() < now) {
      const error: any = new Error('Registration deadline has passed for this event');
      error.statusCode = 400;
      throw error;
    }

    const validation = EventValidator.validateRegister(dto);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const requestedSeats = 1 + (validation.data.guestsCount || 0);

    // Check capacity limit
    if (event.maxAttendees && event.currentAttendeesCount + requestedSeats > event.maxAttendees) {
      const error: any = new Error(`Event is full. Remaining spots: ${Math.max(0, event.maxAttendees - event.currentAttendeesCount)}.`);
      error.statusCode = 409;
      throw error;
    }

    let registration;
    try {
      registration = await eventRepository.createRegistration(
        eventId,
        {
          id: userId,
          name: fullName,
          email,
          role: userRole,
          studentGrade: validation.data.studentGrade || user.gradeLevel || user.studentGrade,
        },
        validation.data
      );
    } catch (repoErr: any) {
      const error: any = new Error(repoErr.message || 'Registration failed');
      error.statusCode = repoErr.message.includes('already registered') ? 409 : 400;
      throw error;
    }

    // Notification Triggers (PRD Section 49)
    try {
      // Confirmation to user
      await notificationService.sendNotification({
        userId,
        schoolId: event.schoolId,
        type: 'EVENT_REGISTRATION_CONFIRMED',
        title: `Registration Confirmed: ${event.title}`,
        message: `Your registration for "${event.title}" is confirmed. Ticket: ${registration.ticketNumber} (${requestedSeats} seat${requestedSeats > 1 ? 's' : ''}).`,
        actionUrl: `/events/${event.id}`,
      });

      // Alert to event organizer
      if (event.organizerId && event.organizerId !== userId) {
        await notificationService.sendNotification({
          userId: event.organizerId,
          schoolId: event.schoolId,
          type: 'EVENT_REGISTRATION_CONFIRMED',
          title: `New Registration: ${event.title}`,
          message: `${fullName} (${userRole}) registered for ${event.title} (${requestedSeats} attendee${requestedSeats > 1 ? 's' : ''}).`,
          actionUrl: `/events/${event.id}`,
        });
      }
    } catch (notifErr) {
      console.warn('[Events] Registration notification dispatch warning:', notifErr);
    }

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_REGISTERED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email, role: userRole },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Registered for event "${event.title}" with ticket ${registration.ticketNumber}`,
      details: { eventId, ticketNumber: registration.ticketNumber, guestsCount: validation.data.guestsCount },
    });

    return registration;
  }

  /**
   * Get attendee registrations for an event (Organizer / Admin view)
   */
  async getEventRegistrations(eventId: string, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;

    const event = await eventRepository.findById(eventId);
    if (!event) {
      const error: any = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOrganizer = event.organizerId === userId;

    if (!isAdmin && !isOrganizer) {
      const error: any = new Error('Unauthorized: Only event organizers or administrators can view the full attendee roster');
      error.statusCode = 403;
      throw error;
    }

    return eventRepository.findRegistrationsByEventId(eventId);
  }

  /**
   * Get all registered events for the current user (My Events)
   */
  async getUserRegistrations(user: any) {
    const userId = user.id || user.userId;
    return eventRepository.findRegistrationsByUserId(userId);
  }

  /**
   * Cancel an existing registration
   */
  async cancelRegistration(registrationId: string, reason: string | undefined, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'User';

    const reg = await eventRepository.findRegistrationById(registrationId);
    if (!reg) {
      const error: any = new Error('Registration record not found');
      error.statusCode = 404;
      throw error;
    }

    const event = await eventRepository.findById(reg.eventId);
    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOwner = reg.userId === userId;
    const isOrganizer = event ? event.organizerId === userId : false;

    if (!isAdmin && !isOwner && !isOrganizer) {
      const error: any = new Error('Unauthorized to cancel this registration');
      error.statusCode = 403;
      throw error;
    }

    const updated = await eventRepository.updateRegistrationStatus(
      registrationId,
      'cancelled',
      reason || (isOwner ? 'Cancelled by attendee' : 'Cancelled by administrator')
    );

    // Notification Trigger
    try {
      await notificationService.sendNotification({
        userId: reg.userId,
        schoolId: event?.schoolId || 'sch-oakridge-001',
        type: 'EVENT_REGISTRATION_CANCELLED',
        title: `Registration Cancelled: ${reg.eventTitle || 'Event'}`,
        message: `Your registration (Ticket: ${reg.ticketNumber}) has been cancelled.`,
        actionUrl: `/events/${reg.eventId}`,
      });
    } catch (notifErr) {
      console.warn('[Events] Cancel notification warning:', notifErr);
    }

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_REGISTRATION_CANCELLED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'user@oakridgeacademy.edu', role: userRole },
      targetUserId: reg.userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Cancelled registration ${reg.ticketNumber} for event "${reg.eventTitle}"`,
      details: { registrationId, ticketNumber: reg.ticketNumber, reason },
    });

    return updated;
  }

  /**
   * Update Registration Status (e.g. mark Attended / Confirmed)
   */
  async updateRegistrationStatus(registrationId: string, status: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Staff Member';

    const reg = await eventRepository.findRegistrationById(registrationId);
    if (!reg) {
      const error: any = new Error('Registration record not found');
      error.statusCode = 404;
      throw error;
    }

    const event = await eventRepository.findById(reg.eventId);
    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';
    const isOrganizer = event ? event.organizerId === userId : false;

    if (!isAdmin && !isOrganizer) {
      const error: any = new Error('Unauthorized: Only organizers and administrators can update attendance status');
      error.statusCode = 403;
      throw error;
    }

    const updated = await eventRepository.updateRegistrationStatus(registrationId, status);

    // Audit Trail
    userRepository.logActivity({
      action: 'EVENT_REGISTRATION_STATUS_CHANGED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'staff@oakridgeacademy.edu', role: userRole },
      targetUserId: reg.userId,
      ipAddress: '127.0.0.1',
      userAgent: 'EventsService/1.0',
      description: `Updated status of ticket ${reg.ticketNumber} to ${status}`,
      details: { registrationId, ticketNumber: reg.ticketNumber, status },
    });

    return updated;
  }
}

export const eventService = new EventService();
