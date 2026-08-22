/**
 * @file Events Validator
 * @module @school-diary/backend/modules/events/validator
 * @description Input validation and business rule enforcement for events (PRD Section 45, 88).
 */

import { CreateEventDTO, UpdateEventDTO, RegisterEventDTO, CancelEventDTO, EventCategory } from './types.js';

const ALLOWED_CATEGORIES: EventCategory[] = [
  'academic',
  'sports',
  'cultural',
  'parent_teacher',
  'holiday',
  'workshop',
  'celebration',
  'competition',
  'other',
];

export class EventValidator {
  static validateCreate(data: any): { isValid: boolean; errors: Record<string, string>; data?: CreateEventDTO } {
    const errors: Record<string, string> = {};

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 3) {
      errors.title = 'Title is required and must be at least 3 characters.';
    } else if (data.title.trim().length > 150) {
      errors.title = 'Title cannot exceed 150 characters.';
    }

    if (!data.description || typeof data.description !== 'string' || data.description.trim().length < 10) {
      errors.description = 'Description is required and must be at least 10 characters.';
    }

    if (!data.category || !ALLOWED_CATEGORIES.includes(data.category)) {
      errors.category = `Invalid category. Must be one of: ${ALLOWED_CATEGORIES.join(', ')}`;
    }

    if (!data.startDate || isNaN(Date.parse(data.startDate))) {
      errors.startDate = 'A valid start date and time is required.';
    }

    if (!data.endDate || isNaN(Date.parse(data.endDate))) {
      errors.endDate = 'A valid end date and time is required.';
    }

    if (data.startDate && data.endDate && !errors.startDate && !errors.endDate) {
      const start = new Date(data.startDate).getTime();
      const end = new Date(data.endDate).getTime();
      if (end < start) {
        errors.endDate = 'End date and time must be after or equal to start date and time.';
      }
    }

    if (!data.location || typeof data.location !== 'string' || data.location.trim().length === 0) {
      errors.location = 'Location or venue details are required.';
    }

    if (data.isVirtual && (!data.meetingUrl || typeof data.meetingUrl !== 'string' || !data.meetingUrl.startsWith('http'))) {
      errors.meetingUrl = 'Virtual events require a valid online meeting URL (e.g. Google Meet, Zoom).';
    }

    const registrationRequired = Boolean(data.registrationRequired);

    if (registrationRequired) {
      if (data.maxAttendees !== undefined && data.maxAttendees !== null && data.maxAttendees !== '') {
        const cap = Number(data.maxAttendees);
        if (isNaN(cap) || cap <= 0 || !Number.isInteger(cap)) {
          errors.maxAttendees = 'Maximum attendee capacity must be a positive whole number.';
        }
      }

      if (data.registrationDeadline) {
        if (isNaN(Date.parse(data.registrationDeadline))) {
          errors.registrationDeadline = 'Registration deadline must be a valid date.';
        } else if (data.startDate && !errors.startDate) {
          const deadline = new Date(data.registrationDeadline).getTime();
          const start = new Date(data.startDate).getTime();
          if (deadline > start) {
            errors.registrationDeadline = 'Registration deadline must be before or at event start date.';
          }
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    const cleanData: CreateEventDTO = {
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      location: data.location.trim(),
      isVirtual: Boolean(data.isVirtual),
      meetingUrl: data.meetingUrl ? data.meetingUrl.trim() : undefined,
      targetAudience: data.targetAudience || 'all',
      targetGrades: Array.isArray(data.targetGrades) ? data.targetGrades : undefined,
      registrationRequired,
      registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline).toISOString() : undefined,
      maxAttendees: data.maxAttendees ? Number(data.maxAttendees) : undefined,
      attachments: Array.isArray(data.attachments) ? data.attachments : [],
      tags: Array.isArray(data.tags) ? data.tags.map((t: string) => t.trim()).filter(Boolean) : [data.category],
      coverImageUrl: data.coverImageUrl ? data.coverImageUrl.trim() : undefined,
      status: data.status || 'published',
    };

    return { isValid: true, errors: {}, data: cleanData };
  }

  static validateUpdate(data: any, existingEvent: any): { isValid: boolean; errors: Record<string, string>; data?: UpdateEventDTO } {
    const errors: Record<string, string> = {};

    if (data.title !== undefined) {
      if (typeof data.title !== 'string' || data.title.trim().length < 3) {
        errors.title = 'Title must be at least 3 characters.';
      } else if (data.title.trim().length > 150) {
        errors.title = 'Title cannot exceed 150 characters.';
      }
    }

    if (data.description !== undefined) {
      if (typeof data.description !== 'string' || data.description.trim().length < 10) {
        errors.description = 'Description must be at least 10 characters.';
      }
    }

    if (data.category !== undefined && !ALLOWED_CATEGORIES.includes(data.category)) {
      errors.category = `Invalid category. Must be one of: ${ALLOWED_CATEGORIES.join(', ')}`;
    }

    const startDate = data.startDate || existingEvent.startDate;
    const endDate = data.endDate || existingEvent.endDate;

    if (data.startDate && isNaN(Date.parse(data.startDate))) {
      errors.startDate = 'Invalid start date format.';
    }
    if (data.endDate && isNaN(Date.parse(data.endDate))) {
      errors.endDate = 'Invalid end date format.';
    }

    if (!errors.startDate && !errors.endDate && startDate && endDate) {
      if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
        errors.endDate = 'End date must be after or equal to start date.';
      }
    }

    if (data.maxAttendees !== undefined && data.maxAttendees !== null && data.maxAttendees !== '') {
      const cap = Number(data.maxAttendees);
      if (isNaN(cap) || cap <= 0 || !Number.isInteger(cap)) {
        errors.maxAttendees = 'Maximum attendee capacity must be a positive whole number.';
      } else if (cap < existingEvent.currentAttendeesCount) {
        errors.maxAttendees = `Capacity cannot be reduced below current attendee count (${existingEvent.currentAttendeesCount}).`;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return { isValid: true, errors: {}, data: { ...data } };
  }

  static validateRegister(data: any): { isValid: boolean; errors: Record<string, string>; data?: RegisterEventDTO } {
    const errors: Record<string, string> = {};

    if (data.guestsCount !== undefined) {
      const g = Number(data.guestsCount);
      if (isNaN(g) || g < 0 || g > 5 || !Number.isInteger(g)) {
        errors.guestsCount = 'Guest count must be between 0 and 5.';
      }
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: {},
      data: {
        notes: data.notes ? data.notes.trim() : undefined,
        emergencyContact: data.emergencyContact ? data.emergencyContact.trim() : undefined,
        dietaryRequirements: data.dietaryRequirements ? data.dietaryRequirements.trim() : undefined,
        guestsCount: data.guestsCount ? Number(data.guestsCount) : 0,
        studentGrade: data.studentGrade ? data.studentGrade.trim() : undefined,
      },
    };
  }

  static validateCancel(data: any): { isValid: boolean; errors: Record<string, string>; data?: CancelEventDTO } {
    const errors: Record<string, string> = {};

    if (!data.cancellationReason || typeof data.cancellationReason !== 'string' || data.cancellationReason.trim().length < 5) {
      errors.cancellationReason = 'A cancellation reason of at least 5 characters is required.';
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return { isValid: true, errors: {}, data: { cancellationReason: data.cancellationReason.trim() } };
  }
}
