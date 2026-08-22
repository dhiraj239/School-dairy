/**
 * @file User Management Data Access Repository
 * @module @school-diary/backend/modules/users/repository
 * @description Data access layer for User Management, filtering, historical records verification, and activity logs (PRD Sections 15, 45, 51, 72).
 */

import { authRepository } from '../auth/repository.js';
import { UserAccount, UserRoleCode } from '../auth/types.js';
import {
  UserSummary,
  UserListFilterQuery,
  PaginatedUsersResponse,
  CreateUserDTO,
  UpdateUserDTO,
  UserHistoricalRecordBreakdown,
  UserActivityItem,
  UserStatsResponse,
} from './types.js';
import bcrypt from 'bcryptjs';

export interface SchoolRecord {
  id: string;
  name: string;
  code: string;
  city: string;
  isActive: boolean;
}

export class UserRepository {
  private static instance: UserRepository;

  // School metadata registry
  private schools: Map<string, SchoolRecord> = new Map([
    ['sch-oakridge-001', { id: 'sch-oakridge-001', name: 'Oakridge International Academy', code: 'OAKRIDGE-01', city: 'Mumbai', isActive: true }],
    ['sch-xavier-002', { id: 'sch-xavier-002', name: "St. Xavier's World School", code: 'XAVIER-02', city: 'Delhi', isActive: true }],
    ['sch-greenwood-003', { id: 'sch-greenwood-003', name: 'Greenwood High School', code: 'GREENWOOD-03', city: 'Bengaluru', isActive: true }],
  ]);

  // Historical records mock registry (simulating active institutional data links for PRD Section 45 & 72)
  private historicalRecordsMap: Map<string, UserHistoricalRecordBreakdown> = new Map([
    [
      'usr-super-admin-01',
      {
        totalRecords: 85,
        hasRecords: true,
        attendanceRecords: 0,
        diaryEntries: 0,
        gradeRecords: 0,
        leaveApplications: 0,
        circularsPublished: 42,
        linkedWardsCount: 0,
        assignedSectionsCount: 0,
        summary: 'Linked to 42 system-wide configuration releases and 43 global audit checkpoints.',
      },
    ],
    [
      'usr-admin-01',
      {
        totalRecords: 138,
        hasRecords: true,
        attendanceRecords: 0,
        diaryEntries: 0,
        gradeRecords: 0,
        leaveApplications: 14,
        circularsPublished: 24,
        linkedWardsCount: 0,
        assignedSectionsCount: 0,
        summary: 'Linked to 24 published institutional circulars, 14 staff leave approvals, and 100+ academic timetable sessions.',
      },
    ],
    [
      'usr-tch-01',
      {
        totalRecords: 146,
        hasRecords: true,
        attendanceRecords: 124,
        diaryEntries: 18,
        gradeRecords: 0,
        leaveApplications: 4,
        circularsPublished: 0,
        linkedWardsCount: 0,
        assignedSectionsCount: 1,
        summary: 'Linked to 124 marked roll-call attendance entries, 18 daily homework/diary logs, and 4 leave approvals for Grade 10-A.',
      },
    ],
    [
      'usr-tch-02',
      {
        totalRecords: 92,
        hasRecords: true,
        attendanceRecords: 48,
        diaryEntries: 40,
        gradeRecords: 0,
        leaveApplications: 4,
        circularsPublished: 0,
        linkedWardsCount: 0,
        assignedSectionsCount: 2,
        summary: 'Linked to 48 subject lesson attendance records and 40 diary homework assignments across Grade 9-B and 10-A.',
      },
    ],
    [
      'usr-par-01',
      {
        totalRecords: 64,
        hasRecords: true,
        attendanceRecords: 0,
        diaryEntries: 0,
        gradeRecords: 0,
        leaveApplications: 6,
        circularsPublished: 0,
        linkedWardsCount: 2,
        assignedSectionsCount: 0,
        summary: 'Linked to 2 active enrolled student wards (Aarav & Diya Kumar) and 6 submitted leave applications.',
      },
    ],
    [
      'usr-stu-01',
      {
        totalRecords: 172,
        hasRecords: true,
        attendanceRecords: 142,
        diaryEntries: 28,
        gradeRecords: 0,
        leaveApplications: 2,
        circularsPublished: 0,
        linkedWardsCount: 0,
        assignedSectionsCount: 0,
        summary: 'Linked to 142 term attendance records, 28 diary homework submissions, and 2 approved leave requests.',
      },
    ],
    [
      'usr-deactivated-01',
      {
        totalRecords: 12,
        hasRecords: true,
        attendanceRecords: 10,
        diaryEntries: 2,
        gradeRecords: 0,
        leaveApplications: 0,
        circularsPublished: 0,
        linkedWardsCount: 0,
        assignedSectionsCount: 0,
        summary: 'Linked to 10 historical attendance records from previous academic quarter.',
      },
    ],
  ]);

  // In-memory User Activity Store (PRD Section 51)
  private activityLogs: UserActivityItem[] = [
    {
      id: 'act-001',
      timestamp: '2026-08-19T08:30:00Z',
      action: 'USER_LOGIN',
      category: 'AUTH',
      performedBy: { id: 'usr-admin-01', name: 'Dr. Rajesh Sharma', email: 'admin@oakridgeacademy.edu', role: 'SCHOOL_ADMIN' },
      targetUserId: 'usr-admin-01',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/128.0',
      description: 'Successful administrative login via password authentication.',
    },
    {
      id: 'act-002',
      timestamp: '2026-08-19T07:45:00Z',
      action: 'USER_LOGIN',
      category: 'AUTH',
      performedBy: { id: 'usr-tch-01', name: 'Ananya Sen', email: 'ananya.sen@oakridgeacademy.edu', role: 'CLASS_TEACHER' },
      targetUserId: 'usr-tch-01',
      ipAddress: '192.168.1.105',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
      description: 'Teacher portal session started.',
    },
    {
      id: 'act-003',
      timestamp: '2026-08-18T14:10:00Z',
      action: 'USER_LOGIN',
      category: 'AUTH',
      performedBy: { id: 'usr-tch-02', name: 'Vikram Mehta', email: 'vikram.mehta@oakridgeacademy.edu', role: 'SUBJECT_TEACHER' },
      targetUserId: 'usr-tch-02',
      ipAddress: '192.168.1.110',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1',
      description: 'Subject teacher login.',
    },
    {
      id: 'act-004',
      timestamp: '2026-02-15T00:00:00Z',
      action: 'USER_DEACTIVATED',
      category: 'MANAGEMENT',
      performedBy: { id: 'usr-admin-01', name: 'Dr. Rajesh Sharma', email: 'admin@oakridgeacademy.edu', role: 'SCHOOL_ADMIN' },
      targetUserId: 'usr-deactivated-01',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      description: 'Student account deactivated due to academic transfer to another institution.',
      details: { reason: 'Student transferred to another city' },
    },
  ];

  private constructor() {}

  public static getInstance(): UserRepository {
    if (!UserRepository.instance) {
      UserRepository.instance = new UserRepository();
    }
    return UserRepository.instance;
  }

  /**
   * Get all registered schools
   */
  public getSchools(): SchoolRecord[] {
    return Array.from(this.schools.values());
  }

  public getSchoolById(schoolId: string): SchoolRecord | undefined {
    return this.schools.get(schoolId);
  }

  /**
   * Enrich raw UserAccount with School info, Role Name, and Historical record indicators
   */
  public toUserSummary(user: UserAccount): UserSummary {
    const school = this.schools.get(user.schoolId) || {
      id: user.schoolId,
      name: 'Oakridge International Academy',
      code: 'OAKRIDGE-01',
      city: 'Mumbai',
      isActive: true,
    };

    const roleNameMap: Record<UserRoleCode, string> = {
      SUPER_ADMIN: 'Super Administrator',
      SCHOOL_ADMIN: 'School Principal / Admin',
      CLASS_TEACHER: 'Class Teacher',
      SUBJECT_TEACHER: 'Subject Teacher',
      STUDENT: 'Student',
      PARENT: 'Parent / Guardian',
    };

    const historical = this.historicalRecordsMap.get(user.id) || {
      totalRecords: 0,
      hasRecords: false,
      attendanceRecords: 0,
      diaryEntries: 0,
      gradeRecords: 0,
      leaveApplications: 0,
      circularsPublished: 0,
      linkedWardsCount: 0,
      assignedSectionsCount: 0,
      summary: 'No historical academic or operational records linked.',
    };

    return {
      id: user.id,
      schoolId: user.schoolId,
      schoolName: school.name,
      roleId: user.roleId,
      roleCode: user.roleCode,
      roleName: roleNameMap[user.roleCode] || user.roleCode,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`.trim(),
      phoneNumber: user.phoneNumber,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      failedLoginAttempts: user.failedLoginAttempts || 0,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      hasHistoricalRecords: historical.hasRecords,
      historicalRecordCount: historical.totalRecords,
    };
  }

  /**
   * Find all users matching filter criteria with pagination and sorting
   */
  public async findUsers(filters: UserListFilterQuery): Promise<PaginatedUsersResponse> {
    const allUsers = await authRepository.getAllUsers();
    let summaries = allUsers.map((u) => this.toUserSummary(u));

    // 1. Search Query (First Name, Last Name, Email, Phone)
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      summaries = summaries.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phoneNumber && u.phoneNumber.toLowerCase().includes(q)) ||
          u.roleCode.toLowerCase().includes(q) ||
          u.schoolName.toLowerCase().includes(q)
      );
    }

    // 2. Role Filter
    if (filters.role && filters.role !== 'ALL') {
      summaries = summaries.filter((u) => u.roleCode === filters.role);
    }

    // 3. Status Filter
    if (filters.status === 'ACTIVE') {
      summaries = summaries.filter((u) => u.isActive === true);
    } else if (filters.status === 'INACTIVE') {
      summaries = summaries.filter((u) => u.isActive === false);
    }

    // 4. School Filter
    if (filters.schoolId && filters.schoolId !== 'ALL') {
      summaries = summaries.filter((u) => u.schoolId === filters.schoolId);
    }

    // 5. Sorting
    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    summaries.sort((a, b) => {
      let valA: any = a.createdAt;
      let valB: any = b.createdAt;

      if (sortBy === 'name') {
        valA = a.fullName.toLowerCase();
        valB = b.fullName.toLowerCase();
      } else if (sortBy === 'email') {
        valA = a.email.toLowerCase();
        valB = b.email.toLowerCase();
      } else if (sortBy === 'role') {
        valA = a.roleCode;
        valB = b.roleCode;
      } else if (sortBy === 'status') {
        valA = a.isActive ? 1 : 0;
        valB = b.isActive ? 1 : 0;
      } else if (sortBy === 'lastLoginAt') {
        valA = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0;
        valB = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0;
      } else {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      }

      if (valA < valB) return -1 * sortOrder;
      if (valA > valB) return 1 * sortOrder;
      return 0;
    });

    // 6. Pagination
    const total = summaries.length;
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedUsers = summaries.slice(startIndex, startIndex + limit);

    return {
      users: paginatedUsers,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      filtersApplied: {
        search: filters.search,
        role: filters.role,
        status: filters.status,
        schoolId: filters.schoolId,
      },
    };
  }

  /**
   * Get User by ID
   */
  public async findUserById(id: string): Promise<UserAccount | null> {
    return authRepository.findUserById(id);
  }

  /**
   * Get User by Email
   */
  public async findUserByEmail(email: string): Promise<UserAccount | null> {
    return authRepository.findUserByEmail(email);
  }

  /**
   * Create User and save in repository
   */
  public async createUser(data: CreateUserDTO, rawPassword?: string): Promise<UserAccount> {
    const roleIdMap: Record<UserRoleCode, string> = {
      SUPER_ADMIN: 'role-super-admin',
      SCHOOL_ADMIN: 'role-school-admin',
      CLASS_TEACHER: 'role-class-teacher',
      SUBJECT_TEACHER: 'role-subject-teacher',
      STUDENT: 'role-student',
      PARENT: 'role-parent',
    };

    const passwordHash = rawPassword ? bcrypt.hashSync(rawPassword, 10) : bcrypt.hashSync('Password123!', 10);

    const newUser = await authRepository.createUser({
      schoolId: data.schoolId,
      roleId: roleIdMap[data.roleCode] || 'role-student',
      roleCode: data.roleCode,
      email: data.email.trim().toLowerCase(),
      passwordHash,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phoneNumber: data.phoneNumber ? data.phoneNumber.trim() : undefined,
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.email)}`,
      isActive: data.isActive !== undefined ? data.isActive : true,
      isEmailVerified: true,
    });

    // Initialize with 0 historical records
    this.historicalRecordsMap.set(newUser.id, {
      totalRecords: 0,
      hasRecords: false,
      attendanceRecords: 0,
      diaryEntries: 0,
      gradeRecords: 0,
      leaveApplications: 0,
      circularsPublished: 0,
      linkedWardsCount: 0,
      assignedSectionsCount: 0,
      summary: 'New account. No historical records created yet.',
    });

    return newUser;
  }

  /**
   * Update User
   */
  public async updateUser(id: string, updates: UpdateUserDTO): Promise<UserAccount | null> {
    const roleIdMap: Record<UserRoleCode, string> = {
      SUPER_ADMIN: 'role-super-admin',
      SCHOOL_ADMIN: 'role-school-admin',
      CLASS_TEACHER: 'role-class-teacher',
      SUBJECT_TEACHER: 'role-subject-teacher',
      STUDENT: 'role-student',
      PARENT: 'role-parent',
    };

    const patch: Partial<UserAccount> = {};
    if (updates.firstName !== undefined) patch.firstName = updates.firstName.trim();
    if (updates.lastName !== undefined) patch.lastName = updates.lastName.trim();
    if (updates.phoneNumber !== undefined) patch.phoneNumber = updates.phoneNumber ? updates.phoneNumber.trim() : undefined;
    if (updates.avatarUrl !== undefined) patch.avatarUrl = updates.avatarUrl;
    if (updates.schoolId !== undefined) patch.schoolId = updates.schoolId;
    if (updates.isActive !== undefined) patch.isActive = updates.isActive;

    if (updates.roleCode) {
      patch.roleCode = updates.roleCode;
      patch.roleId = roleIdMap[updates.roleCode];
    }

    return authRepository.updateUser(id, patch);
  }

  /**
   * Set Status (Activation / Deactivation)
   */
  public async setStatus(id: string, isActive: boolean): Promise<UserAccount | null> {
    return authRepository.setAccountStatus(id, isActive);
  }

  /**
   * Reset Password
   */
  public async resetPassword(id: string, newRawPassword: string): Promise<void> {
    const hash = bcrypt.hashSync(newRawPassword, 10);
    await authRepository.updateUser(id, {
      passwordHash: hash,
      failedLoginAttempts: 0,
      lockoutUntil: undefined,
    });
    // Invalidate old active sessions
    await authRepository.invalidateAllUserSessions(id);
  }

  /**
   * Reassign Role
   */
  public async changeRole(id: string, newRoleCode: UserRoleCode): Promise<UserAccount | null> {
    const roleIdMap: Record<UserRoleCode, string> = {
      SUPER_ADMIN: 'role-super-admin',
      SCHOOL_ADMIN: 'role-school-admin',
      CLASS_TEACHER: 'role-class-teacher',
      SUBJECT_TEACHER: 'role-subject-teacher',
      STUDENT: 'role-student',
      PARENT: 'role-parent',
    };

    return authRepository.updateUser(id, {
      roleCode: newRoleCode,
      roleId: roleIdMap[newRoleCode],
    });
  }

  /**
   * Get User Historical Record Breakdown (PRD Section 45, 72)
   */
  public getHistoricalRecords(userId: string): UserHistoricalRecordBreakdown {
    return (
      this.historicalRecordsMap.get(userId) || {
        totalRecords: 0,
        hasRecords: false,
        attendanceRecords: 0,
        diaryEntries: 0,
        gradeRecords: 0,
        leaveApplications: 0,
        circularsPublished: 0,
        linkedWardsCount: 0,
        assignedSectionsCount: 0,
        summary: 'No historical academic or operational records linked.',
      }
    );
  }

  /**
   * Hard Delete User (ONLY permitted if totalRecords === 0)
   */
  public async deleteUser(id: string): Promise<boolean> {
    const user = await authRepository.findUserById(id);
    if (!user) return false;

    // Remove from authRepository private map using updateUser/reflection or session cleanup
    await authRepository.invalidateAllUserSessions(id);
    this.historicalRecordsMap.delete(id);

    // Remove from internal users list in authRepository
    const all = await authRepository.getAllUsers();
    // In memory delete
    const internalMap = (authRepository as any).users as Map<string, UserAccount>;
    if (internalMap) {
      internalMap.delete(id);
    }
    return true;
  }

  /**
   * Count active admins in a school or globally
   */
  public async countActiveAdmins(schoolId?: string, roleCode?: UserRoleCode): Promise<number> {
    const allUsers = await authRepository.getAllUsers();
    return allUsers.filter((u) => {
      if (!u.isActive) return false;
      if (roleCode && u.roleCode !== roleCode) return false;
      if (!roleCode && u.roleCode !== 'SCHOOL_ADMIN' && u.roleCode !== 'SUPER_ADMIN') return false;
      if (schoolId && u.schoolId !== schoolId && u.roleCode !== 'SUPER_ADMIN') return false;
      return true;
    }).length;
  }

  /**
   * Audit Logging & Activity Stream (PRD Section 51)
   */
  public logActivity(item: Omit<UserActivityItem, 'id' | 'timestamp'>): UserActivityItem {
    const log: UserActivityItem = {
      ...item,
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    this.activityLogs.unshift(log);
    if (this.activityLogs.length > 500) {
      this.activityLogs.pop();
    }

    // Also mirror to AuthRepository audit logger
    authRepository.createAuditLog({
      userId: item.targetUserId,
      eventType: item.action as any,
      description: item.description,
      ipAddress: item.ipAddress,
      userAgent: item.userAgent,
      status: 'SUCCESS',
      metadata: item.details,
    });

    return log;
  }

  /**
   * Get User Activity Stream
   */
  public getUserActivity(userId: string, limit = 50): UserActivityItem[] {
    return this.activityLogs
      .filter((act) => act.targetUserId === userId || act.performedBy.id === userId)
      .slice(0, limit);
  }

  /**
   * Get Aggregated User Statistics
   */
  public async getUserStats(scopedSchoolId?: string): Promise<UserStatsResponse> {
    const allUsers = await authRepository.getAllUsers();
    const filtered = scopedSchoolId && scopedSchoolId !== 'sch-all'
      ? allUsers.filter((u) => u.schoolId === scopedSchoolId || u.roleCode === 'SUPER_ADMIN')
      : allUsers;

    const totalUsers = filtered.length;
    const activeUsers = filtered.filter((u) => u.isActive).length;
    const inactiveUsers = totalUsers - activeUsers;

    const byRole: Record<UserRoleCode, number> = {
      SUPER_ADMIN: 0,
      SCHOOL_ADMIN: 0,
      CLASS_TEACHER: 0,
      SUBJECT_TEACHER: 0,
      STUDENT: 0,
      PARENT: 0,
    };

    filtered.forEach((u) => {
      if (byRole[u.roleCode] !== undefined) {
        byRole[u.roleCode]++;
      }
    });

    const bySchool = Array.from(this.schools.values()).map((school) => {
      const schoolUsers = allUsers.filter((u) => u.schoolId === school.id);
      return {
        schoolId: school.id,
        schoolName: school.name,
        userCount: schoolUsers.length,
        activeCount: schoolUsers.filter((u) => u.isActive).length,
      };
    });

    const recentlyJoined = filtered
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((u) => this.toUserSummary(u));

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      byRole,
      bySchool,
      recentlyJoined,
    };
  }
}

export const userRepository = UserRepository.getInstance();
