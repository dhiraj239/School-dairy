/**
 * @file General Queries Service
 * @module @school-diary/backend/modules/queries/service
 * @description Business logic, authorization enforcement, notification triggers, and audit trails for General Queries (PRD Section 37, 39, 45, 49, 51, 85, 88).
 */

import { queryRepository } from './repository.js';
import { CreateQueryDTO, AssignQueryDTO, RespondQueryDTO, UpdateQueryStatusDTO, QueryFilterQuery } from './types.js';
import { QueryValidator } from './validator.js';
import { userRepository } from '../users/repository.js';
import { notificationService } from '../notifications/service.js';

export class QueryService {
  /**
   * Get queries with authorization-aware filtering (Rule 8, Section 39)
   */
  async getQueries(user: any, filters: QueryFilterQuery = {}) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;

    const queryFilters: QueryFilterQuery = { ...filters };

    // Authorization filter enforcement (Rule 8)
    if (userRole === 'STUDENT' || userRole === 'PARENT') {
      // Students and parents can ONLY see their own queries
      queryFilters.submitterId = userId;
    } else if (userRole === 'CLASS_TEACHER' || userRole === 'SUBJECT_TEACHER') {
      // Teachers by default see queries assigned to them, unless they want all or created by them
      if (!queryFilters.assigneeId && !queryFilters.submitterId) {
        queryFilters.assigneeId = userId;
      }
    }
    // SCHOOL_ADMIN and SUPER_ADMIN have full visibility

    return queryRepository.findAll(queryFilters);
  }

  /**
   * Get query details by ID with authorization check
   */
  async getQueryById(id: string, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;

    const query = await queryRepository.findById(id);
    if (!query) {
      const error: any = new Error('Query not found');
      error.statusCode = 404;
      throw error;
    }

    // Authorization check
    if (userRole === 'STUDENT' || userRole === 'PARENT') {
      if (query.submitterId !== userId) {
        const error: any = new Error('Unauthorized access to this query record');
        error.statusCode = 403;
        throw error;
      }
    }

    const responses = await queryRepository.findResponsesByQueryId(id);
    return { query, responses };
  }

  /**
   * Submit a new Query
   */
  async createQuery(dto: any, user: any) {
    const validation = QueryValidator.validateCreate(dto);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || user.email || 'Anonymous User';
    const role = user.roleCode || user.role || 'STUDENT';
    const schoolId = user.schoolId || 'sch-oakridge-001';

    const newQuery = await queryRepository.create(validation.data, {
      id: userId,
      name: fullName,
      role: role,
      email: user.email,
      schoolId: schoolId,
    });

    // Notification Trigger (PRD Section 49 / Stage 13)
    try {
      await notificationService.sendNotification({
        userId: 'usr-admin-01', // Notify primary school administration
        schoolId: schoolId,
        type: 'QUERY_SUBMITTED',
        title: `New Query Submitted: ${newQuery.title}`,
        message: `${fullName} (${role}) has submitted a new ${newQuery.category} query with ${newQuery.priority} priority.`,
        actionUrl: `/queries/${newQuery.id}`,
      });
    } catch (notifErr) {
      console.warn('[Queries] Notification send failed:', notifErr);
    }

    // Audit Logging (PRD Section 51)
    userRepository.logActivity({
      action: 'QUERY_SUBMITTED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'user@oakridgeacademy.edu', role: role },
      targetUserId: userId,
      ipAddress: '127.0.0.1',
      userAgent: 'QueriesService/1.0',
      description: `Submitted query "${newQuery.title}" in category ${newQuery.category}`,
      details: { queryId: newQuery.id, priority: newQuery.priority, category: newQuery.category },
    });

    return newQuery;
  }

  /**
   * Assign query to a staff member
   */
  async assignQuery(queryId: string, body: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Admin';
    const schoolId = user.schoolId || 'sch-oakridge-001';

    if (userRole !== 'SUPER_ADMIN' && userRole !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Only administrators can assign or reassign queries');
      error.statusCode = 403;
      throw error;
    }

    const validation = QueryValidator.validateAssign(body);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const query = await queryRepository.findById(queryId);
    if (!query) {
      const error: any = new Error('Query not found');
      error.statusCode = 404;
      throw error;
    }

    const assignee = await userRepository.findUserById(validation.data.assigneeId);
    const assigneeName = assignee ? `${assignee.firstName} ${assignee.lastName}`.trim() : 'Staff Member';
    const assigneeRole = assignee ? assignee.roleCode : 'TEACHER';

    const updated = await queryRepository.update(queryId, {
      assigneeId: validation.data.assigneeId,
      assigneeName,
      assigneeRole,
      department: validation.data.department || query.department,
      status: query.status === 'submitted' ? 'assigned' : query.status,
    });

    // Notification Trigger
    try {
      await notificationService.sendNotification({
        userId: validation.data.assigneeId,
        schoolId: schoolId,
        type: 'QUERY_ASSIGNED',
        title: `Query Assigned: ${query.title}`,
        message: `You have been assigned query #${query.id} (${query.category}, ${query.priority} priority) by ${fullName}.`,
        actionUrl: `/queries/${query.id}`,
      });
    } catch (err) {
      console.warn('[Queries] Notification send failed:', err);
    }

    // Audit Log
    userRepository.logActivity({
      action: 'QUERY_ASSIGNED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: userRole },
      targetUserId: validation.data.assigneeId,
      ipAddress: '127.0.0.1',
      userAgent: 'QueriesService/1.0',
      description: `Assigned query "${query.title}" to ${assigneeName}`,
      details: { queryId, assigneeId: validation.data.assigneeId, assigneeName },
    });

    return updated;
  }

  /**
   * Respond to query
   */
  async respondToQuery(queryId: string, body: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'User';
    const schoolId = user.schoolId || 'sch-oakridge-001';

    const query = await queryRepository.findById(queryId);
    if (!query) {
      const error: any = new Error('Query not found');
      error.statusCode = 404;
      throw error;
    }

    // Authorization verification
    const isSubmitter = query.submitterId === userId;
    const isAssignee = query.assigneeId === userId;
    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';

    if (!isSubmitter && !isAssignee && !isAdmin) {
      const error: any = new Error('Unauthorized to respond to this query');
      error.statusCode = 403;
      throw error;
    }

    const validation = QueryValidator.validateRespond(body);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const isStaff = userRole !== 'STUDENT' && userRole !== 'PARENT';

    const response = await queryRepository.createResponse(
      queryId,
      {
        id: userId,
        name: fullName,
        role: userRole,
        avatarUrl: user.avatarUrl,
      },
      validation.data.message,
      validation.data.attachments,
      isStaff
    );

    // Dynamic status transition
    let newStatus = query.status;
    if (isStaff) {
      newStatus = 'responded';
    } else {
      if (query.status === 'responded' || query.status === 'assigned') {
        newStatus = 'in_progress';
      }
    }

    await queryRepository.update(queryId, { status: newStatus });

    // Notification Triggers
    try {
      if (isStaff) {
        // Notify Submitter
        await notificationService.sendNotification({
          userId: query.submitterId,
          schoolId: schoolId,
          type: 'QUERY_RESPONDED',
          title: `New Response on Query: ${query.title}`,
          message: `${fullName} (${userRole}) responded: "${validation.data.message.substring(0, 100)}..."`,
          actionUrl: `/queries/${query.id}`,
        });
      } else {
        // Notify Assignee or Admin
        const targetStaff = query.assigneeId || 'usr-admin-01';
        await notificationService.sendNotification({
          userId: targetStaff,
          schoolId: schoolId,
          type: 'QUERY_RESPONDED',
          title: `User Replied to Query: ${query.title}`,
          message: `${fullName} sent a reply on query #${query.id}.`,
          actionUrl: `/queries/${query.id}`,
        });
      }
    } catch (err) {
      console.warn('[Queries] Notification trigger failed:', err);
    }

    // Audit Trail
    userRepository.logActivity({
      action: 'QUERY_RESPONDED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'user@oakridgeacademy.edu', role: userRole },
      targetUserId: isStaff ? query.submitterId : (query.assigneeId || userId),
      ipAddress: '127.0.0.1',
      userAgent: 'QueriesService/1.0',
      description: `Posted response to query "${query.title}"`,
      details: { queryId, isStaffResponse: isStaff, newStatus },
    });

    return response;
  }

  /**
   * Update Query Status (Resolve, Close, Reopen)
   */
  async updateStatus(queryId: string, body: any, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'User';
    const schoolId = user.schoolId || 'sch-oakridge-001';

    const query = await queryRepository.findById(queryId);
    if (!query) {
      const error: any = new Error('Query not found');
      error.statusCode = 404;
      throw error;
    }

    const validation = QueryValidator.validateUpdateStatus(body, query.status, userRole);
    if (!validation.isValid || !validation.data) {
      const error: any = new Error(Object.values(validation.errors)[0] || 'Validation failed');
      error.statusCode = 400;
      error.errors = validation.errors;
      throw error;
    }

    const isSubmitter = query.submitterId === userId;
    const isAssignee = query.assigneeId === userId;
    const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'SCHOOL_ADMIN';

    if (!isSubmitter && !isAssignee && !isAdmin) {
      const error: any = new Error('Unauthorized to modify this query status');
      error.statusCode = 403;
      throw error;
    }

    const updates: any = { status: validation.data.status };

    if (validation.data.status === 'resolved') {
      updates.resolutionNotes = validation.data.resolutionNotes || query.resolutionNotes || 'Issue marked as resolved by staff.';
      updates.resolvedAt = new Date().toISOString();
      updates.resolvedById = userId;
      updates.resolvedByName = fullName;
    } else if (validation.data.status === 'closed') {
      updates.closedAt = new Date().toISOString();
      updates.closedById = userId;
    }

    const updatedQuery = await queryRepository.update(queryId, updates);

    // Notification Triggers
    try {
      if (validation.data.status === 'resolved' && query.submitterId !== userId) {
        await notificationService.sendNotification({
          userId: query.submitterId,
          schoolId: schoolId,
          type: 'QUERY_RESOLVED',
          title: `Query Resolved: ${query.title}`,
          message: `Your query has been marked as resolved by ${fullName}. Please review and close if satisfied.`,
          actionUrl: `/queries/${query.id}`,
        });
      } else if (validation.data.status === 'closed' && query.assigneeId && query.assigneeId !== userId) {
        await notificationService.sendNotification({
          userId: query.assigneeId,
          schoolId: schoolId,
          type: 'QUERY_CLOSED',
          title: `Query Closed: ${query.title}`,
          message: `Query #${query.id} has been closed by ${fullName}.`,
          actionUrl: `/queries/${query.id}`,
        });
      }
    } catch (err) {
      console.warn('[Queries] Notification trigger failed:', err);
    }

    // Audit Trail
    userRepository.logActivity({
      action: 'QUERY_STATUS_CHANGED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'user@oakridgeacademy.edu', role: userRole },
      targetUserId: query.submitterId,
      ipAddress: '127.0.0.1',
      userAgent: 'QueriesService/1.0',
      description: `Updated status of query "${query.title}" to ${validation.data.status}`,
      details: { queryId, oldStatus: query.status, newStatus: validation.data.status, resolutionNotes: updates.resolutionNotes },
    });

    return updatedQuery;
  }

  /**
   * Delete Query (Admin only)
   */
  async deleteQuery(queryId: string, user: any) {
    const userRole = user.roleCode || user.role;
    const userId = user.id || user.userId;
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Admin';

    if (userRole !== 'SUPER_ADMIN' && userRole !== 'SCHOOL_ADMIN') {
      const error: any = new Error('Only administrators can delete queries');
      error.statusCode = 403;
      throw error;
    }

    const query = await queryRepository.findById(queryId);
    if (!query) {
      const error: any = new Error('Query not found');
      error.statusCode = 404;
      throw error;
    }

    await queryRepository.delete(queryId);

    userRepository.logActivity({
      action: 'QUERY_DELETED',
      category: 'COMMUNICATION',
      performedBy: { id: userId, name: fullName, email: user.email || 'admin@oakridgeacademy.edu', role: userRole },
      targetUserId: query.submitterId,
      ipAddress: '127.0.0.1',
      userAgent: 'QueriesService/1.0',
      description: `Deleted query record "${query.title}"`,
      details: { queryId },
    });

    return { success: true };
  }

  /**
   * Get assignable staff list for assignment dropdown
   */
  async getAssignableStaff() {
    const paginated = await userRepository.findUsers({ limit: 100 });
    const staff = paginated.users
      .filter(u => u.roleCode === 'CLASS_TEACHER' || u.roleCode === 'SUBJECT_TEACHER' || u.roleCode === 'SCHOOL_ADMIN' || u.roleCode === 'SUPER_ADMIN')
      .map(u => ({
        id: u.id,
        name: u.fullName,
        email: u.email,
        roleCode: u.roleCode,
        roleName: u.roleName,
        schoolName: u.schoolName,
      }));

    return staff;
  }
}

export const queryService = new QueryService();
