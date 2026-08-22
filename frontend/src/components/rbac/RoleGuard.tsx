/**
 * @file RoleGuard Component
 * @module @school-diary/frontend/components/rbac/RoleGuard
 * @description Declaratively renders children only if the authenticated user has one of the allowed roles.
 */

import React from 'react';
import { useAuth } from '../../store/authStore.js';
import { UserRoleCode } from '../../types/auth.js';

interface RoleGuardProps {
  roles: UserRoleCode | UserRoleCode[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ roles, children, fallback = null }) => {
  const { user } = useAuth();

  if (!user) {
    return <>{fallback}</>;
  }

  // Super Admin bypass
  if (user.roleCode === 'SUPER_ADMIN') {
    return <>{children}</>;
  }

  const allowedList = Array.isArray(roles) ? roles : [roles];
  if (!allowedList.includes(user.roleCode)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
