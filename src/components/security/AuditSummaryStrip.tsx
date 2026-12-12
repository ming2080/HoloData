import React from 'react';
import type { AuditSummary } from '../../data/auditLogs';

interface AuditSummaryStripProps {
  summary: AuditSummary;
}

// 审计日志筛选汇总条：结果分布、成功率、操作人与源 IP 去重数、各动作类型条数，
// 全部由筛选后列表实时计算
export const AuditSummaryStrip: React.FC<AuditSummaryStripProps> = ({
  summary,
}) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后流水</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">成功</span>
        <strong className="text-emerald-400 text-sm">{summary.success}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">失败</span>
        <strong className="text-amber-400 text-sm">{summary.failed}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">拒绝</span>
        <strong className="text-rose-400 text-sm">{summary.denied}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">成功率</span>
        <strong className="text-emerald-300 text-sm">
          {summary.successRate}%
        </strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">操作人</span>
        <strong className="text-cyan-300 text-sm">
          {summary.operatorCount}
        </strong>
        <span className="text-slate-500">人</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">源 IP</span>
        <strong className="text-cyan-300 text-sm">
          {summary.sourceIpCount}
        </strong>
        <span className="text-slate-500">个</span>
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
