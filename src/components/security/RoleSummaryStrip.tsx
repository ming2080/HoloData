import React from 'react';
import type { RoleSummary } from '../../types';

interface RoleSummaryStripProps {
  summary: RoleSummary;
}

// 角色管理筛选汇总条：启停分布、启用率、关联人员与授权点数合计、
// 各数据权限范围条数，全部由筛选后角色列表实时计算
export const RoleSummaryStrip: React.FC<RoleSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后角色</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">已启用</span>
        <strong className="text-emerald-400 text-sm">{summary.enabled}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">已停用</span>
        <strong className="text-rose-400 text-sm">{summary.disabled}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">启用率</span>
        <strong className="text-emerald-300 text-sm">{summary.enabledRate}%</strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">关联人员</span>
        <strong className="text-cyan-300 text-sm">{summary.userTotal}</strong>
        <span className="text-slate-500">人</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">授权点数合计</span>
        <strong className="text-cyan-300 text-sm">{summary.permissionTotal}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">平均授权点数</span>
        <strong className="text-cyan-300 text-sm">{summary.avgPermission}</strong>
        <span className="text-slate-500">个</span>
      </span>
      {summary.byScope.length > 0 && (
        <>
          <span className="text-slate-700">|</span>
          <span className="flex flex-wrap items-center gap-1.5">
            {summary.byScope.map((entry) => (
              <span
                key={entry.scope}
                className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
              >
                {entry.scope}
                <strong className="text-cyan-400 ml-1">{entry.count}</strong>
              </span>
            ))}
          </span>
        </>
      )}
    </div>
  );
};
