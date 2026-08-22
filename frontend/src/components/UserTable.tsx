/**
 * @file User Management Data Table
 * @module @school-diary/frontend/components/UserTable
 * @description High-precision, accessible data table with multi-criteria filtering, sorting, pagination, and administrative action triggers (PRD Section 15).
 */

import React from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  MoreVertical,
  Edit2,
  Key,
  Shield,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
  Building,
  UserCheck,
  UserX,
  Database,
  Lock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { UserSummary, SchoolRecord, UserListFilterQuery } from '../types/user.js';
import { UserRoleCode } from '../types/auth.js';

interface UserTableProps {
  users: UserSummary[];
  schools: SchoolRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  filters: UserListFilterQuery;
  onFilterChange: (newFilters: Partial<UserListFilterQuery>) => void;
  onViewDetails: (user: UserSummary) => void;
  onEditUser: (user: UserSummary) => void;
  onResetPassword: (user: UserSummary) => void;
  onToggleStatus: (user: UserSummary) => void;
  onDeleteUser: (user: UserSummary) => void;
  isLoading: boolean;
}

const ROLE_BADGES: Record<UserRoleCode, { label: string; bg: string; text: string; border: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  SCHOOL_ADMIN: { label: 'School Admin', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  CLASS_TEACHER: { label: 'Class Teacher', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  SUBJECT_TEACHER: { label: 'Subject Teacher', bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  STUDENT: { label: 'Student', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  PARENT: { label: 'Parent', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
};

export const UserTable: React.FC<UserTableProps> = ({
  users,
  schools,
  pagination,
  filters,
  onFilterChange,
  onViewDetails,
  onEditUser,
  onResetPassword,
  onToggleStatus,
  onDeleteUser,
  isLoading,
}) => {
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);

  // Close dropdown menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSort = (field: 'name' | 'email' | 'role' | 'status' | 'createdAt' | 'lastLoginAt') => {
    const newOrder = filters.sortBy === field && filters.sortOrder === 'asc' ? 'desc' : 'asc';
    onFilterChange({ sortBy: field, sortOrder: newOrder, page: 1 });
  };

  const roleFilterTabs: Array<{ code: string; label: string }> = [
    { code: 'ALL', label: 'All Roles' },
    { code: 'SCHOOL_ADMIN', label: 'Admins' },
    { code: 'CLASS_TEACHER', label: 'Class Teachers' },
    { code: 'SUBJECT_TEACHER', label: 'Subject Teachers' },
    { code: 'STUDENT', label: 'Students' },
    { code: 'PARENT', label: 'Parents' },
  ];

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col">
      {/* Search & Filter Header Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-800 space-y-4 bg-slate-950/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="user-search-input"
              type="text"
              value={filters.search || ''}
              onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
              placeholder="Search by name, email, role, or phone..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800/90 text-white rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder:text-slate-500"
            />
          </div>

          {/* Filters: Status & School */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Status Selector */}
            <select
              id="user-status-filter"
              value={filters.status || 'ALL'}
              onChange={(e) => onFilterChange({ status: e.target.value as any, page: 1 })}
              className="px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Accounts</option>
              <option value="INACTIVE">Deactivated Accounts</option>
            </select>

            {/* School Selector */}
            <select
              id="user-school-filter"
              value={filters.schoolId || 'ALL'}
              onChange={(e) => onFilterChange({ schoolId: e.target.value, page: 1 })}
              className="px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="ALL">All Schools</option>
              {schools.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Role Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {roleFilterTabs.map((tab) => {
            const isSelected = (filters.role || 'ALL') === tab.code;
            return (
              <button
                key={tab.code}
                id={`role-filter-tab-${tab.code.toLowerCase()}`}
                type="button"
                onClick={() => onFilterChange({ role: tab.code, page: 1 })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto min-h-[350px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th
                className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-1.5">
                  <span>User Details</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('role')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Role</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-4">School</th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-4">Historical Records</th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('lastLoginAt')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Last Login</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-sm">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-slate-400">
                  <div className="inline-flex items-center gap-2 text-sm">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <span>Loading users from database...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center">
                      <Search className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-white text-sm">No users found</p>
                    <p className="text-xs text-slate-400 max-w-xs">
                      Try adjusting your search keywords, role filters, or status selection.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const roleBadge = ROLE_BADGES[user.roleCode] || {
                  label: user.roleCode,
                  bg: 'bg-slate-800',
                  text: 'text-slate-300',
                  border: 'border-slate-700',
                };
                const isMenuOpen = activeMenuId === user.id;

                return (
                  <tr
                    key={user.id}
                    id={`user-row-${user.id}`}
                    className="hover:bg-slate-800/50 transition-colors group"
                  >
                    {/* User Profile */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
                          alt={user.fullName}
                          className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 shrink-0 object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onViewDetails(user)}
                            className="font-bold text-white hover:text-blue-400 text-left truncate block transition-colors"
                          >
                            {user.fullName}
                          </button>
                          <p className="text-xs text-slate-400 truncate">{user.email}</p>
                          {user.phoneNumber && (
                            <p className="text-[11px] text-slate-500 truncate">{user.phoneNumber}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}
                      >
                        {roleBadge.label}
                      </span>
                    </td>

                    {/* School */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-300">
                        <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px]">{user.schoolName}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {user.isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                          Deactivated
                        </span>
                      )}
                    </td>

                    {/* Historical Records */}
                    <td className="py-3.5 px-4">
                      {user.hasHistoricalRecords ? (
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                            <Database className="w-3 h-3 text-indigo-400" />
                            {user.historicalRecordCount} records
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                          0 records (Purgeable)
                        </span>
                      )}
                    </td>

                    {/* Last Login */}
                    <td className="py-3.5 px-4 text-xs text-slate-400">
                      {user.lastLoginAt ? (
                        <div>
                          <p className="text-slate-200 font-medium">
                            {new Date(user.lastLoginAt).toLocaleDateString()}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {new Date(user.lastLoginAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Never logged in</span>
                      )}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-3.5 px-4 text-right relative">
                      <div className="inline-block text-left" onClick={(e) => e.stopPropagation()}>
                        <button
                          id={`user-action-trigger-${user.id}`}
                          type="button"
                          onClick={() => setActiveMenuId(isMenuOpen ? null : user.id)}
                          className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu */}
                        {isMenuOpen && (
                          <div
                            id={`user-action-menu-${user.id}`}
                            className="absolute right-4 top-10 w-48 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 py-1.5 z-30 divide-y divide-slate-700 text-left text-xs"
                          >
                            <div className="py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onViewDetails(user);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-slate-200 hover:bg-slate-700/60 flex items-center gap-2"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-400" />
                                <span>View Details & Audits</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onEditUser(user);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-slate-200 hover:bg-slate-700/60 flex items-center gap-2"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                                <span>Edit Profile & Role</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onResetPassword(user);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-slate-200 hover:bg-slate-700/60 flex items-center gap-2"
                              >
                                <Key className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Reset Password</span>
                              </button>
                            </div>

                            <div className="py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onToggleStatus(user);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-slate-200 hover:bg-slate-700/60 flex items-center gap-2"
                              >
                                {user.isActive ? (
                                  <>
                                    <UserX className="w-3.5 h-3.5 text-rose-400" />
                                    <span className="text-rose-400">Deactivate Account</span>
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400">Re-activate Account</span>
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteUser(user);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-rose-400 hover:bg-slate-700/60 flex items-center gap-2 font-medium"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete Account...</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className="text-white">{users.length}</strong> of{' '}
            <strong className="text-white">{pagination.total}</strong> total users
          </span>
          <div className="flex items-center gap-1">
            <span>Per page:</span>
            <select
              id="user-limit-select"
              value={pagination.limit}
              onChange={(e) => onFilterChange({ limit: parseInt(e.target.value, 10), page: 1 })}
              className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>

        {/* Page Navigators */}
        <div className="flex items-center gap-1">
          <button
            id="user-prev-page-btn"
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => onFilterChange({ page: pagination.page - 1 })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-medium transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <span className="px-3 py-1 font-semibold text-white bg-slate-800 border border-slate-700 rounded-lg">
            {pagination.page} / {pagination.totalPages || 1}
          </span>

          <button
            id="user-next-page-btn"
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onFilterChange({ page: pagination.page + 1 })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-medium transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
