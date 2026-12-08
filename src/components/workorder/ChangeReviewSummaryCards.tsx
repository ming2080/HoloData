import React from 'react';
import { FileText, ShieldAlert, AlertCircle, BookOpen } from 'lucide-react';
import type { ChangeReviewSummary } from '../../data/changeReviews';

interface ChangeReviewSummaryCardsProps {
  summary: ChangeReviewSummary;
}

// 变更单回顾页顶部汇总卡：四项数字均由筛选后的变更单列表实时计算，
// 期望时间范围与关键词筛选变化时随之联动；不在组件里写死统计值。
export const ChangeReviewSummaryCards: React.FC<ChangeReviewSummaryCardsProps> = ({
  summary,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-slate-400 font-sans text-xs block">变更单总数</span>
          <div className="text-2xl font-black text-slate-100 mt-1">
            {summary.total} <span className="text-xs font-normal text-slate-400">单</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
          <FileText className="w-5 h-5" />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-slate-400 font-sans text-xs block">紧急与重大变更</span>
          <div className="text-2xl font-black text-rose-400 mt-1">
            {summary.majorChanges} <span className="text-xs font-normal text-slate-400">单</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <ShieldAlert className="w-5 h-5" />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-slate-400 font-sans text-xs block">业务中断变更</span>
          <div className="text-2xl font-black text-amber-400 mt-1">
            {summary.interrupted} <span className="text-xs font-normal text-slate-400">单</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
          <AlertCircle className="w-5 h-5" />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-slate-400 font-sans text-xs block">已沉淀知识库</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {summary.addedToKb} <span className="text-xs font-normal text-slate-400">单</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <BookOpen className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
