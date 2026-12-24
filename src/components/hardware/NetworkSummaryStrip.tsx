import React from 'react';
import { Activity, Network, ShieldCheck, Thermometer } from 'lucide-react';
import { NETWORK_ROLE_LABELS, formatBandwidth, formatPacketLoss } from '../../data/networkMonitor';
import type { NetworkSummary } from '../../types';

interface NetworkSummaryStripProps {
  summary: NetworkSummary;
}

// 网络监控页 KPI 卡：设备与角色分布、端口在线率、流量合计与平均丢包率、
// BGP 对等体与最高温度，数值全部由筛选后设备列表实时计算
export const NetworkSummaryStrip: React.FC<NetworkSummaryStripProps> = ({ summary }) => {
  const roleText = summary.byRole
    .filter((item) => item.count > 0)
    .map((item) => `${NETWORK_ROLE_LABELS[item.role]} ${item.count}`)
    .join(' · ');
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>筛选后网络设备</span>
          <Network className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {summary.total} <span className="text-xs text-slate-400 font-normal">台</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          {roleText || '无匹配设备'} · 正常 {summary.healthy} 台
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>端口在线率</span>
          <Activity className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-emerald-400">
          {summary.portUsageRate.toFixed(1)}{' '}
          <span className="text-xs text-slate-400 font-normal">%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full"
            style={{ width: `${summary.portUsageRate}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>在线: {summary.activePorts} 端口</span>
          <span>总计: {summary.totalPorts} 端口</span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>出向流速合计（总出口）</span>
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-indigo-400">
          {formatBandwidth(summary.outboundGbps)}
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          入向合计: {formatBandwidth(summary.inboundGbps)} · 平均丢包率:{' '}
          {formatPacketLoss(summary.avgPacketLossRate)}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>BGP 活跃对等体合计</span>
          <Thermometer className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-2xl font-bold font-mono text-slate-100">
          {summary.bgpPeers}{' '}
          <span className="text-xs text-slate-400 font-normal">Established</span>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          最高工作温度: {summary.total === 0 ? '--' : `${summary.maxTemperature.toFixed(1)}°C`}
        </div>
      </div>
    </div>
  );
};
