import React from 'react';
import { AlertTriangle, Layers, Thermometer, Zap } from 'lucide-react';
import type { RackSummary } from '../../types';

interface RackSummaryStripProps {
  summary: RackSummary;
}

// 机房机架页汇总条：筛选后机柜数与健康分布、空间占用、配电负荷与温度，
// 数值全部由筛选后机柜列表实时计算
export const RackSummaryStrip: React.FC<RackSummaryStripProps> = ({ summary }) => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>筛选后机柜</span>
        <Layers className="w-4 h-4 text-cyan-400" />
      </div>
      <div className="text-2xl font-bold font-mono text-slate-100">
        {summary.total} <span className="text-xs text-slate-400 font-normal">台</span>
      </div>
      <div className="text-[11px] text-slate-400 font-mono">
        健康 {summary.healthy} 台 · 含预警 {summary.warning} 台 · 含临界 {summary.critical} 台
      </div>
    </div>

    <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>机柜空间占用</span>
        <Layers className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="text-2xl font-bold font-mono text-emerald-400">
        {summary.occupancyRate.toFixed(1)}{' '}
        <span className="text-xs text-slate-400 font-normal">%</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-emerald-500 h-full rounded-full"
          style={{ width: `${Math.min(summary.occupancyRate, 100)}%` }}
        />
      </div>
      <div className="text-[11px] text-slate-400 font-mono">
        已占用 {summary.occupiedU} / {summary.totalU} U
      </div>
    </div>

    <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>配电负荷合计</span>
        <Zap className="w-4 h-4 text-amber-400" />
      </div>
      <div className="text-2xl font-bold font-mono text-amber-400">
        {summary.powerLoadKW.toFixed(1)}{' '}
        <span className="text-xs text-slate-400 font-normal">
          / {summary.maxPowerKW.toFixed(1)} kW
        </span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-amber-400 h-full rounded-full"
          style={{ width: `${Math.min(summary.powerRate, 100)}%` }}
        />
      </div>
      <div className="text-[11px] text-slate-400 font-mono">
        负荷率 {summary.powerRate.toFixed(1)}%
      </div>
    </div>

    <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>冷通道平均送风 / 最高排风</span>
        <Thermometer className="w-4 h-4 text-cyan-400" />
      </div>
      <div className="text-2xl font-bold font-mono text-cyan-400">
        {summary.avgInletTempC.toFixed(1)} / {summary.maxExhaustTempC.toFixed(1)}{' '}
        <span className="text-xs text-slate-400 font-normal">°C</span>
      </div>
      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
        <AlertTriangle className="w-3 h-3 text-amber-400" />
        预警与临界节点合计 {summary.alertUnits} 个
      </div>
    </div>
  </div>
);
