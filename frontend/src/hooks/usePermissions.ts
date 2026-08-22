/**
 * @file usePermissions React Hook
 * @module @school-diary/frontend/hooks/usePermissions
 * @description Provides reactive permission checks, role verification, and ward/section authorization helpers.
 */

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../store/authStore.js';
import { UserRoleCode } from '../types/auth.js';
import { rbacClient } from '../services/rbacService.js';
import { UserEffectivePermissions } from '../types/rbac.js';

export function usePermissions() {
  const { user, tokens, isAuthenticated } = useAuth();
  const [effectivePermissions, setEffectivePermissions] = useState<UserEffectivePermissions | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthenticated || !tokens?.accessToken) {
      setEffectivePermissions(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    rbacClient
      .getUserEffectivePermissions(tokens.accessToken)
      .then((data) => {
        if (isMounted) {
          setEffectivePermissions(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, tokens?.accessToken, user?.roleCode, user?.id]);

  const permissionsSet = useMemo(() => {
    return new Set(effectivePermissions?.permissions || []);
  }, [effectivePermissions]);

  /**
   * Check if user has a specific permission
   */
  const can = (permissionCode: string): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN') return true;
    return permissionsSet.has(permissionCode);
  };

  /**
   * Check if user has any of the given permissions
   */
  const canAny = (permissionCodes: string[]): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN') return true;
    return permissionCodes.some((code) => permissionsSet.has(code));
  };

  /**
   * Check if user has all of the given permissions
   */
  const canAll = (permissionCodes: string[]): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN') return true;
    return permissionCodes.every((code) => permissionsSet.has(code));
  };

  /**
   * Check if user has one of the specified roles
   */
  const hasRole = (...allowedRoles: UserRoleCode[]): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN') return true;
    return allowedRoles.includes(user.roleCode);
  };

  /**
   * Check if user is authorized to access a given student's records
   */
  const canAccessStudent = (studentId: string): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'SCHOOL_ADMIN') return true;
    if (user.roleCode === 'STUDENT') return user.id === studentId;
    if (user.roleCode === 'PARENT') {
      return (effectivePermissions?.accessibleWards || []).includes(studentId);
    }
    // Teachers have class-level access handled separately
    return true;
  };

  /**
   * Check if user is assigned to teach or coordinate a section
   */
  const canAccessSection = (sectionId: string): boolean => {
    if (!user) return false;
    if (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'SCHOOL_ADMIN') return true;
    if (user.roleCode === 'CLASS_TEACHER' || user.roleCode === 'SUBJECT_TEACHER') {
      return (effectivePermissions?.assignedSections || []).includes(sectionId);
    }
    return false;
  };

  return {
    user,
    roleCode: user?.roleCode,
    effectivePermissions,
    permissions: effectivePermissions?.permissions || [],
    isLoading,
    can,
    canAny,
    canAll,
    hasRole,
    canAccessStudent,
    canAccessSection,
  };
}
