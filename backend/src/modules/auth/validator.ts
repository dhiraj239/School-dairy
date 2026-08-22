/**
 * @file Authentication Input Validation Rules & Sanitizers
 * @module @school-diary/backend/modules/auth/validator
 * @description Input validation matching PRD Section 74 (Validation Standards) and Section 14 (Authentication).
 */

export interface ValidationErrorDetail {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult<T> {
  isValid: boolean;
  errors: ValidationErrorDetail[];
  data?: T;
}

// RFC 5322 standard compliant email regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export class AuthValidator {
  /**
   * Validate password complexity:
   * Minimum 8 characters, at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character
   */
  public static validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!password || typeof password !== 'string') {
      errors.push('Password is required');
      return { isValid: false, errors };
    }

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (password.length > 128) {
      errors.push('Password cannot exceed 128 characters');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter (A-Z)');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter (a-z)');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number (0-9)');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) {
      errors.push('Password must contain at least one special character (!@#$%^&*...)');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Calculate password strength score (0-100)
   */
  public static calculatePasswordStrength(password: string): { score: number; level: 'weak' | 'fair' | 'good' | 'strong'; feedback: string[] } {
    if (!password) return { score: 0, level: 'weak', feedback: ['Enter a password'] };

    let score = 0;
    const feedback: string[] = [];

    if (password.length >= 8) score += 25;
    else feedback.push('Make it at least 8 characters');

    if (password.length >= 12) score += 15;
    if (/[A-Z]/.test(password)) score += 15;
    else feedback.push('Add uppercase letters');

    if (/[a-z]/.test(password)) score += 15;
    else feedback.push('Add lowercase letters');

    if (/[0-9]/.test(password)) score += 15;
    else feedback.push('Add numbers');

    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) score += 15;
    else feedback.push('Add symbols');

    let level: 'weak' | 'fair' | 'good' | 'strong' = 'weak';
    if (score >= 80) level = 'strong';
    else if (score >= 60) level = 'good';
    else if (score >= 40) level = 'fair';

    return { score: Math.min(100, score), level, feedback };
  }

  /**
   * Validate user login credentials payload
   */
  public static validateLogin(payload: any): ValidationResult<{ email: string; password: string; rememberMe?: boolean }> {
    const errors: ValidationErrorDetail[] = [];

    if (!payload || typeof payload !== 'object') {
      return {
        isValid: false,
        errors: [{ field: 'body', message: 'Request body must be a valid JSON object', code: 'INVALID_BODY' }],
      };
    }

    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const password = typeof payload.password === 'string' ? payload.password : '';

    if (!email) {
      errors.push({ field: 'email', message: 'Email address is required', code: 'REQUIRED_FIELD' });
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Please provide a valid email address', code: 'INVALID_EMAIL_FORMAT' });
    }

    if (!password) {
      errors.push({ field: 'password', message: 'Password is required', code: 'REQUIRED_FIELD' });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? { email, password, rememberMe: Boolean(payload.rememberMe) } : undefined,
    };
  }

  /**
   * Validate user registration payload
   */
  public static validateRegistration(payload: any): ValidationResult<{
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    schoolId: string;
    roleCode: string;
    phoneNumber?: string;
  }> {
    const errors: ValidationErrorDetail[] = [];

    if (!payload || typeof payload !== 'object') {
      return {
        isValid: false,
        errors: [{ field: 'body', message: 'Request body must be a valid JSON object', code: 'INVALID_BODY' }],
      };
    }

    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const password = typeof payload.password === 'string' ? payload.password : '';
    const firstName = typeof payload.firstName === 'string' ? payload.firstName.trim() : '';
    const lastName = typeof payload.lastName === 'string' ? payload.lastName.trim() : '';
    const schoolId = typeof payload.schoolId === 'string' ? payload.schoolId.trim() : '';
    const roleCode = typeof payload.roleCode === 'string' ? payload.roleCode.trim().toUpperCase() : '';
    const phoneNumber = typeof payload.phoneNumber === 'string' ? payload.phoneNumber.trim() : undefined;

    if (!firstName) {
      errors.push({ field: 'firstName', message: 'First name is required', code: 'REQUIRED_FIELD' });
    } else if (firstName.length < 2 || firstName.length > 50) {
      errors.push({ field: 'firstName', message: 'First name must be between 2 and 50 characters', code: 'INVALID_LENGTH' });
    }

    if (!lastName) {
      errors.push({ field: 'lastName', message: 'Last name is required', code: 'REQUIRED_FIELD' });
    } else if (lastName.length < 1 || lastName.length > 50) {
      errors.push({ field: 'lastName', message: 'Last name must be between 1 and 50 characters', code: 'INVALID_LENGTH' });
    }

    if (!email) {
      errors.push({ field: 'email', message: 'Email address is required', code: 'REQUIRED_FIELD' });
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email format', code: 'INVALID_EMAIL_FORMAT' });
    }

    const passwordValidation = this.validatePassword(password);
    if (!passwordValidation.isValid) {
      passwordValidation.errors.forEach((msg) => {
        errors.push({ field: 'password', message: msg, code: 'PASSWORD_COMPLEXITY_FAILED' });
      });
    }

    if (!schoolId) {
      errors.push({ field: 'schoolId', message: 'Institutional School selection is required', code: 'REQUIRED_FIELD' });
    }

    const validRoles = ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'CLASS_TEACHER', 'SUBJECT_TEACHER', 'STUDENT', 'PARENT'];
    if (!roleCode) {
      errors.push({ field: 'roleCode', message: 'User role selection is required', code: 'REQUIRED_FIELD' });
    } else if (!validRoles.includes(roleCode)) {
      errors.push({ field: 'roleCode', message: `Invalid role. Allowed values: ${validRoles.join(', ')}`, code: 'INVALID_ROLE' });
    }

    if (phoneNumber && !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(phoneNumber)) {
      errors.push({ field: 'phoneNumber', message: 'Invalid phone number format', code: 'INVALID_PHONE' });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? { email, password, firstName, lastName, schoolId, roleCode, phoneNumber } : undefined,
    };
  }

  /**
   * Validate forgot password request
   */
  public static validateForgotPassword(payload: any): ValidationResult<{ email: string }> {
    const errors: ValidationErrorDetail[] = [];
    const email = typeof payload?.email === 'string' ? payload.email.trim().toLowerCase() : '';

    if (!email) {
      errors.push({ field: 'email', message: 'Registered email address is required', code: 'REQUIRED_FIELD' });
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email format', code: 'INVALID_EMAIL_FORMAT' });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? { email } : undefined,
    };
  }

  /**
   * Validate password reset confirmation
   */
  public static validateResetPassword(payload: any): ValidationResult<{ token: string; newPassword: string }> {
    const errors: ValidationErrorDetail[] = [];
    const token = typeof payload?.token === 'string' ? payload.token.trim() : '';
    const newPassword = typeof payload?.newPassword === 'string' ? payload.newPassword : '';
    const confirmPassword = typeof payload?.confirmPassword === 'string' ? payload.confirmPassword : '';

    if (!token) {
      errors.push({ field: 'token', message: 'Reset security token is required', code: 'REQUIRED_FIELD' });
    }

    const passwordValidation = this.validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      passwordValidation.errors.forEach((msg) => {
        errors.push({ field: 'newPassword', message: msg, code: 'PASSWORD_COMPLEXITY_FAILED' });
      });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      errors.push({ field: 'confirmPassword', message: 'Passwords do not match', code: 'PASSWORD_MISMATCH' });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? { token, newPassword } : undefined,
    };
  }

  /**
   * Validate change password payload for authenticated user
   */
  public static validateChangePassword(payload: any): ValidationResult<{ currentPassword: string; newPassword: string }> {
    const errors: ValidationErrorDetail[] = [];
    const currentPassword = typeof payload?.currentPassword === 'string' ? payload.currentPassword : '';
    const newPassword = typeof payload?.newPassword === 'string' ? payload.newPassword : '';

    if (!currentPassword) {
      errors.push({ field: 'currentPassword', message: 'Current password is required', code: 'REQUIRED_FIELD' });
    }

    const passwordValidation = this.validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      passwordValidation.errors.forEach((msg) => {
        errors.push({ field: 'newPassword', message: msg, code: 'PASSWORD_COMPLEXITY_FAILED' });
      });
    }

    if (currentPassword && newPassword && currentPassword === newPassword) {
      errors.push({ field: 'newPassword', message: 'New password cannot be identical to current password', code: 'PASSWORD_REUSE' });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? { currentPassword, newPassword } : undefined,
    };
  }
}
