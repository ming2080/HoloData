// 大数据基础组件数据模块：状态文案、筛选与汇总口径统一由此提供，
// 视图只做展示与筛选联动。高可用率、节点存活率、汇总条均由组件列表实时计算，
// 不再写死 100% / 健康运行中。

import type { BigDataCoreSummary, SoftwareComponent } from '../types';

export type ComponentStatus = SoftwareComponent['status'];
export type ComponentStatusFilter = ComponentStatus | 'all';

export const COMPONENT_STATUS_LABELS: Record<ComponentStatus, string> = {
  healthy: '健康运行中',
  degraded: '性能降级',
  critical: '严重告警',
  stopped: '已停止',
};

export const COMPONENT_STATUS_OPTIONS: { value: ComponentStatusFilter; label: string }[] = [
  { value: 'all', label: '全部组件状态' },
  { value: 'healthy', label: COMPONENT_STATUS_LABELS.healthy },
  { value: 'degraded', label: COMPONENT_STATUS_LABELS.degraded },
  { value: 'critical', label: COMPONENT_STATUS_LABELS.critical },
  { value: 'stopped', label: COMPONENT_STATUS_LABELS.stopped },
];

// 探针口径统一维护，卡片页脚与汇总条共用
export const BIGDATA_PROBE_LABEL = 'JMX Exporter v0.20';

// 搜索（组件名 / 版本 / 架构 / 主控节点）与状态筛选组合生效
export function filterBigDataComponents(
  components: SoftwareComponent[],
  keyword: string,
  statusFilter: ComponentStatusFilter,
): SoftwareComponent[] {
  const normalized = keyword.trim().toLowerCase();
  return components.filter((comp) => {
    const matchesStatus = statusFilter === 'all' || comp.status === statusFilter;
    const matchesKeyword =
      normalized === '' ||
      comp.name.toLowerCase().includes(normalized) ||
      comp.version.toLowerCase().includes(normalized) ||
      comp.role.toLowerCase().includes(normalized) ||
      comp.leaderNode.toLowerCase().includes(normalized);
    return matchesStatus && matchesKeyword;
  });
}

// 单组件节点存活率（%）：存活节点 / 总节点，总节点为 0 时按 0 处理
export function nodeSurvivalRate(comp: SoftwareComponent): number {
  if (comp.totalNodes <= 0) return 0;
  return Math.round((comp.activeNodes / comp.totalNodes) * 1000) / 10;
}

// 由组件列表实时计算：状态分布、节点合计与高可用率、QPS 合计、GC 平均停顿
export function calcBigDataSummary(components: SoftwareComponent[]): BigDataCoreSummary {
  let healthy = 0;
  let degraded = 0;
  let critical = 0;
  let stopped = 0;
  let activeNodes = 0;
  let totalNodes = 0;
  let totalQps = 0;
  let gcTotal = 0;
  for (const comp of components) {
    if (comp.status === 'healthy') healthy += 1;
    else if (comp.status === 'degraded') degraded += 1;
    else if (comp.status === 'critical') critical += 1;
    else stopped += 1;
    activeNodes += comp.activeNodes;
    totalNodes += comp.totalNodes;
    totalQps += comp.qps;
    gcTotal += comp.gcPauseMs;
  }
  const total = components.length;
  return {
    total,
    healthy,
    degraded,
    critical,
    stopped,
    activeNodes,
    totalNodes,
    haRate: totalNodes > 0 ? Math.round((activeNodes / totalNodes) * 1000) / 10 : 0,
    totalQps,
    avgGcPauseMs: total > 0 ? Math.round((gcTotal / total) * 10) / 10 : 0,
  };
}
