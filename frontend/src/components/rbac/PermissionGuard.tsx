/**
 * @file PermissionGuard Component
 * @module @school-diary/frontend/components/rbac/PermissionGuard
 * @description Declaratively protects child components based on user permission codes.
 */

import React from 'react';
import { usePermissions } from '../../hooks/usePermissions.js';

interface PermissionGuardProps {
  permission: string | string[];
  requireAll?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  requireAll = false,
  children,
  fallback = null,
}) => {
  const { can, canAll, canAny } = usePermissions();

  const isAllowed = Array.isArray(permission)
    ? requireAll
      ? canAll(permission)
      : canAny(permission)
    : can(permission);

  if (!isAllowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
