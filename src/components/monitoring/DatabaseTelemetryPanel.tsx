import React from 'react';
import { Activity, HardDrive, Zap } from 'lucide-react';
import {
  DATABASE_METRICS,
  formatMBps,
  getDmlBreakdown,
  getNetworkBreakdown,
} from '../../data/databaseMonitor';
import type { DatabaseTreeItem } from '../../types';

interface DatabaseTelemetryPanelProps {
  selectedDb: DatabaseTreeItem;
}

// 选中实例监控统计：10 张指标卡由配置驱动渲染，
// DML 读写占比与网络吞吐占比随选中实例实时计算（不再写死首个实例数值）
export const DatabaseTelemetryPanel: React.FC<DatabaseTelemetryPanelProps> = ({ selectedDb }) => {
  const dml = getDmlBreakdown(selectedDb);
  const network = getNetworkBreakdown(selectedDb);
  const selectPart = dml.parts[0];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-bold text-slate-100">
            监控统计 (SQL Execution &amp; IO Telemetry)
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">采样频率: 1s 实时上报</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 font-mono">
        {DATABASE_METRICS.map((metric) => (
          <div
            key={metric.key}
            className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5 hover:border-slate-700 transition-colors"
          >
            <span className="text-[11px] text-slate-400 block truncate">{metric.label}</span>
            <div
              className={`${metric.valueSizeClass ?? 'text-2xl'} font-black ${metric.valueClass(selectedDb)}`}
            >
              {metric.value(selectedDb)}
            </div>
            <span className={`text-[10px] block ${metric.subClass}`}>{metric.sublabel}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-300 font-mono">
            <span className="font-bold flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              DML 读写比例分布
            </span>
            <span className="text-blue-300">
              SELECT 占 {selectPart.percent.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden flex">
            {dml.parts.map((part) => (
              <div
                key={part.key}
                className={`${part.barClass} h-full`}
                style={{ width: `${part.percent}%` }}
                title={part.label}
              />
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            {dml.parts.map((part) => (
              <span key={part.key} className={part.textClass}>
                ■ {part.label} ({part.count.toLocaleString()})
              </span>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-300 font-mono">
            <span className="font-bold flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
              网络吞吐 (In vs Out)
            </span>
            <span className="text-emerald-400">
              发送比接收高 {network.outboundMultiple.toFixed(1)} 倍
            </span>
          </div>
          <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden flex">
            <div
              className="bg-cyan-500 h-full"
              style={{ width: `${network.inboundPercent}%` }}
              title="Inbound"
            />
            <div
              className="bg-blue-600 h-full"
              style={{ width: `${network.outboundPercent}%` }}
              title="Outbound"
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span className="text-cyan-400">Inbound: {formatMBps(selectedDb.bytesReceivedPerSec)}</span>
            <span className="text-blue-400">Outbound: {formatMBps(selectedDb.bytesSentPerSec)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
