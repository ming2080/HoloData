import React from 'react';
import type { ContainerSummary } from '../../types';

interface Props { summary: ContainerSummary; }

// 容器筛选汇总条：全部由筛选后容器列表实时计算
export const ContainerSummaryStrip: React.FC<Props> = ({ summary }) => (
  <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
    <span>筛选后容器 <strong className="text-cyan-400 text-sm">{summary.total}</strong> 个</span>
    <span className="text-slate-700">|</span>
    <span>涉及命名空间 <strong className="text-cyan-300 text-sm">{summary.namespaceTotal}</strong> 个</span>
    <span>平均 CPU <strong className="text-cyan-300 text-sm">{summary.avgCpuUsage}%</strong></span>
    <span>高负载 <strong className={summary.highLoad > 0 ? 'text-amber-400 text-sm' : 'text-emerald-400 text-sm'}>{summary.highLoad}</strong> 个</span>
    <span className="text-slate-700">|</span>
    <span>内存 <strong className="text-blue-300 text-sm">{summary.memUsedGB}G / {summary.memTotalGB}G（{summary.memUsageRate}%）</strong></span>
    <span>网络入/出 <strong className="text-emerald-400 text-sm">{summary.netInTotal}</strong> / <strong className="text-amber-400 text-sm">{summary.netOutTotal}</strong> MBPS</span>
    <span>磁盘使用率 <strong className="text-purple-300 text-sm">{summary.diskUsageRate}%</strong></span>
    <span>进程 运行/全部 <strong className="text-cyan-300 text-sm">{summary.runningProcTotal} / {summary.processTotal}</strong></span>
  </div>
);
