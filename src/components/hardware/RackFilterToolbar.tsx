import React from 'react';
import { Search } from 'lucide-react';
import {
  RACK_HEALTH_FILTER_OPTIONS,
  RACK_LOAD_FILTER_OPTIONS,
} from '../../data/datacenterRack';
import type { RackHealthFilter, RackLoadFilter } from '../../types';

interface RackFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  healthFilter: RackHealthFilter;
  onHealthChange: (value: RackHealthFilter) => void;
  loadFilter: RackLoadFilter;
  onLoadChange: (value: RackLoadFilter) => void;
}

const selectClassName =
  'bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500';

// 机房机架页筛选栏：搜索与机柜健康、配电负荷档位筛选，选项口径由数据模块统一提供
export const RackFilterToolbar: React.FC<RackFilterToolbarProps> = ({
  searchTerm,
  onSearchChange,
  healthFilter,
  onHealthChange,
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
        placeholder="搜索机柜编号、名称、区域或柜内主机名..."
        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
      />
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">机柜健康:</span>
        <select
          value={healthFilter}
          onChange={(e) => onHealthChange(e.target.value as RackHealthFilter)}
          className={selectClassName}
        >
          {RACK_HEALTH_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">配电负荷:</span>
        <select
          value={loadFilter}
          onChange={(e) => onLoadChange(e.target.value as RackLoadFilter)}
          className={selectClassName}
        >
          {RACK_LOAD_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  </div>
);
