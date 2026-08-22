/**
 * @file User Management Administrative Page
 * @module @school-diary/frontend/pages/admin/users
 * @description Admin page route displaying User Management Workbench (PRD Section 15).
 */

import React from 'react';
import { UserManagementWorkbench } from '../../features/users/UserManagementWorkbench.js';

export const UserManagementPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50">
      <UserManagementWorkbench />
    </div>
  );
};

export default UserManagementPage;
