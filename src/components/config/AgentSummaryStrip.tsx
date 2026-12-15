import React from 'react';
import type { AgentSummary } from '../../data/agentManager';

interface AgentSummaryStripProps {
  summary: AgentSummary;
}

// 探针筛选汇总条：状态分布、在线率、平均 CPU、内存合计与采集器类型分布，
// 全部由筛选后列表实时计算
export const AgentSummaryStrip: React.FC<AgentSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后探针</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">在线</span>
        <strong className="text-emerald-400 text-sm">{summary.online}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">响应稍缓</span>
        <strong className="text-amber-400 text-sm">{summary.degraded}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">离线</span>
        <strong className="text-rose-400 text-sm">{summary.offline}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">在线率</span>
        <strong className="text-emerald-300 text-sm">{summary.onlineRate}%</strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">平均 CPU</span>
        <strong className="text-cyan-300 text-sm">{summary.avgCpuUsage}%</strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">内存合计</span>
        <strong className="text-cyan-300 text-sm">
          {summary.totalMemMB.toLocaleString('en-US')}
        </strong>
        <span className="text-slate-500">MB</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex flex-wrap items-center gap-1.5">
        {summary.byType.map((entry) => (
          <span
            key={entry.type}
            className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
          >
            {entry.type}
            <strong className="text-cyan-400 ml-1">{entry.count}</strong>
          </span>
        ))}
      </span>
    </div>
  );
};
