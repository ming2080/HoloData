import React from 'react';
import type { HostAccountSummary } from '../../types';

interface AccountSummaryStripProps {
  summary: HostAccountSummary;
}

// 账户管理筛选汇总条：账户总数、各操作系统类型分布、涉及主机与更新人数、
// 最近更新时间，全部由筛选后账户列表实时计算
export const AccountSummaryStrip: React.FC<AccountSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后账户</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex flex-wrap items-center gap-1.5">
        {summary.byOsType.map((entry) => (
          <span
            key={entry.osType}
            className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
          >
            {entry.osType}
            <strong className="text-cyan-400 ml-1">{entry.count}</strong>
          </span>
        ))}
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">涉及主机</span>
        <strong className="text-cyan-300 text-sm">{summary.hostTotal}</strong>
        <span className="text-slate-500">台</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">更新人</span>
        <strong className="text-cyan-300 text-sm">{summary.updaterTotal}</strong>
        <span className="text-slate-500">人</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">最近更新</span>
        <strong className="text-slate-200 text-sm">{summary.latestUpdatedAt}</strong>
      </span>
    </div>
  );
};
