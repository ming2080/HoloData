// 集群全息态势驾驶舱页的数据模块：KPI 指标条带与节点矩阵全部由数据推导，
// 不在视图里写死数值。
//
// 此前问题：
// - KPI 条带 5 张卡片全部写死（256 台、76.1%、71.2%、6.1 PB、2.84 GB/s），
//   与下方服务器 / 存储列表的实际采样情况无关，列表变化后徽标完全不动；
// - 节点矩阵的「全部 / 计算节点 / 存储节点 / AI 智算」筛选点了没反应，
//   64 格永远按全部服务器轮询渲染；
// - 节点红黄绿写死在格子序号上（idx === 5 临界、idx === 2 预警），
//   与服务器自身的 status 字段无关；
// - KPI 1 下的「254 在线 · 1 预警 · 1 临界」与存储卡的「IOPS: 580K / 延迟 0.21ms」
//   都是手写常量（580K 只是第一块存储阵列的 IOPS，不是合计）。
//
// 口径：
// - 节点总数 / 核数 / 内存总量 / 存储总量取集群总量常量 CLUSTER_CAPACITY
//   （与页眉“256 台物理节点、8.4PB 存储”同一口径）；
// - 预警 / 临界节点数取服务器采样列表实数，在线 = 总量 - 预警 - 临界；
// - CPU 水位与内存占用率取采样节点均值，已用量 = 占用率 × 集群总量；
// - 存储占用率取存储列表已用 / 总量，已用量 = 占用率 × 集群存储总量；
// - IOPS 为全部存储设备合计，最优读延迟取全部存储设备读延迟最小值；
// - 吞吐与每秒记录数为流式采集采样值，集中放在 CLUSTER_CAPACITY，视图只做渲染。

import type { ClusterKpiSummary, ClusterNodeFilter, ServerNode, StorageDevice } from '../types';

/** 集群总量口径（与驾驶舱页眉“256 台物理节点、8.4PB 存储”一致） */
export const CLUSTER_CAPACITY = {
  totalNodes: 256,
  totalCores: 12480,
  totalMemoryTB: 128,
  totalStoragePB: 8.4,
  throughputGBps: 2.84,
  recordsPerSec: 1420000,
} as const;

/** 节点矩阵筛选 → 服务器角色归类 */
export const CLUSTER_NODE_FILTER_ROLES: Record<ClusterNodeFilter, ServerNode['role'][]> = {
  all: ['Master', 'Compute-Worker', 'Storage-Worker', 'GPU-AI', 'Gateway'],
  compute: ['Master', 'Compute-Worker', 'Gateway'],
  storage: ['Storage-Worker'],
  ai: ['GPU-AI'],
};

/** 节点矩阵筛选标签 */
export const CLUSTER_NODE_FILTER_LABELS: Record<ClusterNodeFilter, string> = {
  all: '全部',
  compute: '计算节点',
  storage: '存储节点',
  ai: 'AI 智算',
};

/** 按角色筛选节点矩阵的采样服务器 */
export function filterClusterNodes(servers: ServerNode[], filter: ClusterNodeFilter): ServerNode[] {
  if (filter === 'all') return servers;
  const roles = CLUSTER_NODE_FILTER_ROLES[filter];
  return servers.filter((s) => roles.includes(s.role));
}

/** 节点状态统计：预警 / 临界取采样列表实数，在线 = 集群总量 - 预警 - 临界 */
export function computeClusterNodeStats(servers: ServerNode[]) {
  const warningNodes = servers.filter((s) => s.status === 'warning').length;
  const criticalNodes = servers.filter((s) => s.status === 'critical').length;
  return {
    totalNodes: CLUSTER_CAPACITY.totalNodes,
    warningNodes,
    criticalNodes,
    onlineNodes: CLUSTER_CAPACITY.totalNodes - warningNodes - criticalNodes,
  };
}

/** KPI 汇总：采样均值 × 集群总量推导，百分比保留 1 位小数 */
export function computeClusterKpis(servers: ServerNode[], storages: StorageDevice[]): ClusterKpiSummary {
  const nodeStats = computeClusterNodeStats(servers);
  const cpuUsageAvg = servers.length
    ? servers.reduce((sum, s) => sum + s.cpuUsage, 0) / servers.length
    : 0;
  const memTotal = servers.reduce((sum, s) => sum + s.memTotalGB, 0);
  const memUsed = servers.reduce((sum, s) => sum + s.memUsedGB, 0);
  const memUsageRatio = memTotal ? (memUsed / memTotal) * 100 : 0;
  const storageCap = storages.reduce((sum, s) => sum + s.capacityTB, 0);
  const storageUsed = storages.reduce((sum, s) => sum + s.usedTB, 0);
  const storageUsageRatio = storageCap ? (storageUsed / storageCap) * 100 : 0;
  const totalIops = storages.reduce((sum, s) => sum + s.iops, 0);
  const bestReadLatencyMs = storages.length
    ? Math.min(...storages.map((s) => s.readLatencyMs))
    : 0;
  return {
    ...nodeStats,
    cpuUsageAvg: Math.round(cpuUsageAvg * 10) / 10,
    totalCores: CLUSTER_CAPACITY.totalCores,
    memUsageRatio: Math.round(memUsageRatio * 10) / 10,
    memUsedTB: Math.round(((memUsageRatio / 100) * CLUSTER_CAPACITY.totalMemoryTB) * 10) / 10,
    totalMemoryTB: CLUSTER_CAPACITY.totalMemoryTB,
    storageUsageRatio: Math.round(storageUsageRatio * 10) / 10,
    storageUsedPB: Math.round(((storageUsageRatio / 100) * CLUSTER_CAPACITY.totalStoragePB) * 10) / 10,
    totalStoragePB: CLUSTER_CAPACITY.totalStoragePB,
    totalIopsK: Math.round(totalIops / 1000),
    bestReadLatencyMs,
    throughputGBps: CLUSTER_CAPACITY.throughputGBps,
    recordsPerSec: CLUSTER_CAPACITY.recordsPerSec,
  };
}
