// 容器监控数据模块：容器清单、CPU 负载档位口径、筛选与汇总统一由此提供，
// 视图只做展示与筛选联动。汇总由筛选后列表实时计算，不再在视图里写死。

import type { ContainerCpuFilter, ContainerDetailItem, ContainerSummary } from '../types';

/** CPU 负载档位阈值（%）：达到 high 为高负载，达到 medium 为中负载 */
export const CONTAINER_CPU_THRESHOLDS = { high: 60, medium: 40 } as const;

export const CONTAINER_CPU_FILTER_OPTIONS: { value: ContainerCpuFilter; label: string }[] = [
  { value: 'all', label: '全部负载' },
  { value: 'high', label: `高负载（≥${CONTAINER_CPU_THRESHOLDS.high}%）` },
  { value: 'medium', label: `中负载（${CONTAINER_CPU_THRESHOLDS.medium}%–${CONTAINER_CPU_THRESHOLDS.high - 1}%）` },
  { value: 'low', label: `低负载（<${CONTAINER_CPU_THRESHOLDS.medium}%）` },
];

/** 磁盘 I/O 速率频谱（MB/s，近 60 秒每 5 秒一档） */
export const CONTAINER_DISK_IO_SPECTRUM = [24, 45, 30, 68, 52, 85, 40, 72, 95, 60, 38, 50];

export const CONTAINER_MONITOR_DATA: ContainerDetailItem[] = [
  {
    id: 'cnt-01',
    name: 'hologram-k8s-pod-01',
    containerId: 'cnt-20261109-8842',
    startTime: '2026-11-06 08:30:00',
    uptime: '3天 08小时 40分',
    namespace: 'hologram-prod',
    ip: '10.244.1.42',
    image: 'registry.hologram.io/core/gateway:v2.4.1',
    cpuUsage: 35,
    cpuIdle: 65,
    memTotal: 36,
    memUsed: 8,
    memIdle: 28,
    netIn: 50.6,
    netOut: 50.6,
    diskUsed: 120,
    diskFree: 120,
    diskTotal: 240,
    processes: 11,
    runningProc: 8,
    users: 123,
  },
  {
    id: 'cnt-02',
    name: 'hologram-etl-spark-01',
    containerId: 'cnt-20261109-9912',
    startTime: '2026-11-07 14:15:00',
    uptime: '2天 02小时 55分',
    namespace: 'hologram-ai',
    ip: '10.244.2.18',
    image: 'registry.hologram.io/ai/spark-master:3.5.0',
    cpuUsage: 48,
    cpuIdle: 52,
    memTotal: 64,
    memUsed: 24,
    memIdle: 40,
    netIn: 128.4,
    netOut: 96.2,
    diskUsed: 310,
    diskFree: 190,
    diskTotal: 500,
    processes: 24,
    runningProc: 18,
    users: 85,
  },
  {
    id: 'cnt-03',
    name: 'clickhouse-shard-01-replica-0',
    containerId: 'cnt-20261109-3304',
    startTime: '2026-11-08 10:00:00',
    uptime: '1天 07小时 10分',
    namespace: 'hologram-middleware',
    ip: '10.244.3.92',
    image: 'registry.hologram.io/db/clickhouse:24.3-lts',
    cpuUsage: 62,
    cpuIdle: 38,
    memTotal: 128,
    memUsed: 72,
    memIdle: 56,
    netIn: 210.8,
    netOut: 184.5,
    diskUsed: 1200,
    diskFree: 800,
    diskTotal: 2000,
    processes: 36,
    runningProc: 30,
    users: 210,
  },
];

/** 命名空间筛选选项由当前容器列表推导，新增命名空间自动出现 */
export function buildNamespaceFilterOptions(items: ContainerDetailItem[]) {
  const namespaces = Array.from(new Set(items.map((i) => i.namespace))).sort();
  return [
    { value: 'ALL', label: '全部命名空间' },
    ...namespaces.map((namespace) => ({ value: namespace, label: namespace })),
  ];
}

export function cpuLoadLevel(cpuUsage: number): Exclude<ContainerCpuFilter, 'all'> {
  if (cpuUsage >= CONTAINER_CPU_THRESHOLDS.high) return 'high';
  if (cpuUsage >= CONTAINER_CPU_THRESHOLDS.medium) return 'medium';
  return 'low';
}

export interface ContainerFilters {
  searchTerm: string;
  namespace: string;
  cpu: ContainerCpuFilter;
}

export function filterContainers(items: ContainerDetailItem[], filters: ContainerFilters): ContainerDetailItem[] {
  const keyword = filters.searchTerm.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.namespace !== 'ALL' && item.namespace !== filters.namespace) return false;
    if (filters.cpu !== 'all' && cpuLoadLevel(item.cpuUsage) !== filters.cpu) return false;
    if (!keyword) return true;
    return [item.name, item.containerId, item.namespace, item.ip, item.image]
      .some((field) => field.toLowerCase().includes(keyword));
  });
}

export function summarizeContainers(items: ContainerDetailItem[]): ContainerSummary {
  const memUsedGB = items.reduce((sum, i) => sum + i.memUsed, 0);
  const memTotalGB = items.reduce((sum, i) => sum + i.memTotal, 0);
  const diskUsed = items.reduce((sum, i) => sum + i.diskUsed, 0);
  const diskTotal = items.reduce((sum, i) => sum + i.diskTotal, 0);
  const round1 = (v: number) => Math.round(v * 10) / 10;
  return {
    total: items.length,
    namespaceTotal: new Set(items.map((i) => i.namespace)).size,
    avgCpuUsage: items.length === 0 ? 0 : round1(items.reduce((sum, i) => sum + i.cpuUsage, 0) / items.length),
    highLoad: items.filter((i) => cpuLoadLevel(i.cpuUsage) === 'high').length,
    memUsedGB,
    memTotalGB,
    memUsageRate: memTotalGB === 0 ? 0 : round1((memUsedGB / memTotalGB) * 100),
    netInTotal: round1(items.reduce((sum, i) => sum + i.netIn, 0)),
    netOutTotal: round1(items.reduce((sum, i) => sum + i.netOut, 0)),
    diskUsageRate: diskTotal === 0 ? 0 : round1((diskUsed / diskTotal) * 100),
    processTotal: items.reduce((sum, i) => sum + i.processes, 0),
    runningProcTotal: items.reduce((sum, i) => sum + i.runningProc, 0),
  };
}
