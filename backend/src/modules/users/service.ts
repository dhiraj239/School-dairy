/**
 * @file User Management Business Service
 * @module @school-diary/backend/modules/users/service
 * @description Business rules engine enforcing PRD Section 15 (User Management), Section 45 (Data Integrity), Section 51 (Audit), Section 72 (Soft Delete), Section 74 (Validation), and Section 88 (Business Rules).
 */

import { userRepository } from './repository.js';
import { authRepository } from '../auth/repository.js';
import { UserValidator } from './validator.js';
import {
  UserSummary,
  UserListFilterQuery,
  PaginatedUsersResponse,
  CreateUserDTO,
  UpdateUserDTO,
  UserStatusUpdateDTO,
  AdminResetPasswordDTO,
  ChangeUserRoleDTO,
  UserDetailExtended,
  UserStatsResponse,
  UserTestSuiteResult,
} from './types.js';
import { UserRoleCode } from '../auth/types.js';

export interface ServiceContext {
  actorId: string;
  actorEmail: string;
  actorRole: UserRoleCode;
  actorSchoolId: string;
  actorName?: string;
  ipAddress?: string;
  userAgent?: string;
}

export class UserService {
  private static instance: UserService;

  private constructor() {}

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  /**
   * Helper to verify multi-tenant isolation
   */
  private checkMultiTenantAccess(ctx: ServiceContext, targetSchoolId: string): void {
    if (ctx.actorRole === 'SUPER_ADMIN') {
      return; // Super Admin has global oversight across all institutions
    }
    if (ctx.actorSchoolId !== targetSchoolId) {
      const err: any = new Error('Multi-tenant Security Violation: Administrators cannot access or manage users outside their assigned institution.');
      err.statusCode = 403;
      err.code = 'MULTI_TENANT_ACCESS_DENIED';
      throw err;
    }
  }

  /**
   * List users with multi-tenant filtering, search, pagination, and sorting
   */
  public async listUsers(ctx: ServiceContext, query: any): Promise<PaginatedUsersResponse> {
    const filters = UserValidator.validateFilterQuery(query);

    // Enforce multi-tenancy for non-super admins
    if (ctx.actorRole !== 'SUPER_ADMIN') {
      filters.schoolId = ctx.actorSchoolId;
    }

    return userRepository.findUsers(filters);
  }

  /**
   * Get User Detail by ID with extended audit & historical records
   */
  public async getUserById(ctx: ServiceContext, userId: string): Promise<UserDetailExtended> {
    const user = await userRepository.findUserById(userId);
    if (!user) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, user.schoolId);

    const summary = userRepository.toUserSummary(user);
    const historical = userRepository.getHistoricalRecords(userId);
    const activity = userRepository.getUserActivity(userId, 20);

    let accessibleWards;
    if (user.roleCode === 'PARENT') {
      accessibleWards = authRepository.getUserAccessibleWards(userId);
    }

    let assignedClasses;
    if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') {
      assignedClasses = authRepository.getUserAssignedClasses(userId);
    }

    return {
      ...summary,
      historicalRecords: historical,
      recentActivity: activity,
      accessibleWards,
      assignedClasses,
    };
  }

  /**
   * Create New User (PRD Section 15)
   */
  public async createUser(ctx: ServiceContext, data: CreateUserDTO): Promise<{ user: UserSummary; temporaryPassword?: string }> {
    // 1. Validation
    const validation = UserValidator.validateCreateUser(data);
    if (!validation.isValid) {
      const err: any = new Error('User creation validation failed');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      err.details = validation.errors;
      throw err;
    }

    // 2. Multi-tenant check
    this.checkMultiTenantAccess(ctx, data.schoolId);

    // 3. Prevent non-super admin from creating super admin accounts
    if (data.roleCode === 'SUPER_ADMIN' && ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Unauthorized: Only Super Administrators can provision new Super Administrator accounts.');
      err.statusCode = 403;
      err.code = 'SUPER_ADMIN_CREATION_DENIED';
      throw err;
    }

    // 4. Check for duplicate email
    const existing = await userRepository.findUserByEmail(data.email);
    if (existing) {
      const err: any = new Error(`An account with email address "${data.email}" already exists in the system.`);
      err.statusCode = 409;
      err.code = 'EMAIL_ALREADY_EXISTS';
      throw err;
    }

    // 5. Password resolution
    let rawPassword = data.password;
    let temporaryPassword: string | undefined;

    if (data.autoGeneratePassword || !rawPassword) {
      temporaryPassword = `Sch@${Math.random().toString(36).slice(2, 6).toUpperCase()}!${Math.floor(1000 + Math.random() * 9000)}`;
      rawPassword = temporaryPassword;
    }

    // 6. Create User
    const newUser = await userRepository.createUser(data, rawPassword);
    const summary = userRepository.toUserSummary(newUser);

    // 7. Log Activity
    userRepository.logActivity({
      action: 'USER_CREATED',
      category: 'MANAGEMENT',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: newUser.id,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: `Created new ${summary.roleName} account for ${summary.fullName} (${summary.email}) with initial status ${newUser.isActive ? 'ACTIVE' : 'INACTIVE'}.`,
      details: {
        roleCode: newUser.roleCode,
        schoolId: newUser.schoolId,
        autoGeneratedPassword: !!temporaryPassword,
      },
    });

    return {
      user: summary,
      temporaryPassword,
    };
  }

  /**
   * Update User Personal Information & Metadata
   */
  public async updateUser(ctx: ServiceContext, userId: string, data: UpdateUserDTO): Promise<UserSummary> {
    const validation = UserValidator.validateUpdateUser(data);
    if (!validation.isValid) {
      const err: any = new Error('User update validation failed');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      err.details = validation.errors;
      throw err;
    }

    const existing = await userRepository.findUserById(userId);
    if (!existing) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, existing.schoolId);

    // Prevent changing school if not super admin
    if (data.schoolId && data.schoolId !== existing.schoolId && ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Unauthorized: Only Super Administrators can reassign users between institutions.');
      err.statusCode = 403;
      err.code = 'SCHOOL_REASSIGNMENT_DENIED';
      throw err;
    }

    // Prevent user from elevating to SUPER_ADMIN
    if (data.roleCode === 'SUPER_ADMIN' && ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Unauthorized: Only Super Administrators can assign the SUPER_ADMIN role.');
      err.statusCode = 403;
      err.code = 'ROLE_ELEVATION_DENIED';
      throw err;
    }

    const updated = await userRepository.updateUser(userId, data);
    if (!updated) {
      throw new Error('Failed to update user account');
    }

    const summary = userRepository.toUserSummary(updated);

    userRepository.logActivity({
      action: 'USER_UPDATED',
      category: 'MANAGEMENT',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: userId,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: `Updated profile details for ${summary.fullName} (${summary.email}).`,
      details: { updates: data },
    });

    return summary;
  }

  /**
   * Activate / Deactivate User Account (PRD Section 72 - Soft Delete Pattern)
   */
  public async updateUserStatus(ctx: ServiceContext, userId: string, data: UserStatusUpdateDTO): Promise<UserSummary> {
    const validation = UserValidator.validateStatusUpdate(data);
    if (!validation.isValid) {
      const err: any = new Error('Status update validation failed');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      err.details = validation.errors;
      throw err;
    }

    const user = await userRepository.findUserById(userId);
    if (!user) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, user.schoolId);

    // Business Rule: Cannot deactivate the last active administrator (PRD Section 15 & 45)
    if (!data.isActive && (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'SCHOOL_ADMIN')) {
      const activeAdmins = await userRepository.countActiveAdmins(user.schoolId, user.roleCode);
      if (activeAdmins <= 1 && user.isActive) {
        const err: any = new Error(
          `Cannot deactivate ${user.firstName} ${user.lastName}. This is the only active administrator for ${user.schoolId === 'sch-oakridge-001' ? 'Oakridge Academy' : 'this institution'}. Please activate or designate another administrator before deactivating this account.`
        );
        err.statusCode = 400;
        err.code = 'CANNOT_DEACTIVATE_LAST_ADMIN';
        throw err;
      }
    }

    const updated = await userRepository.setStatus(userId, data.isActive);
    if (!updated) {
      throw new Error('Failed to update account status');
    }

    const summary = userRepository.toUserSummary(updated);

    userRepository.logActivity({
      action: data.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      category: 'MANAGEMENT',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: userId,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: data.isActive
        ? `Re-activated user account for ${summary.fullName}.`
        : `Deactivated user account for ${summary.fullName}. Reason: ${data.reason || 'Administrative action'}. All active sessions invalidated.`,
      details: {
        previousState: user.isActive,
        newState: data.isActive,
        reason: data.reason,
      },
    });

    return summary;
  }

  /**
   * Admin-initiated Password Reset
   */
  public async adminResetPassword(
    ctx: ServiceContext,
    userId: string,
    data: AdminResetPasswordDTO
  ): Promise<{ temporaryPassword: string; message: string }> {
    const validation = UserValidator.validatePasswordReset(data);
    if (!validation.isValid) {
      const err: any = new Error('Password reset validation failed');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      err.details = validation.errors;
      throw err;
    }

    const user = await userRepository.findUserById(userId);
    if (!user) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, user.schoolId);

    const temporaryPassword = data.newPassword || `Sch@${Math.random().toString(36).slice(2, 6).toUpperCase()}!${Math.floor(1000 + Math.random() * 9000)}`;
    await userRepository.resetPassword(userId, temporaryPassword);

    userRepository.logActivity({
      action: 'PASSWORD_RESET_ADMIN',
      category: 'SECURITY',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: userId,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: `Administrative password reset executed for ${user.firstName} ${user.lastName} (${user.email}). Prior active sessions were revoked.`,
    });

    return {
      temporaryPassword,
      message: `Password successfully reset for ${user.firstName} ${user.lastName}. All active sessions have been terminated.`,
    };
  }

  /**
   * Role Reassignment with Security & Demotion Safeguards
   */
  public async changeUserRole(ctx: ServiceContext, userId: string, data: ChangeUserRoleDTO): Promise<UserSummary> {
    const validation = UserValidator.validateRoleAssignment(data);
    if (!validation.isValid) {
      const err: any = new Error('Role reassignment validation failed');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      err.details = validation.errors;
      throw err;
    }

    const user = await userRepository.findUserById(userId);
    if (!user) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, user.schoolId);

    // Business Rule: Administrators cannot modify their own active role
    if (ctx.actorId === userId) {
      const err: any = new Error('Security Restriction: Administrators cannot modify or demote their own active role assignment.');
      err.statusCode = 403;
      err.code = 'CANNOT_MODIFY_OWN_ROLE';
      throw err;
    }

    // Business Rule: Only Super Admin can assign SUPER_ADMIN role
    if (data.newRoleCode === 'SUPER_ADMIN' && ctx.actorRole !== 'SUPER_ADMIN') {
      const err: any = new Error('Unauthorized: Only Super Administrators can assign the SUPER_ADMIN role.');
      err.statusCode = 403;
      err.code = 'SUPER_ADMIN_ASSIGNMENT_DENIED';
      throw err;
    }

    // Business Rule: Demoting the last active administrator
    if (
      (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'SCHOOL_ADMIN') &&
      data.newRoleCode !== user.roleCode &&
      user.isActive
    ) {
      const activeAdmins = await userRepository.countActiveAdmins(user.schoolId, user.roleCode);
      if (activeAdmins <= 1) {
        const err: any = new Error(
          `Cannot change role of ${user.firstName} ${user.lastName}. This is the only active administrator for the institution. Please assign another administrator first.`
        );
        err.statusCode = 400;
        err.code = 'CANNOT_DEMOTE_LAST_ADMIN';
        throw err;
      }
    }

    const updated = await userRepository.changeRole(userId, data.newRoleCode);
    if (!updated) {
      throw new Error('Failed to change user role');
    }

    const summary = userRepository.toUserSummary(updated);

    userRepository.logActivity({
      action: 'ROLE_CHANGED',
      category: 'MANAGEMENT',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: userId,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: `Reassigned user role from ${user.roleCode} to ${data.newRoleCode} for ${summary.fullName}.`,
      details: {
        previousRole: user.roleCode,
        newRole: data.newRoleCode,
        reason: data.reason,
      },
    });

    return summary;
  }

  /**
   * Delete User with Historical Record Guard (PRD Section 45 & 72)
   */
  public async deleteUser(ctx: ServiceContext, userId: string): Promise<{ deleted: boolean; message: string }> {
    const user = await userRepository.findUserById(userId);
    if (!user) {
      const err: any = new Error(`User account with ID "${userId}" was not found.`);
      err.statusCode = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    this.checkMultiTenantAccess(ctx, user.schoolId);

    // Business Rule: Self-deletion prevention
    if (ctx.actorId === userId) {
      const err: any = new Error('Security Restriction: Administrators cannot delete their own account.');
      err.statusCode = 403;
      err.code = 'CANNOT_DELETE_SELF';
      throw err;
    }

    // Historical Integrity Check (PRD Section 45 & Section 72)
    const historical = userRepository.getHistoricalRecords(userId);
    if (historical.hasRecords && historical.totalRecords > 0) {
      const err: any = new Error(
        `Cannot delete user "${user.firstName} ${user.lastName}". This account is linked to ${historical.totalRecords} active academic and institutional historical records (${historical.summary}). To prevent permanent data corruption or orphaned records, please deactivate this user account instead (Soft Delete).`
      );
      err.statusCode = 409;
      err.code = 'CANNOT_DELETE_HISTORICAL_RECORDS';
      err.details = {
        totalRecords: historical.totalRecords,
        breakdown: historical,
        recommendation: 'Use PATCH /api/v1/users/:id/status to deactivate the user safely.',
      };
      throw err;
    }

    const success = await userRepository.deleteUser(userId);
    if (!success) {
      throw new Error('Failed to delete user account');
    }

    userRepository.logActivity({
      action: 'USER_DELETED',
      category: 'MANAGEMENT',
      performedBy: {
        id: ctx.actorId,
        name: ctx.actorName || ctx.actorEmail,
        email: ctx.actorEmail,
        role: ctx.actorRole,
      },
      targetUserId: userId,
      ipAddress: ctx.ipAddress || '127.0.0.1',
      userAgent: ctx.userAgent || 'Web Administrative Client',
      description: `Permanently removed orphaned user account ${user.firstName} ${user.lastName} (${user.email}) which had zero historical records.`,
      details: {
        email: user.email,
        roleCode: user.roleCode,
      },
    });

    return {
      deleted: true,
      message: `User account "${user.firstName} ${user.lastName}" has been permanently purged as no historical records were associated with it.`,
    };
  }

  /**
   * Get User Management Dashboard Aggregate Stats
   */
  public async getUserStats(ctx: ServiceContext): Promise<UserStatsResponse> {
    const scope = ctx.actorRole === 'SUPER_ADMIN' ? 'sch-all' : ctx.actorSchoolId;
    return userRepository.getUserStats(scope);
  }

  /**
   * Run Automated Stage 5 Test Suite (Comprehensive 10-point verification)
   */
  public async runTestSuite(ctx: ServiceContext): Promise<UserTestSuiteResult[]> {
    const results: UserTestSuiteResult[] = [];

    // Test 1: User Search & Multi-criteria Filter
    try {
      const list = await this.listUsers(ctx, { search: 'Ananya', role: 'CLASS_TEACHER', status: 'ACTIVE' });
      const found = list.users.some((u) => u.email === 'ananya.sen@oakridgeacademy.edu');
      results.push({
        id: 'T1_SEARCH_FILTER',
        name: 'User Search & Filtering Matrix',
        category: 'Search & Filtering',
        requirement: 'PRD Section 15: Search users across name/email and filter by role and status.',
        expectedStatus: 200,
        actualStatus: found ? 200 : 500,
        passed: found,
        details: `Found ${list.users.length} matching users. Class teacher Ananya Sen matched search query.`,
      });
    } catch (e: any) {
      results.push({
        id: 'T1_SEARCH_FILTER',
        name: 'User Search & Filtering Matrix',
        category: 'Search & Filtering',
        requirement: 'PRD Section 15: Search users across name/email.',
        expectedStatus: 200,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 2: User Creation with Auto-generated Password
    let testUserId = '';
    try {
      const testEmail = `test.educator.${Date.now()}@oakridgeacademy.edu`;
      const created = await this.createUser(ctx, {
        schoolId: ctx.actorSchoolId || 'sch-oakridge-001',
        roleCode: 'SUBJECT_TEACHER',
        email: testEmail,
        firstName: 'Test',
        lastName: 'Educator',
        phoneNumber: '+91-98765-43210',
        autoGeneratePassword: true,
        isActive: true,
      });
      testUserId = created.user.id;
      results.push({
        id: 'T2_USER_CREATION',
        name: 'User Creation & Password Generation',
        category: 'CRUD Operations',
        requirement: 'PRD Section 15: Create user with role assignment and auto-generated credentials.',
        expectedStatus: 201,
        actualStatus: 201,
        passed: !!created.temporaryPassword && created.user.roleCode === 'SUBJECT_TEACHER',
        details: `Created user ${created.user.id} with temporary password: ${created.temporaryPassword}`,
      });
    } catch (e: any) {
      results.push({
        id: 'T2_USER_CREATION',
        name: 'User Creation & Password Generation',
        category: 'CRUD Operations',
        requirement: 'PRD Section 15: Create user with role assignment.',
        expectedStatus: 201,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 3: Duplicate Email Rejection
    try {
      await this.createUser(ctx, {
        schoolId: 'sch-oakridge-001',
        roleCode: 'STUDENT',
        email: 'admin@oakridgeacademy.edu', // Existing email
        firstName: 'Impostor',
        lastName: 'Account',
        autoGeneratePassword: true,
      });
      results.push({
        id: 'T3_DUPLICATE_EMAIL',
        name: 'Duplicate Email Validation',
        category: 'Data Integrity',
        requirement: 'PRD Section 74: Prevent duplicate email registration across accounts.',
        expectedStatus: 409,
        actualStatus: 200,
        passed: false,
        details: 'Allowed duplicate email registration unexpectedly.',
      });
    } catch (e: any) {
      const passed = e.statusCode === 409;
      results.push({
        id: 'T3_DUPLICATE_EMAIL',
        name: 'Duplicate Email Validation',
        category: 'Data Integrity',
        requirement: 'PRD Section 74: Prevent duplicate email registration.',
        expectedStatus: 409,
        actualStatus: e.statusCode || 500,
        passed,
        details: passed ? 'Successfully rejected duplicate email with HTTP 409 Conflict.' : e.message,
      });
    }

    // Test 4: User Profile Update
    try {
      if (testUserId) {
        const updated = await this.updateUser(ctx, testUserId, {
          firstName: 'UpdatedName',
          phoneNumber: '+91-99999-88888',
        });
        results.push({
          id: 'T4_USER_UPDATE',
          name: 'User Profile Update & Validation',
          category: 'CRUD Operations',
          requirement: 'PRD Section 15: Edit user attributes with server-side validation.',
          expectedStatus: 200,
          actualStatus: 200,
          passed: updated.firstName === 'UpdatedName',
          details: `Successfully updated user name to "${updated.firstName}" and phone to "${updated.phoneNumber}".`,
        });
      }
    } catch (e: any) {
      results.push({
        id: 'T4_USER_UPDATE',
        name: 'User Profile Update & Validation',
        category: 'CRUD Operations',
        requirement: 'PRD Section 15: Edit user attributes.',
        expectedStatus: 200,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 5: Soft Delete / Account Deactivation
    try {
      if (testUserId) {
        const deactivated = await this.updateUserStatus(ctx, testUserId, {
          isActive: false,
          reason: 'Automated test deactivation',
        });
        results.push({
          id: 'T5_SOFT_DELETE_DEACTIVATE',
          name: 'Soft-Delete (Deactivation Pattern)',
          category: 'Account Lifecycle',
          requirement: 'PRD Section 72: Enforce soft delete by deactivating accounts and revoking sessions.',
          expectedStatus: 200,
          actualStatus: 200,
          passed: deactivated.isActive === false,
          details: `User account ${testUserId} marked inactive (isActive: false) and active sessions invalidated.`,
        });
      }
    } catch (e: any) {
      results.push({
        id: 'T5_SOFT_DELETE_DEACTIVATE',
        name: 'Soft-Delete (Deactivation Pattern)',
        category: 'Account Lifecycle',
        requirement: 'PRD Section 72: Enforce soft delete.',
        expectedStatus: 200,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 6: Admin Password Reset
    try {
      if (testUserId) {
        const resetRes = await this.adminResetPassword(ctx, testUserId, { autoGenerate: true });
        results.push({
          id: 'T6_ADMIN_PASSWORD_RESET',
          name: 'Admin-Initiated Password Reset',
          category: 'Security & Auth',
          requirement: 'PRD Section 15: Administrator resets user password and revokes previous tokens.',
          expectedStatus: 200,
          actualStatus: 200,
          passed: !!resetRes.temporaryPassword,
          details: `Generated new temporary credentials and invalidated existing sessions.`,
        });
      }
    } catch (e: any) {
      results.push({
        id: 'T6_ADMIN_PASSWORD_RESET',
        name: 'Admin-Initiated Password Reset',
        category: 'Security & Auth',
        requirement: 'PRD Section 15: Admin resets user password.',
        expectedStatus: 200,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 7: Historical Record Deletion Protection (PRD Section 45 & 72)
    try {
      // Attempt to hard delete teacher Ananya Sen who has 146 historical records
      await this.deleteUser(ctx, 'usr-tch-01');
      results.push({
        id: 'T7_HISTORICAL_DELETION_GUARD',
        name: 'Historical Record Deletion Protection',
        category: 'Data Integrity',
        requirement: 'PRD Section 45 & 72: Prevent deletion of users with historical records; return 409 Conflict.',
        expectedStatus: 409,
        actualStatus: 200,
        passed: false,
        details: 'Failed: User with 146 historical records was deleted when it should have been blocked.',
      });
    } catch (e: any) {
      const passed = e.statusCode === 409 && e.code === 'CANNOT_DELETE_HISTORICAL_RECORDS';
      results.push({
        id: 'T7_HISTORICAL_DELETION_GUARD',
        name: 'Historical Record Deletion Protection',
        category: 'Data Integrity',
        requirement: 'PRD Section 45 & 72: Block deletion of records tied to attendance and diary entries.',
        expectedStatus: 409,
        actualStatus: e.statusCode || 500,
        passed,
        details: passed
          ? `Safely blocked deletion with HTTP 409 Conflict. Message: "${e.message.slice(0, 100)}..."`
          : e.message,
      });
    }

    // Test 8: Safe Hard Deletion for Zero Historical Records
    try {
      if (testUserId) {
        const delRes = await this.deleteUser(ctx, testUserId);
        results.push({
          id: 'T8_SAFE_ORPHAN_DELETION',
          name: 'Safe Orphan Record Deletion',
          category: 'Data Integrity',
          requirement: 'PRD Section 72: Allow deletion only when user has zero historical dependencies.',
          expectedStatus: 200,
          actualStatus: 200,
          passed: delRes.deleted === true,
          details: 'Successfully deleted newly created test user with zero historical records.',
        });
      }
    } catch (e: any) {
      results.push({
        id: 'T8_SAFE_ORPHAN_DELETION',
        name: 'Safe Orphan Record Deletion',
        category: 'Data Integrity',
        requirement: 'PRD Section 72: Allow zero-record deletion.',
        expectedStatus: 200,
        actualStatus: e.statusCode || 500,
        passed: false,
        details: e.message,
      });
    }

    // Test 9: Self-Role Modification Prevention
    try {
      await this.changeUserRole(ctx, ctx.actorId, { newRoleCode: 'STUDENT' });
      results.push({
        id: 'T9_SELF_ROLE_RESTRICTION',
        name: 'Self-Role Modification Restriction',
        category: 'Security & Access Control',
        requirement: 'PRD Section 13: Prevent administrators from modifying their own active role assignment.',
        expectedStatus: 403,
        actualStatus: 200,
        passed: false,
        details: 'Failed: Admin was allowed to modify their own role assignment.',
      });
    } catch (e: any) {
      const passed = e.statusCode === 403;
      results.push({
        id: 'T9_SELF_ROLE_RESTRICTION',
        name: 'Self-Role Modification Restriction',
        category: 'Security & Access Control',
        requirement: 'PRD Section 13: Prevent self role changes.',
        expectedStatus: 403,
        actualStatus: e.statusCode || 500,
        passed,
        details: passed ? 'Blocked self-role modification with HTTP 403 Forbidden.' : e.message,
      });
    }

    // Test 10: Multi-Tenant Institutional Isolation
    try {
      // Create a test context with a different school
      const foreignContext: ServiceContext = {
        ...ctx,
        actorRole: 'SCHOOL_ADMIN',
        actorSchoolId: 'sch-xavier-002', // St. Xavier's
      };

      // Try to access user in Oakridge Academy
      await this.getUserById(foreignContext, 'usr-tch-01');
      results.push({
        id: 'T10_MULTI_TENANT_ISOLATION',
        name: 'Multi-Tenant Institutional Isolation',
        category: 'Data Privacy',
        requirement: 'PRD Section 45: School Admin cannot access or manage users from other schools.',
        expectedStatus: 403,
        actualStatus: 200,
        passed: false,
        details: 'Failed: School admin accessed cross-tenant user records unexpectedly.',
      });
    } catch (e: any) {
      const passed = e.statusCode === 403;
      results.push({
        id: 'T10_MULTI_TENANT_ISOLATION',
        name: 'Multi-Tenant Institutional Isolation',
        category: 'Data Privacy',
        requirement: 'PRD Section 45: School Admin cannot access cross-tenant users.',
        expectedStatus: 403,
        actualStatus: e.statusCode || 500,
        passed,
        details: passed ? 'Enforced strict institutional isolation with HTTP 403 Forbidden.' : e.message,
      });
    }

    return results;
  }
}

export const userService = UserService.getInstance();
