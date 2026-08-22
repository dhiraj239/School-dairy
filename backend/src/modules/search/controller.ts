/**
 * @file Search Controller
 * @module @school-diary/backend/modules/search/controller
 */

import { Request, Response, NextFunction } from 'express';
import { searchService } from './service.js';
import { SearchEntityType } from './types.js';

class SearchController {
  public async searchEntities(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = (req as any).user || { role: 'SCHOOL_ADMIN', id: 'usr-admin-01', name: 'Dr. Rajesh Sharma' };
      const { q, types } = req.query;

      const queryStr = (q as string) || '';
      let entityTypes: SearchEntityType[] | undefined = undefined;

      if (types && typeof types === 'string') {
        entityTypes = types.split(',') as SearchEntityType[];
      }

      const results = await searchService.executeSearch(queryStr, entityTypes, user);

      res.json({
        success: true,
        statusCode: 200,
        data: results,
        meta: {
          query: queryStr,
          total: results.length,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const searchController = new SearchController();
