/**
 * @file User Management Validator
 * @module @school-diary/backend/modules/users/validator
 * @description Input validation and sanitize logic for User CRUD and Admin actions (PRD Section 74).
 */

import { CreateUserDTO, UpdateUserDTO, UserStatusUpdateDTO, AdminResetPasswordDTO, ChangeUserRoleDTO, UserListFilterQuery } from './types.js';
import { UserRoleCode } from '../auth/types.js';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

const VALID_ROLES: UserRoleCode[] = [
  'SUPER_ADMIN',
  'SCHOOL_ADMIN',
  'CLASS_TEACHER',
  'SUBJECT_TEACHER',
  'STUDENT',
  'PARENT',
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export class UserValidator {
  /**
   * Validate User Creation payload (PRD Section 15 & Section 74)
   */
  public static validateCreateUser(data: any): ValidationResult {
    const errors: Record<string, string> = {};

    if (!data || typeof data !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    // First Name
    if (!data.firstName || typeof data.firstName !== 'string' || data.firstName.trim().length < 2) {
      errors.firstName = 'First name is required and must be at least 2 characters long';
    } else if (data.firstName.trim().length > 50) {
      errors.firstName = 'First name must not exceed 50 characters';
    }

    // Last Name
    if (!data.lastName || typeof data.lastName !== 'string' || data.lastName.trim().length < 2) {
      errors.lastName = 'Last name is required and must be at least 2 characters long';
    } else if (data.lastName.trim().length > 50) {
      errors.lastName = 'Last name must not exceed 50 characters';
    }

    // Email
    if (!data.email || typeof data.email !== 'string' || !EMAIL_REGEX.test(data.email.trim())) {
      errors.email = 'A valid email address is required (e.g., user@example.edu)';
    }

    // School ID
    if (!data.schoolId || typeof data.schoolId !== 'string' || data.schoolId.trim().length === 0) {
      errors.schoolId = 'School ID is required for multi-tenant institutional scoping';
    }

    // Role Code
    if (!data.roleCode || !VALID_ROLES.includes(data.roleCode as UserRoleCode)) {
      errors.roleCode = `Invalid role code. Allowed roles: ${VALID_ROLES.join(', ')}`;
    }

    // Phone Number (optional)
    if (data.phoneNumber && typeof data.phoneNumber === 'string' && data.phoneNumber.trim().length > 0) {
      if (!PHONE_REGEX.test(data.phoneNumber.trim())) {
        errors.phoneNumber = 'Phone number format is invalid (must be 7-20 digits/symbols)';
      }
    }

    // Password (if not auto-generated)
    if (!data.autoGeneratePassword) {
      if (!data.password || typeof data.password !== 'string' || data.password.length < 8) {
        errors.password = 'Password must be at least 8 characters long or enable autoGeneratePassword';
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate User Update payload (PRD Section 15)
   */
  public static validateUpdateUser(data: any): ValidationResult {
    const errors: Record<string, string> = {};

    if (!data || typeof data !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    if (data.firstName !== undefined) {
      if (typeof data.firstName !== 'string' || data.firstName.trim().length < 2) {
        errors.firstName = 'First name must be at least 2 characters long';
      } else if (data.firstName.trim().length > 50) {
        errors.firstName = 'First name must not exceed 50 characters';
      }
    }

    if (data.lastName !== undefined) {
      if (typeof data.lastName !== 'string' || data.lastName.trim().length < 2) {
        errors.lastName = 'Last name must be at least 2 characters long';
      } else if (data.lastName.trim().length > 50) {
        errors.lastName = 'Last name must not exceed 50 characters';
      }
    }

    if (data.phoneNumber !== undefined && data.phoneNumber !== null && data.phoneNumber.trim().length > 0) {
      if (!PHONE_REGEX.test(data.phoneNumber.trim())) {
        errors.phoneNumber = 'Phone number format is invalid';
      }
    }

    if (data.roleCode !== undefined) {
      if (!VALID_ROLES.includes(data.roleCode as UserRoleCode)) {
        errors.roleCode = `Invalid role code. Allowed roles: ${VALID_ROLES.join(', ')}`;
      }
    }

    if (data.isActive !== undefined && typeof data.isActive !== 'boolean') {
      errors.isActive = 'isActive must be a boolean value';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate Status Update payload (PRD Section 72 - Soft Delete / Activation)
   */
  public static validateStatusUpdate(data: any): ValidationResult {
    const errors: Record<string, string> = {};

    if (!data || typeof data !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    if (typeof data.isActive !== 'boolean') {
      errors.isActive = 'Field "isActive" is required and must be a boolean (true to activate, false to deactivate)';
    }

    if (data.isActive === false && data.reason && typeof data.reason !== 'string') {
      errors.reason = 'Deactivation reason must be a string';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate Admin Password Reset
   */
  public static validatePasswordReset(data: any): ValidationResult {
    const errors: Record<string, string> = {};

    if (data && !data.autoGenerate && data.newPassword) {
      if (typeof data.newPassword !== 'string' || data.newPassword.length < 8) {
        errors.newPassword = 'Password must be at least 8 characters long';
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate Role Assignment
   */
  public static validateRoleAssignment(data: any): ValidationResult {
    const errors: Record<string, string> = {};

    if (!data || typeof data !== 'object') {
      return { isValid: false, errors: { body: 'Request body must be a valid JSON object' } };
    }

    if (!data.newRoleCode || !VALID_ROLES.includes(data.newRoleCode as UserRoleCode)) {
      errors.newRoleCode = `Valid newRoleCode is required. Allowed: ${VALID_ROLES.join(', ')}`;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Validate Filter & Pagination Query
   */
  public static validateFilterQuery(query: any): UserListFilterQuery {
    const page = Math.max(1, parseInt(query.page as string, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit as string, 10) || 20));
    const search = typeof query.search === 'string' ? query.search.trim() : undefined;
    const role = typeof query.role === 'string' && query.role !== 'ALL' ? query.role.toUpperCase() : undefined;
    
    let status: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';
    if (query.status === 'ACTIVE' || query.status === 'INACTIVE') {
      status = query.status;
    }

    const schoolId = typeof query.schoolId === 'string' && query.schoolId !== 'ALL' ? query.schoolId : undefined;
    const sortBy = ['name', 'email', 'role', 'createdAt', 'lastLoginAt', 'status'].includes(query.sortBy)
      ? query.sortBy
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    return {
      page,
      limit,
      search,
      role,
      status,
      schoolId,
      sortBy,
      sortOrder,
    };
  }
}
