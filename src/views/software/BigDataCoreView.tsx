import React, { useMemo, useState } from 'react';
import { Search, Sliders } from 'lucide-react';
import { SoftwareComponent } from '../../types';
import {
  BIGDATA_PROBE_LABEL,
  COMPONENT_STATUS_LABELS,
  COMPONENT_STATUS_OPTIONS,
  calcBigDataSummary,
  filterBigDataComponents,
  nodeSurvivalRate,
  type ComponentStatus,
  type ComponentStatusFilter,
} from '../../data/bigDataCore';
import { BigDataSummaryStrip } from '../../components/software/BigDataSummaryStrip';

interface BigDataCoreViewProps {
  components: SoftwareComponent[];
  onOpenActionModal: (component: SoftwareComponent) => void;
}

// 组件状态徽标配色：文案由数据模块统一提供，此处只负责视觉映射
const STATUS_BADGE_CLASSES: Record<ComponentStatus, string> = {
  healthy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  degraded: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  stopped: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
};

// 健康指标数值配色：按指标自身状态着色，异常一眼可见
const METRIC_VALUE_CLASSES: Record<'good' | 'warn' | 'bad', string> = {
  good: 'text-slate-200',
  warn: 'text-amber-400',
  bad: 'text-rose-400',
};

export const BigDataCoreView: React.FC<BigDataCoreViewProps> = ({
  components,
  onOpenActionModal,
}) => {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComponentStatusFilter>('all');

  const bigDataComponents = useMemo(
    () => components.filter((c) => c.category === 'bigdata'),
    [components],
  );
  // 顶部高可用率为全部基础组件口径；汇总条与卡片随筛选联动
  const overallSummary = useMemo(
    () => calcBigDataSummary(bigDataComponents),
    [bigDataComponents],
  );
  const filteredComponents = useMemo(
    () => filterBigDataComponents(bigDataComponents, keyword, statusFilter),
    [bigDataComponents, keyword, statusFilter],
  );
  const filteredSummary = useMemo(
    () => calcBigDataSummary(filteredComponents),
    [filteredComponents],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>大数据基础组件监控与管理</span>
            <span className="text-xs font-normal text-slate-400">· HDFS / YARN / ZooKeeper / HBase</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            监控分布式主从架构、Master/Slave 存活状态、JVM 堆内存与 GC 停顿周期
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300">
            基础组件高可用率 (HA):{' '}
            <strong className="text-emerald-400">{overallSummary.haRate.toFixed(1)}%</strong>
          </span>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索组件名、版本、架构或主控节点..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ComponentStatusFilter)}
          className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          {COMPONENT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <BigDataSummaryStrip summary={filteredSummary} />

      {/* Component Cards Grid */}
      {filteredComponents.length === 0 ? (
        <div className="p-10 rounded-xl bg-slate-900/90 border border-slate-800 text-center text-xs text-slate-400">
          没有符合当前搜索与状态筛选的基础组件，调整筛选条件后再试。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredComponents.map((comp) => {
            const survivalRate = nodeSurvivalRate(comp);
            const offlineNodes = comp.totalNodes - comp.activeNodes;
            return (
              <div
                key={comp.id}
                className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-colors space-y-4"
              >
                {/* Component Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-100">{comp.name}</h3>
                      <span className="font-mono text-xs text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-500/20">
                        {comp.version}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      架构: {comp.role} · 连续运行: {comp.uptimeHours} 小时
                    </div>
                  </div>

                  <span
                    className={`text-xs px-2.5 py-0.5 rounded border font-medium ${STATUS_BADGE_CLASSES[comp.status]}`}
                  >
                    {COMPONENT_STATUS_LABELS[comp.status]}
                  </span>
                </div>

                {/* Leader / Master & Node Survival */}
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">主控节点 (Active Leader):</span>
                    <span className="font-mono text-slate-200 font-semibold">{comp.leaderNode}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">集群节点存活率:</span>
                    <span
                      className={`font-mono font-bold ${
                        offlineNodes === 0 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {comp.activeNodes} / {comp.totalNodes} Nodes ({survivalRate.toFixed(1)}% 在线
                      {offlineNodes > 0 ? `，${offlineNodes} 个离线` : ''})
                    </span>
                  </div>
                </div>

                {/* JVM Heap & GC Pause */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">JVM 堆内存占用</span>
                    <span className="text-slate-200">
                      {comp.jvmHeapUsedGB.toFixed(1)} GB / {comp.jvmHeapMaxGB} GB (
                      {Math.round((comp.jvmHeapUsedGB / comp.jvmHeapMaxGB) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${(comp.jvmHeapUsedGB / comp.jvmHeapMaxGB) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                    <span>GC 平均停顿: {comp.gcPauseMs} ms</span>
                    <span>当前 QPS: {comp.qps.toLocaleString()} 次/秒</span>
                  </div>
                </div>

                {/* Health Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {comp.healthMetrics.map((hm, idx) => (
                    <div key={idx} className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                      <span className="text-slate-500 block text-[10px]">{hm.label}</span>
                      <span className={`font-bold ${METRIC_VALUE_CLASSES[hm.status]}`}>{hm.value}</span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono">
                    探针: {BIGDATA_PROBE_LABEL}
                  </span>
                  <button
                    onClick={() => onOpenActionModal(comp)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 hover:text-white text-xs font-medium text-slate-200 transition-colors flex items-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    下发运维控制指令
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
