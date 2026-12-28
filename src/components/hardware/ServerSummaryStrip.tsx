import React from 'react';
import { Cpu, MemoryStick, Server, Thermometer } from 'lucide-react';
import { SERVER_ROLE_LABELS } from '../../data/serverMonitor';
import type { ServerSummary } from '../../types';

interface ServerSummaryStripProps {
  summary: ServerSummary;
}

// 物理服务器监控页汇总条：筛选后台数与角色分布、平均 CPU 负载与高负载台数、
// 平均与最高核心温度、内存占用与整机功耗合计，数值全部由筛选后列表实时计算
export const ServerSummaryStrip: React.FC<ServerSummaryStripProps> = ({ summary }) => {
  const roleText = summary.byRole
    .filter((item) => item.count > 0)
    .map((item) => `${SERVER_ROLE_LABELS[item.role]} ${item.count}`)
    .join(' · ');
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>筛选后服务器</span>
          <Server className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {summary.total} <span className="text-xs text-slate-400 font-normal">台</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          {roleText || '无匹配服务器'} · 涉及 {summary.rackTotal} 个机柜
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>平均 CPU 负载</span>
          <Cpu className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-emerald-400">
          {summary.avgCpuUsage.toFixed(1)} <span className="text-xs text-slate-400 font-normal">%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full"
            style={{ width: `${Math.min(summary.avgCpuUsage, 100)}%` }}
          />
        </div>
        <div className="text-[11px] text-slate-400 font-mono">高负载 {summary.highLoad} 台</div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>核心温度（平均 / 最高）</span>
          <Thermometer className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-amber-400">
          {summary.avgCpuTemp.toFixed(1)} / {summary.maxCpuTemp.toFixed(1)}{' '}
          <span className="text-xs text-slate-400 font-normal">°C</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          健康 {summary.healthy} 台 · 预警 {summary.warning} 台 · 临界故障 {summary.critical} 台
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>内存占用率</span>
          <MemoryStick className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-indigo-400">
          {summary.memUsageRate.toFixed(1)} <span className="text-xs text-slate-400 font-normal">%</span>
        </div>
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>
            {summary.memUsedGB}G / {summary.memTotalGB}GB
          </span>
          <span>功耗合计 {summary.totalPowerWatts}W</span>
        </div>
      </div>
    </div>
  );
};
