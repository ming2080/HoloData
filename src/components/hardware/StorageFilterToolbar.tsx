import React from 'react';
import { Search } from 'lucide-react';
import { STORAGE_STATUS_OPTIONS, STORAGE_TYPE_OPTIONS } from '../../data/storageMonitor';
import type { StorageStatusFilter, StorageTypeFilter } from '../../types';

interface StorageFilterToolbarProps {
  keyword: string;
  status: StorageStatusFilter;
  type: StorageTypeFilter;
  filteredCount: number;
  totalCount: number;
  onKeywordChange: (value: string) => void;
  onStatusChange: (value: StorageStatusFilter) => void;
  onTypeChange: (value: StorageTypeFilter) => void;
  onReset: () => void;
}

// 存储监控页筛选条：关键字搜索与状态、类型筛选，右侧回显筛选后池数
export const StorageFilterToolbar: React.FC<StorageFilterToolbarProps> = ({
  keyword,
  status,
  type,
  filteredCount,
  totalCount,
  onKeywordChange,
  onStatusChange,
  onTypeChange,
  onReset,
}) => {
  const selectClass =
    'px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 outline-none focus:border-cyan-500';
  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-3">
      <div className="relative flex-1 min-w-52">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          placeholder="搜索存储池编号、名称、厂商或 RAID 架构"
          className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-cyan-500"
        />
      </div>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as StorageStatusFilter)}
        className={selectClass}
        aria-label="按状态筛选"
      >
        {STORAGE_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value as StorageTypeFilter)}
        className={selectClass}
        aria-label="按类型筛选"
      >
        {STORAGE_TYPE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        onClick={onReset}
        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
      >
        重置筛选
      </button>
      <span className="text-xs font-mono text-slate-400 whitespace-nowrap">
        筛选后 <strong className="text-cyan-400">{filteredCount}</strong> / {totalCount} 套存储池
      </span>
    </div>
  );
};
