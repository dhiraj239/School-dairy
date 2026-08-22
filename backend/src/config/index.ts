/**
 * @file Backend Environment & App Configuration
 * @module @school-diary/backend/config
 */

import dotenv from 'dotenv';
dotenv.config();

export interface AppConfig {
  env: string;
  isProduction: boolean;
  port: number;
  appName: string;
  appUrl: string;
  apiBaseUrl: string;
  corsOrigin: string;
  database: {
    url?: string;
    host: string;
    port: number;
    name: string;
    user: string;
    password?: string;
    poolMin: number;
    poolMax: number;
    ssl: boolean;
  };
  jwt: {
    secret: string;
    expiration: string;
    refreshSecret: string;
    refreshExpiration: string;
    saltRounds: number;
  };
  uploads: {
    driver: 'local' | 's3';
    localPath: string;
    maxSizeBytes: number;
    allowedMimeTypes: string[];
  };
}

export const config: AppConfig = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parseInt(process.env.PORT || '3000', 10),
  appName: process.env.APP_NAME || 'School Diary',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  apiBaseUrl: process.env.API_BASE_URL || '/api/v1',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    name: process.env.DATABASE_NAME || 'school_diary_db',
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || '',
    poolMin: parseInt(process.env.DATABASE_POOL_MIN || '2', 10),
    poolMax: parseInt(process.env.DATABASE_POOL_MAX || '10', 10),
    ssl: process.env.NODE_ENV === 'production',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-super-secret-key-change-in-prod-2026',
    expiration: process.env.JWT_EXPIRATION || '1d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-super-refresh-key-change-in-prod',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
    saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS || '12', 10),
  },
  uploads: {
    driver: (process.env.UPLOAD_DRIVER as 'local' | 's3') || 'local',
    localPath: process.env.UPLOAD_LOCAL_PATH || './uploads',
    maxSizeBytes: (parseInt(process.env.MAX_FILE_SIZE_MB || '15', 10)) * 1024 * 1024,
    allowedMimeTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp,application/pdf').split(','),
  },
};
