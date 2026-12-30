import React from 'react';
import type { UserAccountSummary } from '../../types';

interface UserSummaryStripProps {
  summary: UserAccountSummary;
}

// 用户账号筛选汇总条：筛选后总数、各状态分布、MFA 使能率、涉及部门与
// 角色数、最近活跃登录，全部由筛选后账号列表实时计算
export const UserSummaryStrip: React.FC<UserSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后账号</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">正常激活</span>
        <strong className="text-emerald-400 text-sm">{summary.activeTotal}</strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">已停用</span>
        <strong className="text-amber-400 text-sm">{summary.suspendedTotal}</strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">已锁定</span>
        <strong className="text-rose-400 text-sm">{summary.lockedTotal}</strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">MFA 使能</span>
        <strong className="text-cyan-300 text-sm">
          {summary.mfaEnabledTotal}（{summary.mfaRate}%）
        </strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">涉及部门</span>
        <strong className="text-cyan-300 text-sm">{summary.departmentTotal}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">绑定角色</span>
        <strong className="text-cyan-300 text-sm">{summary.roleTotal}</strong>
        <span className="text-slate-500">种</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">最近活跃</span>
        <strong className="text-slate-200 text-sm">{summary.latestLogin}</strong>
      </span>
    </div>
  );
};
