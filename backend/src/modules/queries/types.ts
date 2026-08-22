/**
 * @file General Queries Type Definitions
 * @module @school-diary/backend/modules/queries/types
 * @description Type definitions for Queries management system (PRD Sections 37, 39, 40, 41, 45, 51, 85).
 */

export type QueryCategory = 'academic' | 'administrative' | 'technical' | 'financial' | 'other';
export type QueryPriority = 'low' | 'medium' | 'high';
export type QueryStatus = 'submitted' | 'assigned' | 'in_progress' | 'responded' | 'resolved' | 'closed';

export interface QueryAttachment {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface Query {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  category: QueryCategory;
  priority: QueryPriority;
  status: QueryStatus;
  submitterId: string;
  submitterName: string;
  submitterRole: string;
  submitterEmail?: string;
  assigneeId?: string;
  assigneeName?: string;
  assigneeRole?: string;
  department?: string;
  attachments?: QueryAttachment[];
  tags?: string[];
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedById?: string;
  resolvedByName?: string;
  closedAt?: string;
  closedById?: string;
  responseCount?: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface QueryResponse {
  id: string;
  queryId: string;
  responderId: string;
  responderName: string;
  responderRole: string;
  responderAvatar?: string;
  message: string;
  attachments?: QueryAttachment[];
  isStaffResponse: boolean;
  createdAt: string;
}

export interface CreateQueryDTO {
  title: string;
  description: string;
  category: QueryCategory;
  priority: QueryPriority;
  department?: string;
  tags?: string[];
  attachments?: QueryAttachment[];
}

export interface AssignQueryDTO {
  assigneeId: string;
  department?: string;
}

export interface RespondQueryDTO {
  message: string;
  attachments?: QueryAttachment[];
}

export interface UpdateQueryStatusDTO {
  status: QueryStatus;
  resolutionNotes?: string;
}

export interface QueryFilterQuery {
  status?: string;
  category?: string;
  priority?: string;
  submitterId?: string;
  assigneeId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'priority' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface QueryStats {
  total: number;
  submitted: number;
  assigned: number;
  inProgress: number;
  responded: number;
  resolved: number;
  closed: number;
  byCategory: Record<QueryCategory, number>;
  byPriority: Record<QueryPriority, number>;
}

export interface PaginatedQueriesResponse {
  queries: Query[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  stats: QueryStats;
}
