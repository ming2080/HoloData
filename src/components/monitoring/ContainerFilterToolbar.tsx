import React from 'react';
import { Search } from 'lucide-react';
import type { ContainerCpuFilter } from '../../types';
import { CONTAINER_CPU_FILTER_OPTIONS } from '../../data/containerMonitor';

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  namespace: string;
  namespaceOptions: { value: string; label: string }[];
  onNamespaceChange: (value: string) => void;
  cpu: ContainerCpuFilter;
  onCpuChange: (value: ContainerCpuFilter) => void;
}

const selectClass = 'w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500';

// 容器筛选工具栏：搜索（名称/ID/命名空间/IP/镜像）+ 命名空间 + CPU 负载档位
export const ContainerFilterToolbar: React.FC<Props> = ({
  searchTerm, onSearchChange, namespace, namespaceOptions, onNamespaceChange, cpu, onCpuChange,
}) => (
  <div className="space-y-2">
    <div className="relative">
      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
      <input
        type="text"
        placeholder="搜索名称 / ID / IP / 镜像"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
      />
    </div>
    <select aria-label="命名空间筛选" value={namespace} onChange={(e) => onNamespaceChange(e.target.value)} className={selectClass}>
      {namespaceOptions.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
    <select aria-label="CPU 负载筛选" value={cpu} onChange={(e) => onCpuChange(e.target.value as ContainerCpuFilter)} className={selectClass}>
      {CONTAINER_CPU_FILTER_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </div>
);
