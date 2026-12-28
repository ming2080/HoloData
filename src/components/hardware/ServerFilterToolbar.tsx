import React from 'react';
import { Search } from 'lucide-react';
import {
  SERVER_LOAD_FILTER_OPTIONS,
  SERVER_ROLE_FILTER_OPTIONS,
  SERVER_STATUS_FILTER_OPTIONS,
} from '../../data/serverMonitor';
import type { ServerLoadFilter, ServerRoleFilter, ServerStatusFilter } from '../../types';

interface ServerFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  roleFilter: ServerRoleFilter;
  onRoleChange: (value: ServerRoleFilter) => void;
  statusFilter: ServerStatusFilter;
  onStatusChange: (value: ServerStatusFilter) => void;
  rackFilter: string;
  onRackChange: (value: string) => void;
  rackOptions: { value: string; label: string }[];
  loadFilter: ServerLoadFilter;
  onLoadChange: (value: ServerLoadFilter) => void;
}

const selectClassName =
  'bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500';

// 物理服务器监控页筛选栏：搜索与角色、状态、机柜、CPU 负载档位筛选，
// 选项口径由数据模块统一提供，机柜选项由当前服务器列表推导
export const ServerFilterToolbar: React.FC<ServerFilterToolbarProps> = ({
  searchTerm,
  onSearchChange,
  roleFilter,
  onRoleChange,
  statusFilter,
  onStatusChange,
  rackFilter,
  onRackChange,
  rackOptions,
  loadFilter,
  onLoadChange,
}) => (
  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
    <div className="relative flex-1 max-w-sm">
      <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="搜索主机名、物理机 IP (如 10.120)、机架号..."
        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
      />
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">角色类型:</span>
        <select
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value as ServerRoleFilter)}
          className={selectClassName}
        >
          {SERVER_ROLE_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">硬件状态:</span>
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as ServerStatusFilter)}
          className={selectClassName}
        >
          {SERVER_STATUS_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">所在机柜:</span>
        <select value={rackFilter} onChange={(e) => onRackChange(e.target.value)} className={selectClassName}>
          {rackOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">CPU 负载:</span>
        <select
          value={loadFilter}
          onChange={(e) => onLoadChange(e.target.value as ServerLoadFilter)}
          className={selectClassName}
        >
          {SERVER_LOAD_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  </div>
);
