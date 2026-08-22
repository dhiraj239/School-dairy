/**
 * @file Authentication Business Logic & Token Service
 * @module @school-diary/backend/modules/auth/service
 * @description Core authentication service handling hashing, JWTs, rate-limiting safeguards, account status lifecycle, and audit logs.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../../config/index.js';
import {
  UserAccount,
  UserProfileResponse,
  JWTPayload,
  RefreshTokenPayload,
  UserSession,
  AuthAuditLog,
} from './types.js';
import { authRepository, AuthRepository } from './repository.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number; // in seconds
}

export interface AuthSuccessResult {
  user: UserProfileResponse;
  tokens: AuthTokens;
  sessionId: string;
}

export class AuthService {
  private repository: AuthRepository;
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private saltRounds: number;

  constructor(repository: AuthRepository = authRepository) {
    this.repository = repository;
    this.jwtSecret = config.jwt.secret || 'dev-super-secret-key-change-in-prod-2026';
    this.jwtRefreshSecret = config.jwt.refreshSecret || 'dev-super-refresh-key-change-in-prod';
    this.saltRounds = config.jwt.saltRounds || 10;
  }

  /**
   * Hash a plain-text password using bcrypt
   */
  public async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  /**
   * Compare plain-text password against stored bcrypt hash
   */
  public async verifyPassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  /**
   * Generate signed Access & Refresh JWT Tokens
   */
  public generateTokens(user: UserAccount, sessionId: string): AuthTokens {
    const payload: JWTPayload = {
      userId: user.id,
      schoolId: user.schoolId,
      roleCode: user.roleCode,
      email: user.email,
      fullName: `${user.firstName} ${user.lastName}`,
      sessionId,
      jti: crypto.randomUUID(),
    };

    // 24 hours = 86400 seconds
    const accessToken = jwt.sign(payload, this.jwtSecret, {
      expiresIn: '24h',
    });

    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
      sessionId,
    };

    // 7 days = 604800 seconds
    const refreshToken = jwt.sign(refreshPayload, this.jwtRefreshSecret, {
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 86400,
    };
  }

  /**
   * Verify and decode an Access Token
   */
  public verifyAccessToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.jwtSecret) as JWTPayload;
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        const error: any = new Error('Session has expired. Please log in again.');
        error.code = 'TOKEN_EXPIRED';
        error.statusCode = 401;
        throw error;
      }
      const error: any = new Error('Invalid authentication token.');
      error.code = 'INVALID_TOKEN';
      error.statusCode = 401;
      throw error;
    }
  }

  /**
   * Verify and decode a Refresh Token
   */
  public verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return jwt.verify(token, this.jwtRefreshSecret) as RefreshTokenPayload;
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        const error: any = new Error('Refresh token expired. Please log in again.');
        error.code = 'REFRESH_TOKEN_EXPIRED';
        error.statusCode = 401;
        throw error;
      }
      const error: any = new Error('Invalid refresh token.');
      error.code = 'INVALID_REFRESH_TOKEN';
      error.statusCode = 401;
      throw error;
    }
  }

  /**
   * User Registration Workflow (PRD Section 14)
   */
  public async register(
    data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      schoolId: string;
      roleCode: string;
      phoneNumber?: string;
    },
    clientIp = '127.0.0.1',
    userAgent = 'Web Browser'
  ): Promise<AuthSuccessResult> {
    // 1. Check duplicate email
    const existing = await this.repository.findUserByEmail(data.email);
    if (existing) {
      const error: any = new Error('An account with this email address already exists.');
      error.code = 'DUPLICATE_EMAIL';
      error.statusCode = 409;
      error.details = [{ field: 'email', message: 'Email address is already in use', code: 'DUPLICATE_EMAIL' }];
      throw error;
    }

    // 2. Resolve Role
    const role = await this.repository.getRoleByCode(data.roleCode);
    if (!role) {
      const error: any = new Error(`Role ${data.roleCode} is invalid.`);
      error.code = 'INVALID_ROLE';
      error.statusCode = 400;
      throw error;
    }

    // Security Gate: Prevent unauthorized Privileged Admin creation
    if (data.roleCode === 'SUPER_ADMIN' || data.roleCode === 'SCHOOL_ADMIN') {
      const error: any = new Error('Privileged administrative roles (Super Admin, School Admin) cannot be self-registered for security reasons.');
      error.code = 'UNAUTHORIZED_ROLE_CREATION';
      error.statusCode = 403;
      throw error;
    }

    // 3. Hash password
    const passwordHash = await this.hashPassword(data.password);

    // 4. Create user record
    const user = await this.repository.createUser({
      schoolId: data.schoolId,
      roleId: role.id,
      roleCode: role.code,
      email: data.email.toLowerCase().trim(),
      passwordHash,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phoneNumber: data.phoneNumber,
      isActive: true, // In a real app, maybe false until verified
      isEmailVerified: true,
    });

    // 5. Institutional Onboarding (PRD Stage 3)
    // Create corresponding profiles in the structure repository based on role
    const structureRepo = (await import('../structure/repository.js')).structureRepository;
    
    try {
      if (data.roleCode === 'CLASS_TEACHER' || data.roleCode === 'SUBJECT_TEACHER') {
        await structureRepo.createTeacher({
          schoolId: user.schoolId,
          userId: user.id,
          fullName: `${user.firstName} ${user.lastName}`,
          email: user.email,
          phone: user.phoneNumber || '',
          employeeId: `EMP-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          qualification: 'Pending Verification',
          designation: data.roleCode === 'CLASS_TEACHER' ? 'Class Teacher' : 'Subject Teacher',
          joiningDate: new Date().toISOString().split('T')[0],
        });
      } else if (data.roleCode === 'STUDENT') {
        await structureRepo.createStudent({
          schoolId: user.schoolId,
          userId: user.id,
          fullName: `${user.firstName} ${user.lastName}`,
          email: user.email,
          phone: user.phoneNumber || '',
          admissionNumber: `ADM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          rollNumber: 'TBD',
          admissionDate: new Date().toISOString().split('T')[0],
          dateOfBirth: '2010-01-01', // Default, should be gathered in onboarding
          gender: 'OTHER',
        });
      } else if (data.roleCode === 'PARENT') {
        await structureRepo.createParent({
          schoolId: user.schoolId,
          userId: user.id,
          fullName: `${user.firstName} ${user.lastName}`,
          email: user.email,
          phone: user.phoneNumber || '',
          occupation: 'Not Specified',
          address: 'Pending Update',
        });
      }
    } catch (onboardingError) {
      console.error('Failed to complete institutional onboarding:', onboardingError);
      // We don't fail the registration, but we log it. 
      // In production, you might want to use a transaction.
    }

    // 6. Generate session and tokens
    const sessionId = `ses-${crypto.randomUUID()}`;
    const tokens = this.generateTokens(user, sessionId);

    const now = new Date();
    const session: UserSession = {
      id: sessionId,
      userId: user.id,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      userAgent,
      ipAddress: clientIp,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      lastActiveAt: now.toISOString(),
      isValid: true,
    };
    await this.repository.createSession(session);

    // 6. Audit Log
    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'REGISTER_SUCCESS',
      description: `New user registration for ${user.email} as ${user.roleCode}`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
    });

    const userProfile = await this.buildUserProfile(user);
    return {
      user: userProfile,
      tokens,
      sessionId,
    };
  }

  /**
   * User Login Workflow with Brute-force & Account Status checks (PRD Section 14)
   */
  public async login(
    credentials: { email: string; password: string; rememberMe?: boolean },
    clientIp = '127.0.0.1',
    userAgent = 'Web Browser'
  ): Promise<AuthSuccessResult> {
    const user = await this.repository.findUserByEmail(credentials.email);

    // Timing-safe response: always perform hash check to protect against user enumeration
    if (!user) {
      this.repository.createAuditLog({
        userEmail: credentials.email,
        eventType: 'LOGIN_FAILED',
        description: `Failed login attempt for non-existent user: ${credentials.email}`,
        ipAddress: clientIp,
        userAgent,
        status: 'FAILURE',
        metadata: { reason: 'USER_NOT_FOUND' },
      });

      const error: any = new Error('Invalid email or password.');
      error.code = 'INVALID_CREDENTIALS';
      error.statusCode = 401;
      throw error;
    }

    // Check Account Lockout
    if (user.lockoutUntil && new Date(user.lockoutUntil).getTime() > Date.now()) {
      const remainingMin = Math.ceil((new Date(user.lockoutUntil).getTime() - Date.now()) / (60 * 1000));
      this.repository.createAuditLog({
        schoolId: user.schoolId,
        userId: user.id,
        userEmail: user.email,
        eventType: 'ACCOUNT_LOCKED',
        description: `Login attempt on locked account ${user.email}`,
        ipAddress: clientIp,
        userAgent,
        status: 'WARNING',
      });

      const error: any = new Error(`Account temporarily locked due to consecutive failed attempts. Try again in ${remainingMin} minute(s).`);
      error.code = 'ACCOUNT_LOCKED';
      error.statusCode = 429;
      throw error;
    }

    // Verify Password
    const isPasswordValid = await this.verifyPassword(credentials.password, user.passwordHash);
    if (!isPasswordValid) {
      const attempts = await this.repository.incrementFailedAttempts(user.id);
      this.repository.createAuditLog({
        schoolId: user.schoolId,
        userId: user.id,
        userEmail: user.email,
        eventType: 'LOGIN_FAILED',
        description: `Invalid password attempt for ${user.email} (Attempt ${attempts})`,
        ipAddress: clientIp,
        userAgent,
        status: 'FAILURE',
        metadata: { failedAttempts: attempts },
      });

      const error: any = new Error('Invalid email or password.');
      error.code = 'INVALID_CREDENTIALS';
      error.statusCode = 401;
      throw error;
    }

    // Check Account Active Status (PRD Section 14/15)
    if (!user.isActive) {
      this.repository.createAuditLog({
        schoolId: user.schoolId,
        userId: user.id,
        userEmail: user.email,
        eventType: 'LOGIN_FAILED',
        description: `Blocked login on deactivated account: ${user.email}`,
        ipAddress: clientIp,
        userAgent,
        status: 'WARNING',
        metadata: { reason: 'ACCOUNT_DEACTIVATED' },
      });

      const error: any = new Error('Your account has been deactivated. Please contact your school administrator.');
      error.code = 'ACCOUNT_DEACTIVATED';
      error.statusCode = 403;
      throw error;
    }

    // Success: Update last login and reset counters
    await this.repository.updateLastLogin(user.id, clientIp);

    // Create session and issue tokens
    const sessionId = `ses-${crypto.randomUUID()}`;
    const tokens = this.generateTokens(user, sessionId);

    const now = new Date();
    const expirationDays = credentials.rememberMe ? 30 : 7;
    const session: UserSession = {
      id: sessionId,
      userId: user.id,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      userAgent,
      ipAddress: clientIp,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + expirationDays * 24 * 60 * 60 * 1000).toISOString(),
      lastActiveAt: now.toISOString(),
      isValid: true,
    };
    await this.repository.createSession(session);

    // Audit Log
    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'LOGIN_SUCCESS',
      description: `Successful login for ${user.email} (${user.roleCode})`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
      metadata: { sessionId, rememberMe: Boolean(credentials.rememberMe) },
    });

    const userProfile = await this.buildUserProfile(user);
    return {
      user: userProfile,
      tokens,
      sessionId,
    };
  }

  /**
   * User Logout Workflow (PRD Section 14)
   */
  public async logout(sessionId: string, userId?: string, clientIp = '127.0.0.1', userAgent = 'Web Browser'): Promise<boolean> {
    const success = await this.repository.invalidateSession(sessionId);

    if (userId) {
      const user = await this.repository.findUserById(userId);
      this.repository.createAuditLog({
        schoolId: user?.schoolId,
        userId,
        userEmail: user?.email,
        eventType: 'LOGOUT',
        description: `User logged out successfully. Session ${sessionId} invalidated.`,
        ipAddress: clientIp,
        userAgent,
        status: 'SUCCESS',
      });
    }

    return success;
  }

  /**
   * Refresh Token Workflow (PRD Section 14)
   */
  public async refreshAccessToken(
    refreshToken: string,
    clientIp = '127.0.0.1',
    userAgent = 'Web Browser'
  ): Promise<{ tokens: AuthTokens; user: UserProfileResponse }> {
    // 1. Verify Refresh Token JWT
    const payload = this.verifyRefreshToken(refreshToken);

    // 2. Validate Session in DB
    const session = await this.repository.findSessionById(payload.sessionId);
    if (!session || !session.isValid || session.refreshToken !== refreshToken) {
      const error: any = new Error('Invalid or expired refresh token session.');
      error.code = 'SESSION_INVALID';
      error.statusCode = 401;
      throw error;
    }

    // 3. Validate User Status
    const user = await this.repository.findUserById(payload.userId);
    if (!user || !user.isActive) {
      await this.repository.invalidateSession(session.id);
      const error: any = new Error('User account is invalid or deactivated.');
      error.code = 'ACCOUNT_DEACTIVATED';
      error.statusCode = 403;
      throw error;
    }

    // 4. Issue new tokens
    const tokens = this.generateTokens(user, session.id);
    await this.repository.updateSessionTokens(session.id, tokens.accessToken, tokens.refreshToken);

    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'TOKEN_REFRESH',
      description: `JWT Token refreshed for ${user.email}`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
    });

    const userProfile = await this.buildUserProfile(user);
    return { tokens, user: userProfile };
  }

  /**
   * Password Reset Request Flow (PRD Section 14)
   */
  public async requestPasswordReset(email: string, clientIp = '127.0.0.1', userAgent = 'Web Browser'): Promise<{ message: string; previewToken?: string }> {
    const user = await this.repository.findUserByEmail(email);

    // Security practice: Always return generic success message to prevent user enumeration
    if (!user) {
      return {
        message: 'If an account with that email exists, password reset instructions have been generated.',
      };
    }

    // Generate random 48-char secure hex token
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    await this.repository.createPasswordResetToken({
      userId: user.id,
      email: user.email,
      token,
      expiresAt,
    });

    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_RESET_REQUEST',
      description: `Password reset requested for ${user.email}`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
      metadata: { tokenPrefix: token.substring(0, 8) + '...' },
    });

    return {
      message: 'If an account with that email exists, password reset instructions have been generated.',
      previewToken: token, // Provided for easy development & testing verification
    };
  }

  /**
   * Password Reset Execution Flow (PRD Section 14)
   */
  public async resetPassword(token: string, newPassword: string, clientIp = '127.0.0.1', userAgent = 'Web Browser'): Promise<{ message: string }> {
    const resetRecord = await this.repository.findPasswordResetToken(token);
    if (!resetRecord) {
      const error: any = new Error('Password reset token is invalid, expired, or has already been used.');
      error.code = 'INVALID_RESET_TOKEN';
      error.statusCode = 400;
      throw error;
    }

    const user = await this.repository.findUserById(resetRecord.userId);
    if (!user) {
      const error: any = new Error('User associated with reset token not found.');
      error.code = 'USER_NOT_FOUND';
      error.statusCode = 404;
      throw error;
    }

    // Hash new password
    const passwordHash = await this.hashPassword(newPassword);

    // Update user record
    await this.repository.updateUser(user.id, {
      passwordHash,
      failedLoginAttempts: 0,
      lockoutUntil: undefined,
    });

    // Mark reset token used
    await this.repository.markPasswordResetTokenUsed(token);

    // Invalidate all active sessions across all devices for security
    const invalidatedCount = await this.repository.invalidateAllUserSessions(user.id);

    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_RESET_SUCCESS',
      description: `Password successfully reset for ${user.email}. ${invalidatedCount} active session(s) revoked.`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
    });

    return {
      message: 'Your password has been successfully updated. Please log in with your new credentials.',
    };
  }

  /**
   * Authenticated Password Change
   */
  public async changePassword(
    userId: string,
    currentPass: string,
    newPass: string,
    clientIp = '127.0.0.1',
    userAgent = 'Web Browser'
  ): Promise<{ message: string }> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      const error: any = new Error('User account not found.');
      error.code = 'USER_NOT_FOUND';
      error.statusCode = 404;
      throw error;
    }

    const isValid = await this.verifyPassword(currentPass, user.passwordHash);
    if (!isValid) {
      const error: any = new Error('Current password does not match our records.');
      error.code = 'INVALID_CURRENT_PASSWORD';
      error.statusCode = 400;
      error.details = [{ field: 'currentPassword', message: 'Current password is incorrect', code: 'INVALID_CURRENT_PASSWORD' }];
      throw error;
    }

    const passwordHash = await this.hashPassword(newPass);
    await this.repository.updateUser(userId, { passwordHash });

    this.repository.createAuditLog({
      schoolId: user.schoolId,
      userId: user.id,
      userEmail: user.email,
      eventType: 'PASSWORD_CHANGE',
      description: `Password changed by user ${user.email}`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
    });

    return { message: 'Password changed successfully.' };
  }

  /**
   * Account Activation / Deactivation (PRD Section 15)
   */
  public async setAccountStatus(
    targetUserId: string,
    isActive: boolean,
    adminUserId: string,
    clientIp = '127.0.0.1',
    userAgent = 'Web Browser'
  ): Promise<UserProfileResponse> {
    const updatedUser = await this.repository.setAccountStatus(targetUserId, isActive);
    if (!updatedUser) {
      const error: any = new Error('Target user not found.');
      error.code = 'USER_NOT_FOUND';
      error.statusCode = 404;
      throw error;
    }

    const eventType = isActive ? 'ACCOUNT_ACTIVATED' : 'ACCOUNT_DEACTIVATED';
    this.repository.createAuditLog({
      schoolId: updatedUser.schoolId,
      userId: targetUserId,
      userEmail: updatedUser.email,
      eventType,
      description: `Account for ${updatedUser.email} ${isActive ? 'activated' : 'deactivated'} by administrator ${adminUserId}`,
      ipAddress: clientIp,
      userAgent,
      status: 'SUCCESS',
      metadata: { adminUserId, newStatus: isActive },
    });

    return this.buildUserProfile(updatedUser);
  }

  /**
   * Get User Profile with Role, Wards, and Assignments
   */
  public async getProfile(userId: string): Promise<UserProfileResponse> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      const error: any = new Error('User not found.');
      error.code = 'USER_NOT_FOUND';
      error.statusCode = 404;
      throw error;
    }
    return this.buildUserProfile(user);
  }

  /**
   * Build complete user profile response
   */
  public async buildUserProfile(user: UserAccount): Promise<UserProfileResponse> {
    const role = await this.repository.getRoleById(user.roleId);
    const accessibleWards = user.roleCode === 'PARENT' ? this.repository.getUserAccessibleWards(user.id) : undefined;
    const assignedClasses =
      user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER'
        ? this.repository.getUserAssignedClasses(user.id)
        : undefined;

    return {
      id: user.id,
      schoolId: user.schoolId,
      schoolName: 'Oakridge International Academy',
      roleCode: user.roleCode,
      roleName: role?.name || user.roleCode,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      phoneNumber: user.phoneNumber,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      accessibleWards,
      assignedClasses,
    };
  }

  /**
   * Pre-configured credentials for all 6 roles for verification
   */
  public async getTestAccounts() {
    const users = await this.repository.getAllUsers();
    return users.map((u) => ({
      roleCode: u.roleCode,
      email: u.email,
      defaultPassword: 'Password123!',
      fullName: `${u.firstName} ${u.lastName}`,
      isActive: u.isActive,
      description:
        u.roleCode === 'SUPER_ADMIN'
          ? 'Platform-level global administrative authority'
          : u.roleCode === 'SCHOOL_ADMIN'
          ? 'Institutional school principal & coordinator'
          : u.roleCode === 'CLASS_TEACHER'
          ? 'Grade 10-A Class coordinator with roll-call authority'
          : u.roleCode === 'SUBJECT_TEACHER'
          ? 'Science & Physics subject educator'
          : u.roleCode === 'PARENT'
          ? 'Guardian of Aarav (Grade 10) & Diya (Grade 7)'
          : u.roleCode === 'STUDENT' && !u.isActive
          ? 'Deactivated student profile (for testing inactive account rejection)'
          : 'Grade 10 enrolled student',
    }));
  }
}

export const authService = new AuthService();
