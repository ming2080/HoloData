import React from 'react';
import type { DoneWorkOrderSummary } from '../../data/doneWorkOrders';

interface DoneWorkOrderSummaryBarProps {
  summary: DoneWorkOrderSummary;
}

const STATUS_ORDER = ['已完成', '待验证', '待实施', '待审批', '待分析'] as const;
const PRIORITY_ORDER = ['高', '中', '低'] as const;

/** 已办工单汇总条：数值全部来自筛选后的工单列表，搜索 / 筛选变化时随之联动。 */
export const DoneWorkOrderSummaryBar: React.FC<DoneWorkOrderSummaryBarProps> = ({ summary }) => {
  return (
    <div className="px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-sans">
      <span className="text-slate-400">筛选结果 <span className="text-cyan-400 font-bold font-mono">{summary.total}</span> 条</span>
      <span className="text-slate-600">|</span>
      <span className="text-slate-400">状态：</span>
      {STATUS_ORDER.map((st) => (
        <span key={st} className="text-slate-300">
          {st} <span className="text-slate-100 font-bold font-mono">{summary.byStatus[st] ?? 0}</span>
        </span>
      ))}
      <span className="text-slate-600">|</span>
      <span className="text-slate-400">优先级：</span>
      {PRIORITY_ORDER.map((pr) => (
        <span key={pr} className="text-slate-300">
          {pr} <span className="text-slate-100 font-bold font-mono">{summary.byPriority[pr] ?? 0}</span>
        </span>
      ))}
    </div>
  );
};
