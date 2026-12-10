import React from 'react';
import type { KnowledgeSummary } from '../../data/knowledgeList';

interface KnowledgeSummaryStripProps {
  summary: KnowledgeSummary;
}

// 知识库筛选汇总条：风险等级分布、各类型条数与附文档条数，全部由筛选后列表实时计算
export const KnowledgeSummaryStrip: React.FC<KnowledgeSummaryStripProps> = ({
  summary,
}) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后条目</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">高风险</span>
        <strong className="text-rose-400 text-sm">{summary.highRisk}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">中风险</span>
        <strong className="text-amber-400 text-sm">{summary.mediumRisk}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">低风险</span>
        <strong className="text-emerald-400 text-sm">{summary.lowRisk}</strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">附文档</span>
        <strong className="text-cyan-300 text-sm">{summary.withDocument}</strong>
        <span className="text-slate-500">条</span>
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
