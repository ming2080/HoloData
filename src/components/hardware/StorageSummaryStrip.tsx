import React from 'react';
import { Activity, Database, HardDrive, ShieldCheck } from 'lucide-react';
import { STORAGE_ERASURE_CODING } from '../../data/storageMonitor';
import type { StorageSummary } from '../../types';

interface StorageSummaryStripProps {
  summary: StorageSummary;
}

// 存储监控页 KPI 卡：已占用容量、平均读写时延、健康评级与纠删码配置，
// 数值全部由筛选后存储池列表实时计算
export const StorageSummaryStrip: React.FC<StorageSummaryStripProps> = ({ summary }) => {
  const { dataShards, parityShards } = STORAGE_ERASURE_CODING;
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>筛选后已占用存储</span>
          <HardDrive className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {(summary.usedTB / 1024).toFixed(2)}{' '}
          <span className="text-xs text-slate-400 font-normal">PB</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-cyan-500 h-full rounded-full"
            style={{ width: `${summary.usageRate}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>总容量: {(summary.capacityTB / 1024).toFixed(1)} PB</span>
          <span>占用: {summary.usageRate.toFixed(1)}%</span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>平均随机读时延</span>
          <Activity className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-emerald-400">
          {summary.avgReadLatencyMs.toFixed(2)}{' '}
          <span className="text-xs text-slate-400 font-normal">毫秒</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          平均写时延: {summary.avgWriteLatencyMs.toFixed(2)}ms · IOPS 合计:{' '}
          {summary.totalIops.toLocaleString('en-US')}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>磁盘阵列健康评级</span>
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-indigo-400">
          {summary.avgHealthScore.toFixed(1)}{' '}
          <span className="text-xs text-slate-400 font-normal">/ 100 分</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          {summary.total}套存储池 · {summary.healthy}套健康在线 · {summary.rebuilding}套热重建中
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>冗余纠删码机制 (EC)</span>
          <Database className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {dataShards} + {parityShards}{' '}
          <span className="text-xs text-slate-400 font-normal">纠删码</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          容忍任意 {parityShards} 个 OSD 故障无丢失
        </div>
      </div>
    </div>
  );
};
