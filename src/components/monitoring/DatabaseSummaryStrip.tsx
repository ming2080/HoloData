import React from 'react';
import { Activity, Database, Flame, Network } from 'lucide-react';
import { DATABASE_ENGINE_LABELS } from '../../data/databaseMonitor';
import type { DatabaseSummary } from '../../types';

interface DatabaseSummaryStripProps {
  summary: DatabaseSummary;
}

// 数据库监控页汇总条：实例与引擎分布、活跃 QPS、慢查询与网络吞吐，
// 数值全部由筛选后实例列表实时计算
export const DatabaseSummaryStrip: React.FC<DatabaseSummaryStripProps> = ({ summary }) => {
  const engineText = summary.byEngine
    .filter((item) => item.count > 0)
    .map((item) => `${DATABASE_ENGINE_LABELS[item.engine]} ${item.count}`)
    .join(' · ');
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>筛选后数据库实例</span>
          <Database className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {summary.total} <span className="text-xs text-slate-400 font-normal">个集群实例</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          {engineText || '无匹配实例'} · 正常运行 {summary.healthy} 个
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>活跃 SQL QPS</span>
          <Activity className="w-4 h-4 text-blue-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-blue-300">
          {summary.totalQps.toLocaleString()}{' '}
          <span className="text-xs text-slate-400 font-normal">req/s</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          增删改查每秒操作数合计（筛选后口径）
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>慢查询合计</span>
          <Flame className="w-4 h-4 text-amber-400" />
        </div>
        <div
          className={`text-2xl font-bold font-mono ${
            summary.slowQueryTotal > 0 ? 'text-amber-300' : 'text-emerald-400'
          }`}
        >
          {summary.slowQueryTotal} <span className="text-xs text-slate-400 font-normal">条</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          涉及 {summary.slowQueryInstances} 个实例（&gt;500ms Slow SQL）
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>网络吞吐合计</span>
          <Network className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-cyan-300">
          {(summary.inboundMBps + summary.outboundMBps).toFixed(2)}{' '}
          <span className="text-xs text-slate-400 font-normal">MB/s</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          接收 {summary.inboundMBps.toFixed(2)} · 发送 {summary.outboundMBps.toFixed(2)} MB/s
        </div>
      </div>
    </div>
  );
};
