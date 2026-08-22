/**
 * @file Search Service (Frontend API Client)
 * @module @school-diary/frontend/services/searchService
 */

export interface SearchResult {
  id: string;
  entityType: string;
  title: string;
  subtitle?: string;
  description?: string;
  date?: string;
  url?: string;
  relevanceScore: number;
  metadata?: Record<string, any>;
}

class SearchService {
  public async search(query: string, types?: string[]): Promise<SearchResult[]> {
    try {
      const q = new URLSearchParams();
      q.append('q', query);
      if (types && types.length > 0) {
        q.append('types', types.join(','));
      }
      const res = await fetch(`/api/v1/search?${q.toString()}`);
      const json = await res.json();
      if (json.success) {
        return json.data || [];
      }
      return [];
    } catch (e) {
      console.error('[SearchService] Failed to execute search', e);
      return [];
    }
  }
}

export const searchService = new SearchService();
