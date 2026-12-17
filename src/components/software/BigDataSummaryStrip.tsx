import React from 'react';
import type { BigDataCoreSummary } from '../../types';

interface BigDataSummaryStripProps {
  summary: BigDataCoreSummary;
}

// 大数据基础组件筛选汇总条：状态分布、节点存活与高可用率、QPS 合计、
// GC 平均停顿，全部由筛选后组件列表实时计算
export const BigDataSummaryStrip: React.FC<BigDataSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后组件</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">健康</span>
        <strong className="text-emerald-400 text-sm">{summary.healthy}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">降级</span>
        <strong className="text-amber-400 text-sm">{summary.degraded}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">严重告警</span>
        <strong className="text-rose-400 text-sm">{summary.critical}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">已停止</span>
        <strong className="text-slate-400 text-sm">{summary.stopped}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">存活节点</span>
        <strong className="text-emerald-300 text-sm">
          {summary.activeNodes.toLocaleString('en-US')} / {summary.totalNodes.toLocaleString('en-US')}
        </strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">高可用率</span>
        <strong className="text-emerald-300 text-sm">{summary.haRate.toFixed(1)}%</strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">QPS 合计</span>
        <strong className="text-cyan-300 text-sm">{summary.totalQps.toLocaleString('en-US')}</strong>
        <span className="text-slate-500">次/秒</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">GC 平均停顿</span>
        <strong className="text-cyan-300 text-sm">{summary.avgGcPauseMs.toFixed(1)}</strong>
        <span className="text-slate-500">ms</span>
      </span>
    </div>
  );
};
