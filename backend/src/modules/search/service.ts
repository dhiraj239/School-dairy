/**
 * @file Search Service
 * @module @school-diary/backend/modules/search/service
 */

import { searchRepository } from './repository.js';
import { SearchResultItem, SearchEntityType } from './types.js';

class SearchService {
  public async executeSearch(query: string, entityTypes?: SearchEntityType[], user?: any): Promise<SearchResultItem[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }
    return searchRepository.search(query, entityTypes, user);
  }
}

export const searchService = new SearchService();
