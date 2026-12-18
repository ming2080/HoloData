import React from 'react';
import { Plus, Search } from 'lucide-react';
import {
  ROLE_DATA_SCOPE_OPTIONS,
  ROLE_STATUS_OPTIONS,
  type RoleScopeFilter,
  type RoleStatusFilter,
} from '../../data/roleManagement';

interface RoleFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: RoleStatusFilter;
  onStatusChange: (value: RoleStatusFilter) => void;
  scopeFilter: RoleScopeFilter;
  onScopeChange: (value: RoleScopeFilter) => void;
  statusCounts: Record<string, number>;
  scopeCounts: Record<string, number>;
  onAdd: () => void;
  onBatchDelete: () => void;
}

// 角色管理筛选工具栏：名称/编码搜索与状态、数据权限范围下拉组合筛选，
// 下拉选项条数由当前角色清单实时推导，增删改后随之更新
export const RoleFilterToolbar: React.FC<RoleFilterToolbarProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  scopeFilter,
  onScopeChange,
  statusCounts,
  scopeCounts,
  onAdd,
  onBatchDelete,
}) => {
  return (
    <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[320px]">
        <div className="relative w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="请输入角色名称或编码"
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as RoleStatusFilter)}
          className="px-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
        >
          {ROLE_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}（{statusCounts[option.value] ?? 0}）
            </option>
          ))}
        </select>

        <select
          value={scopeFilter}
          onChange={(e) => onScopeChange(e.target.value as RoleScopeFilter)}
          className="px-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
        >
          <option value="ALL">全部数据权限范围（{scopeCounts.ALL ?? 0}）</option>
          {ROLE_DATA_SCOPE_OPTIONS.map((scope) => (
            <option key={scope} value={scope}>
              {scope}（{scopeCounts[scope] ?? 0}）
            </option>
          ))}
        </select>

        <button
          onClick={() => onSearchChange(searchTerm)}
          className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-sm shadow-cyan-900/30 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          搜索
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onAdd}
          className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-sm shadow-cyan-950/50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          新增角色
        </button>
        <button
          onClick={onBatchDelete}
          className="px-4 py-1.5 bg-rose-900/80 hover:bg-rose-800 text-white rounded-lg font-semibold transition-colors shadow-sm cursor-pointer border border-rose-700"
        >
          批量删除
        </button>
      </div>
    </div>
  );
};
