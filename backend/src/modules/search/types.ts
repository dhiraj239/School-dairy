/**
 * @file Search Module Types
 * @module @school-diary/backend/modules/search/types
 */

export type SearchEntityType =
  | 'STUDENT'
  | 'TEACHER'
  | 'CLASS'
  | 'SUBJECT'
  | 'ASSIGNMENT'
  | 'NOTE'
  | 'EVENT'
  | 'ANNOUNCEMENT'
  | 'QUERY'
  | 'EXAMINATION'
  | 'RESULT'
  | 'CERTIFICATE';

export interface SearchResultItem {
  id: string;
  entityType: SearchEntityType;
  title: string;
  subtitle?: string;
  description?: string;
  date?: string;
  url?: string;
  relevanceScore: number;
  metadata?: Record<string, any>;
}

export interface SearchQueryParams {
  query: string;
  entityTypes?: SearchEntityType[];
  limit?: number;
  offset?: number;
}
