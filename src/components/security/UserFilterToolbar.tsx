import React from 'react';
import { Search } from 'lucide-react';
import {
  USER_MFA_FILTER_OPTIONS,
  USER_STATUS_FILTER_OPTIONS,
  type UserMfaFilter,
  type UserStatusFilter,
} from '../../data/userManagement';

interface UserFilterToolbarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  statusFilter: UserStatusFilter;
  onStatusFilterChange: (value: UserStatusFilter) => void;
  mfaFilter: UserMfaFilter;
  onMfaFilterChange: (value: UserMfaFilter) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (value: string) => void;
  departmentOptions: { value: string; label: string }[];
}

const selectClass =
  'px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500';

// 用户账号筛选工具栏：关键字搜索与账号状态、MFA、部门筛选真实联动列表
export const UserFilterToolbar: React.FC<UserFilterToolbarProps> = ({
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusFilterChange,
  mfaFilter,
  onMfaFilterChange,
  departmentFilter,
  onDepartmentFilterChange,
  departmentOptions,
}) => {
  return (
    <div className="p-4 border-b border-slate-800 flex flex-wrap items-center gap-3 text-xs">
      <div className="relative w-72">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          placeholder="搜索用户名、姓名、部门、角色或邮箱..."
          className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>
      <select
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value as UserStatusFilter)}
        className={selectClass}
        aria-label="账号状态筛选"
      >
        {USER_STATUS_FILTER_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select
        value={mfaFilter}
        onChange={(e) => onMfaFilterChange(e.target.value as UserMfaFilter)}
        className={selectClass}
        aria-label="MFA 筛选"
      >
        {USER_MFA_FILTER_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select
        value={departmentFilter}
        onChange={(e) => onDepartmentFilterChange(e.target.value)}
        className={selectClass}
        aria-label="部门筛选"
      >
        {departmentOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};
