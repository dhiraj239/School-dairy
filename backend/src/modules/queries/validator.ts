/**
 * @file General Queries Validator
 * @module @school-diary/backend/modules/queries/validator
 * @description Input validation rules for Query management endpoints (PRD Section 37, 41, 48, 52).
 */

import { CreateQueryDTO, AssignQueryDTO, RespondQueryDTO, UpdateQueryStatusDTO, QueryCategory, QueryPriority, QueryStatus } from './types.js';

const ALLOWED_CATEGORIES: QueryCategory[] = ['academic', 'administrative', 'technical', 'financial', 'other'];
const ALLOWED_PRIORITIES: QueryPriority[] = ['low', 'medium', 'high'];
const ALLOWED_STATUSES: QueryStatus[] = ['submitted', 'assigned', 'in_progress', 'responded', 'resolved', 'closed'];

export class QueryValidator {
  public static validateCreate(body: any): { isValid: boolean; errors: Record<string, string>; data?: CreateQueryDTO } {
    const errors: Record<string, string> = {};

    if (!body || typeof body !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const category = body.category;
    const priority = body.priority || 'medium';

    if (!title) {
      errors.title = 'Title is required';
    } else if (title.length < 3) {
      errors.title = 'Title must be at least 3 characters long';
    } else if (title.length > 150) {
      errors.title = 'Title cannot exceed 150 characters';
    }

    if (!description) {
      errors.description = 'Description is required';
    } else if (description.length < 5) {
      errors.description = 'Description must be at least 5 characters long';
    } else if (description.length > 5000) {
      errors.description = 'Description cannot exceed 5000 characters';
    }

    if (!category) {
      errors.category = 'Category is required';
    } else if (!ALLOWED_CATEGORIES.includes(category)) {
      errors.category = `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`;
    }

    if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
      errors.priority = `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`;
    }

    // Validate attachments if provided
    let validatedAttachments: any[] = [];
    if (body.attachments) {
      if (!Array.isArray(body.attachments)) {
        errors.attachments = 'Attachments must be an array';
      } else {
        if (body.attachments.length > 5) {
          errors.attachments = 'Maximum 5 attachments allowed per query';
        }
        for (let i = 0; i < body.attachments.length; i++) {
          const att = body.attachments[i];
          if (!att.name || !att.url) {
            errors[`attachments[${i}]`] = 'Attachment must contain a valid name and url';
          }
          if (att.size && att.size > 10 * 1024 * 1024) {
            errors[`attachments[${i}]`] = 'Attachment file size exceeds maximum limit of 10MB (PRD Section 41)';
          }
        }
        validatedAttachments = body.attachments;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: {},
      data: {
        title,
        description,
        category,
        priority,
        department: body.department ? String(body.department).trim() : undefined,
        tags: Array.isArray(body.tags) ? body.tags.map((t: any) => String(t).trim()).filter(Boolean) : undefined,
        attachments: validatedAttachments,
      },
    };
  }

  public static validateAssign(body: any): { isValid: boolean; errors: Record<string, string>; data?: AssignQueryDTO } {
    const errors: Record<string, string> = {};

    if (!body || typeof body !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    const assigneeId = typeof body.assigneeId === 'string' ? body.assigneeId.trim() : '';

    if (!assigneeId) {
      errors.assigneeId = 'Assignee ID is required';
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: {},
      data: {
        assigneeId,
        department: body.department ? String(body.department).trim() : undefined,
      },
    };
  }

  public static validateRespond(body: any): { isValid: boolean; errors: Record<string, string>; data?: RespondQueryDTO } {
    const errors: Record<string, string> = {};

    if (!body || typeof body !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      errors.message = 'Response message is required';
    } else if (message.length < 1) {
      errors.message = 'Response message cannot be empty';
    } else if (message.length > 5000) {
      errors.message = 'Response message cannot exceed 5000 characters';
    }

    let validatedAttachments: any[] = [];
    if (body.attachments) {
      if (!Array.isArray(body.attachments)) {
        errors.attachments = 'Attachments must be an array';
      } else {
        if (body.attachments.length > 5) {
          errors.attachments = 'Maximum 5 attachments allowed per response';
        }
        for (let i = 0; i < body.attachments.length; i++) {
          const att = body.attachments[i];
          if (!att.name || !att.url) {
            errors[`attachments[${i}]`] = 'Attachment must contain a valid name and url';
          }
          if (att.size && att.size > 10 * 1024 * 1024) {
            errors[`attachments[${i}]`] = 'Attachment file size exceeds maximum limit of 10MB';
          }
        }
        validatedAttachments = body.attachments;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: {},
      data: {
        message,
        attachments: validatedAttachments,
      },
    };
  }

  public static validateUpdateStatus(
    body: any,
    currentStatus: QueryStatus,
    userRole: string
  ): { isValid: boolean; errors: Record<string, string>; data?: UpdateQueryStatusDTO } {
    const errors: Record<string, string> = {};

    if (!body || typeof body !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    const status = body.status;

    if (!status) {
      errors.status = 'Status is required';
    } else if (!ALLOWED_STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`;
    }

    // Role-specific workflow checks
    const isStudentOrParent = userRole === 'STUDENT' || userRole === 'PARENT';
    if (isStudentOrParent) {
      if (status !== 'closed' && status !== 'in_progress') {
        errors.status = 'Students and parents can only update query status to "closed" or reopen with response';
      }
    }

    // Transition validation
    if (currentStatus === 'closed' && status !== 'in_progress' && status !== 'submitted') {
      errors.status = 'Cannot change status of an already closed query unless reopening';
    }

    if (Object.keys(errors).length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: {},
      data: {
        status,
        resolutionNotes: body.resolutionNotes ? String(body.resolutionNotes).trim() : undefined,
      },
    };
  }
}
