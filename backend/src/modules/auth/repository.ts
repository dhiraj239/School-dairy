/**
 * @file Authentication Data Access Repository
 * @module @school-diary/backend/modules/auth/repository
 * @description In-memory and SQL-backed repository managing users, roles, sessions, password reset tokens, and audit logs.
 */

import {
  UserAccount,
  UserRole,
  UserRoleCode,
  UserSession,
  PasswordResetToken,
  AuthAuditLog,
  AuthAuditEventType,
} from './types.js';
import bcrypt from 'bcryptjs';

// Pre-computed hash for password "Password123!" with bcryptjs
const DEFAULT_HASH = bcrypt.hashSync('Password123!', 10);

export class AuthRepository {
  private static instance: AuthRepository;

  private roles: Map<string, UserRole> = new Map();
  private users: Map<string, UserAccount> = new Map();
  private sessions: Map<string, UserSession> = new Map();
  private resetTokens: Map<string, PasswordResetToken> = new Map();
  private auditLogs: AuthAuditLog[] = [];

  private constructor() {
    this.seedInitialData();
  }

  public static getInstance(): AuthRepository {
    if (!AuthRepository.instance) {
      AuthRepository.instance = new AuthRepository();
    }
    return AuthRepository.instance;
  }

  /**
   * Seed standard roles and test accounts for all 6 user roles (PRD Section 7-12)
   */
  private seedInitialData(): void {
    // 1. Roles
    const initialRoles: UserRole[] = [
      { id: 'role-super-admin', code: 'SUPER_ADMIN', name: 'Super Administrator', description: 'Platform IT and global oversight', isSystemRole: true },
      { id: 'role-school-admin', code: 'SCHOOL_ADMIN', name: 'School Principal', description: 'Institutional administrative leader', isSystemRole: true },
      { id: 'role-class-teacher', code: 'CLASS_TEACHER', name: 'Class Coordinator', description: 'Class teacher with roll-call and diary authority', isSystemRole: true },
      { id: 'role-subject-teacher', code: 'SUBJECT_TEACHER', name: 'Subject Educator', description: 'Teacher managing designated course subjects', isSystemRole: true },
      { id: 'role-student', code: 'STUDENT', name: 'Student Pupil', description: 'Enrolled academic pupil', isSystemRole: true },
      { id: 'role-parent', code: 'PARENT', name: 'Parent / Guardian', description: 'Student guardian with ward tracking', isSystemRole: true },
    ];

    initialRoles.forEach((role) => this.roles.set(role.id, role));

    // 2. Pre-seeded Users with 'Password123!'
    const initialUsers: UserAccount[] = [
      {
        id: 'usr-super-admin-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-super-admin',
        roleCode: 'SUPER_ADMIN',
        email: 'superadmin@schooldiary.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'System',
        lastName: 'Administrator',
        phoneNumber: '+1-555-010-9999',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'usr-admin-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-school-admin',
        roleCode: 'SCHOOL_ADMIN',
        email: 'admin@oakridgeacademy.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'Dr. Rajesh',
        lastName: 'Sharma',
        phoneNumber: '+91-98111-22334',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        lastLoginAt: '2026-08-19T08:30:00Z',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-08-19T08:30:00Z',
      },
      {
        id: 'usr-tch-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-class-teacher',
        roleCode: 'CLASS_TEACHER',
        email: 'ananya.sen@oakridgeacademy.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'Ananya',
        lastName: 'Sen',
        phoneNumber: '+91-98222-33445',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        lastLoginAt: '2026-08-19T07:45:00Z',
        createdAt: '2026-01-15T00:00:00Z',
        updatedAt: '2026-08-19T07:45:00Z',
      },
      {
        id: 'usr-tch-02',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-subject-teacher',
        roleCode: 'SUBJECT_TEACHER',
        email: 'vikram.mehta@oakridgeacademy.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'Vikram',
        lastName: 'Mehta',
        phoneNumber: '+91-98333-44556',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        lastLoginAt: '2026-08-18T14:10:00Z',
        createdAt: '2026-01-15T00:00:00Z',
        updatedAt: '2026-08-18T14:10:00Z',
      },
      {
        id: 'usr-par-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-parent',
        roleCode: 'PARENT',
        email: 'suresh.kumar@gmail.com',
        passwordHash: DEFAULT_HASH,
        firstName: 'Suresh',
        lastName: 'Kumar',
        phoneNumber: '+91-98444-55667',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        lastLoginAt: '2026-08-19T06:20:00Z',
        createdAt: '2026-02-01T00:00:00Z',
        updatedAt: '2026-08-19T06:20:00Z',
      },
      {
        id: 'usr-stu-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-student',
        roleCode: 'STUDENT',
        email: 'aarav.kumar@student.oakridge.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'Aarav',
        lastName: 'Kumar',
        phoneNumber: '+91-98444-55667',
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        isActive: true,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        createdAt: '2026-02-01T00:00:00Z',
        updatedAt: '2026-02-01T00:00:00Z',
      },
      {
        id: 'usr-deactivated-01',
        schoolId: 'sch-oakridge-001',
        roleId: 'role-student',
        roleCode: 'STUDENT',
        email: 'inactive.student@oakridge.edu',
        passwordHash: DEFAULT_HASH,
        firstName: 'Rohan',
        lastName: 'Verma',
        phoneNumber: '+91-98999-00112',
        isActive: false, // Inactive account for testing deactivation enforcement
        isEmailVerified: true,
        failedLoginAttempts: 0,
        createdAt: '2026-01-10T00:00:00Z',
        updatedAt: '2026-02-15T00:00:00Z',
      },
    ];

    initialUsers.forEach((user) => this.users.set(user.id, user));

    // 3. Initial Audit Log
    this.createAuditLog({
      eventType: 'ACCOUNT_ACTIVATED',
      description: 'System seed initialization completed for Oakridge International Academy',
      ipAddress: '127.0.0.1',
      userAgent: 'System Seed Initializer',
      status: 'SUCCESS',
      metadata: { totalUsersSeeded: initialUsers.length, totalRolesSeeded: initialRoles.length },
    });
  }

  // --- Users Operations ---

  public async findUserByEmail(email: string): Promise<UserAccount | null> {
    const normalized = email.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalized) {
        return { ...user };
      }
    }
    return null;
  }

  public async findUserById(id: string): Promise<UserAccount | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  public async createUser(data: Omit<UserAccount, 'id' | 'createdAt' | 'updatedAt' | 'failedLoginAttempts'>): Promise<UserAccount> {
    const id = `usr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newUser: UserAccount = {
      ...data,
      id,
      failedLoginAttempts: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, newUser);
    return { ...newUser };
  }

  public async updateUser(id: string, updates: Partial<UserAccount>): Promise<UserAccount | null> {
    const existing = this.users.get(id);
    if (!existing) return null;

    const updated: UserAccount = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return { ...updated };
  }

  public async updateLastLogin(id: string, ip: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.lastLoginAt = new Date().toISOString();
      user.lastLoginIp = ip;
      user.failedLoginAttempts = 0;
      user.lockoutUntil = undefined;
      user.updatedAt = new Date().toISOString();
      this.users.set(id, user);
    }
  }

  public async incrementFailedAttempts(id: string): Promise<number> {
    const user = this.users.get(id);
    if (!user) return 0;

    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= 5) {
      // Lock out for 15 minutes
      const lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      user.lockoutUntil = lockUntil;
    }
    user.updatedAt = new Date().toISOString();
    this.users.set(id, user);
    return user.failedLoginAttempts;
  }

  public async resetFailedAttempts(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.failedLoginAttempts = 0;
      user.lockoutUntil = undefined;
      this.users.set(id, user);
    }
  }

  public async setAccountStatus(id: string, isActive: boolean): Promise<UserAccount | null> {
    const user = this.users.get(id);
    if (!user) return null;

    user.isActive = isActive;
    user.updatedAt = new Date().toISOString();
    this.users.set(id, user);

    if (!isActive) {
      // Invalidate all active sessions for deactivated user
      await this.invalidateAllUserSessions(id);
    }

    return { ...user };
  }

  public async getAllUsers(): Promise<UserAccount[]> {
    return Array.from(this.users.values()).map((u) => ({ ...u }));
  }

  // --- Roles Operations ---

  public async getRoleByCode(code: string): Promise<UserRole | null> {
    for (const role of this.roles.values()) {
      if (role.code === code) return { ...role };
    }
    return null;
  }

  public async getRoleById(id: string): Promise<UserRole | null> {
    const role = this.roles.get(id);
    return role ? { ...role } : null;
  }

  public async getAllRoles(): Promise<UserRole[]> {
    return Array.from(this.roles.values()).map((r) => ({ ...r }));
  }

  // --- Session Management ---

  public async createSession(session: UserSession): Promise<UserSession> {
    this.sessions.set(session.id, { ...session });
    return { ...session };
  }

  public async findSessionById(sessionId: string): Promise<UserSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    if (new Date(session.expiresAt).getTime() < Date.now()) {
      session.isValid = false;
      this.sessions.set(sessionId, session);
    }

    return { ...session };
  }

  public async findSessionByToken(token: string): Promise<UserSession | null> {
    for (const session of this.sessions.values()) {
      if (session.token === token && session.isValid) {
        if (new Date(session.expiresAt).getTime() < Date.now()) {
          session.isValid = false;
          return null;
        }
        return { ...session };
      }
    }
    return null;
  }

  public async findSessionByRefreshToken(refreshToken: string): Promise<UserSession | null> {
    for (const session of this.sessions.values()) {
      if (session.refreshToken === refreshToken && session.isValid) {
        if (new Date(session.expiresAt).getTime() < Date.now()) {
          session.isValid = false;
          return null;
        }
        return { ...session };
      }
    }
    return null;
  }

  public async updateSessionTokens(sessionId: string, newAccessToken: string, newRefreshToken?: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.token = newAccessToken;
      if (newRefreshToken) session.refreshToken = newRefreshToken;
      session.lastActiveAt = new Date().toISOString();
      this.sessions.set(sessionId, session);
    }
  }

  public async invalidateSession(sessionId: string): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.isValid = false;
      this.sessions.set(sessionId, session);
      return true;
    }
    return false;
  }

  public async invalidateAllUserSessions(userId: string): Promise<number> {
    let count = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.userId === userId && session.isValid) {
        session.isValid = false;
        this.sessions.set(id, session);
        count++;
      }
    }
    return count;
  }

  public async getUserActiveSessions(userId: string): Promise<UserSession[]> {
    const now = Date.now();
    const result: UserSession[] = [];
    for (const session of this.sessions.values()) {
      if (session.userId === userId && session.isValid && new Date(session.expiresAt).getTime() > now) {
        result.push({ ...session });
      }
    }
    return result;
  }

  // --- Password Reset Tokens ---

  public async createPasswordResetToken(data: Omit<PasswordResetToken, 'id' | 'createdAt' | 'isUsed'>): Promise<PasswordResetToken> {
    const id = `rst-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
    const resetRecord: PasswordResetToken = {
      ...data,
      id,
      isUsed: false,
      createdAt: new Date().toISOString(),
    };
    this.resetTokens.set(data.token, resetRecord);
    return { ...resetRecord };
  }

  public async findPasswordResetToken(token: string): Promise<PasswordResetToken | null> {
    const record = this.resetTokens.get(token);
    if (!record || record.isUsed) return null;

    if (new Date(record.expiresAt).getTime() < Date.now()) {
      return null;
    }

    return { ...record };
  }

  public async markPasswordResetTokenUsed(token: string): Promise<void> {
    const record = this.resetTokens.get(token);
    if (record) {
      record.isUsed = true;
      this.resetTokens.set(token, record);
    }
  }

  // --- Audit Logging ---

  public createAuditLog(log: Omit<AuthAuditLog, 'id' | 'timestamp'>): AuthAuditLog {
    const fullLog: AuthAuditLog = {
      ...log,
      id: `aud-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs.unshift(fullLog);
    // Keep last 500 logs
    if (this.auditLogs.length > 500) {
      this.auditLogs.pop();
    }
    return fullLog;
  }

  public getAuditLogs(limit = 100, userId?: string): AuthAuditLog[] {
    let list = this.auditLogs;
    if (userId) {
      list = list.filter((l) => l.userId === userId);
    }
    return list.slice(0, limit);
  }

  // --- Profile Helpers ---

  public getUserAccessibleWards(parentId: string) {
    if (parentId === 'usr-par-01') {
      return [
        {
          studentId: 'usr-stu-01',
          firstName: 'Aarav',
          lastName: 'Kumar',
          grade: 'Grade 10',
          section: 'A',
          relationship: 'Father',
        },
        {
          studentId: 'usr-stu-02',
          firstName: 'Diya',
          lastName: 'Kumar',
          grade: 'Grade 7',
          section: 'B',
          relationship: 'Father',
        },
      ];
    }
    return [];
  }

  public getUserAssignedClasses(teacherId: string) {
    if (teacherId === 'usr-tch-01') {
      return [
        {
          classId: 'cls-10a',
          className: 'Grade 10',
          sectionName: 'Section A',
          isClassTeacher: true,
          subjectName: 'Mathematics',
        },
      ];
    }
    if (teacherId === 'usr-tch-02') {
      return [
        {
          classId: 'cls-10a',
          className: 'Grade 10',
          sectionName: 'Section A',
          isClassTeacher: false,
          subjectName: 'Physics & Science',
        },
        {
          classId: 'cls-9b',
          className: 'Grade 9',
          sectionName: 'Section B',
          isClassTeacher: false,
          subjectName: 'General Science',
        },
      ];
    }
    return [];
  }
}

export const authRepository = AuthRepository.getInstance();
