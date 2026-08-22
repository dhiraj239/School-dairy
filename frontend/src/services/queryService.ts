/**
 * @file General Queries API Service Client
 * @module @school-diary/frontend/services/queryService
 * @description Typed API client for managing queries, threads, assignments, and resolution.
 */

import {
  Query,
  QueryResponse,
  CreateQueryDTO,
  AssignQueryDTO,
  RespondQueryDTO,
  UpdateQueryStatusDTO,
  QueryFilterQuery,
  QueryStats,
} from '../../../backend/src/modules/queries/types.js';

const API_URL = '/api/v1/queries';

export interface GetQueriesResponse {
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

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  roleCode: string;
  roleName: string;
  schoolName: string;
}

export class QueryService {
  private static getHeaders(): Record<string, string> {
    const token = localStorage.getItem('sd_access_token') || '';
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  /**
   * Fetch list of queries with filtering, search, and pagination
   */
  public static async getQueries(filters?: QueryFilterQuery): Promise<GetQueriesResponse> {
    const cleanParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          cleanParams.append(key, String(value));
        }
      });
    }

    const queryStr = cleanParams.toString() ? `?${cleanParams.toString()}` : '';
    const response = await fetch(`${API_URL}${queryStr}`, {
      headers: this.getHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to fetch queries');
    }

    return {
      queries: data.data || [],
      pagination: data.pagination || { total: 0, page: 1, limit: 20, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      stats: data.stats || {
        total: 0,
        submitted: 0,
        assigned: 0,
        inProgress: 0,
        responded: 0,
        resolved: 0,
        closed: 0,
        byCategory: { academic: 0, administrative: 0, technical: 0, financial: 0, other: 0 },
        byPriority: { low: 0, medium: 0, high: 0 },
      },
    };
  }

  /**
   * Fetch assignable staff list (teachers, school admins)
   */
  public static async getAssignableStaff(): Promise<StaffMember[]> {
    const response = await fetch(`${API_URL}/staff-list`, {
      headers: this.getHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to fetch staff list');
    }

    return data.data || [];
  }

  /**
   * Fetch single query with full response thread
   */
  public static async getQueryById(id: string): Promise<{ query: Query; responses: QueryResponse[] }> {
    const response = await fetch(`${API_URL}/${id}`, {
      headers: this.getHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to fetch query details');
    }

    return data.data;
  }

  /**
   * Create a new query
   */
  public static async createQuery(dto: CreateQueryDTO): Promise<Query> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to submit query');
    }

    return data.data;
  }

  /**
   * Assign query to a staff member
   */
  public static async assignQuery(queryId: string, dto: AssignQueryDTO): Promise<Query> {
    const response = await fetch(`${API_URL}/${queryId}/assign`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to assign query');
    }

    return data.data;
  }

  /**
   * Respond to query
   */
  public static async respondToQuery(queryId: string, dto: RespondQueryDTO): Promise<QueryResponse> {
    const response = await fetch(`${API_URL}/${queryId}/responses`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to post response');
    }

    return data.data;
  }

  /**
   * Update query status (Resolve, Close, In Progress)
   */
  public static async updateStatus(queryId: string, dto: UpdateQueryStatusDTO): Promise<Query> {
    const response = await fetch(`${API_URL}/${queryId}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(dto),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to update query status');
    }

    return data.data;
  }

  /**
   * Delete query (Admin only)
   */
  public static async deleteQuery(queryId: string): Promise<void> {
    const response = await fetch(`${API_URL}/${queryId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Failed to delete query');
    }
  }
}
