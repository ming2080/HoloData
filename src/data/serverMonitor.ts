// 物理服务器硬件监控数据模块：角色、状态与负载档位口径、筛选选项、
// 告警阈值、筛选排序与汇总计算统一由此提供，视图只做展示与联动。
// 页头台数、汇总条与页脚全部由服务器列表实时计算，不再在视图里写死。

import type {
  HardwareStatus,
  ServerLoadFilter,
  ServerNode,
  ServerRole,
  ServerRoleFilter,
  ServerSortField,
  ServerStatusFilter,
  ServerSummary,
} from '../types';

/** CPU 负载与核心温度告警阈值：列表着色、负载筛选与汇总共用同一口径 */
export const CPU_USAGE_WARNING = 70;
export const CPU_USAGE_CRITICAL = 85;
export const CPU_TEMP_WARNING = 60;
export const CPU_TEMP_CRITICAL = 75;

/** 服务器角色清单：筛选下拉与角色分布共用 */
export const SERVER_ROLES: ServerRole[] = [
  'Master',
  'Compute-Worker',
  'Storage-Worker',
  'GPU-AI',
  'Gateway',
];

export const SERVER_ROLE_LABELS: Record<ServerRole, string> = {
  Master: 'Master 主控',
  'Compute-Worker': 'Compute 计算',
  'Storage-Worker': 'Storage 存储',
  'GPU-AI': 'GPU-AI 智算',
  Gateway: 'Gateway 网关',
};

export const SERVER_ROLE_FILTER_OPTIONS: { value: ServerRoleFilter; label: string }[] = [
  { value: 'all', label: '全部角色' },
  ...SERVER_ROLES.map((role) => ({ value: role, label: SERVER_ROLE_LABELS[role] })),
];

/** 硬件状态口径：状态徽标与状态筛选共用 */
export const SERVER_STATUSES: HardwareStatus[] = ['normal', 'warning', 'critical', 'offline'];

export const SERVER_STATUS_LABELS: Record<HardwareStatus, string> = {
  normal: '健康',
  warning: '预警',
  critical: '临界故障',
  offline: '离线',
};

export const SERVER_STATUS_FILTER_OPTIONS: { value: ServerStatusFilter; label: string }[] = [
  { value: 'all', label: '全部状态' },
  ...SERVER_STATUSES.map((status) => ({ value: status, label: SERVER_STATUS_LABELS[status] })),
];

/** CPU 负载档位：按告警阈值划分，与列表着色口径一致 */
export const SERVER_LOAD_FILTER_OPTIONS: { value: ServerLoadFilter; label: string }[] = [
  { value: 'all', label: '全部负载' },
  { value: 'high', label: `高负载（>${CPU_USAGE_CRITICAL}%）` },
  { value: 'medium', label: `中负载（${CPU_USAGE_WARNING}%–${CPU_USAGE_CRITICAL}%）` },
  { value: 'low', label: `低负载（≤${CPU_USAGE_WARNING}%）` },
];

export const matchesServerLoad = (server: ServerNode, load: ServerLoadFilter): boolean => {
  if (load === 'high') return server.cpuUsage > CPU_USAGE_CRITICAL;
  if (load === 'medium') return server.cpuUsage > CPU_USAGE_WARNING && server.cpuUsage <= CPU_USAGE_CRITICAL;
  if (load === 'low') return server.cpuUsage <= CPU_USAGE_WARNING;
  return true;
};

/** 机柜筛选选项：由当前服务器列表去重推导，不写死机柜号 */
export const getServerRackOptions = (servers: ServerNode[]): { value: string; label: string }[] => [
  { value: 'all', label: '全部机柜' },
  ...Array.from(new Set(servers.map((s) => s.rack)))
    .sort()
    .map((rack) => ({ value: rack, label: `${rack} 机柜` })),
];

export interface ServerFilterCriteria {
  searchTerm: string;
  roleFilter: ServerRoleFilter;
  statusFilter: ServerStatusFilter;
  rackFilter: string;
  loadFilter: ServerLoadFilter;
}

/** 搜索与角色、状态、机柜、负载筛选联动 */
export const filterServers = (servers: ServerNode[], criteria: ServerFilterCriteria): ServerNode[] => {
  const keyword = criteria.searchTerm.trim().toLowerCase();
  return servers.filter((s) => {
    const matchesSearch =
      keyword === '' ||
      s.hostname.toLowerCase().includes(keyword) ||
      s.id.toLowerCase().includes(keyword) ||
      s.ip.includes(keyword) ||
      s.bmcIp.includes(keyword) ||
      s.rack.toLowerCase().includes(keyword) ||
      s.model.toLowerCase().includes(keyword);
    const matchesRole = criteria.roleFilter === 'all' || s.role === criteria.roleFilter;
    const matchesStatus = criteria.statusFilter === 'all' || s.status === criteria.statusFilter;
    const matchesRack = criteria.rackFilter === 'all' || s.rack === criteria.rackFilter;
    return matchesSearch && matchesRole && matchesStatus && matchesRack && matchesServerLoad(s, criteria.loadFilter);
  });
};

/** 按 CPU 负载、核心温度或主机名排序（不改变入参顺序） */
export const sortServers = (
  servers: ServerNode[],
  sortField: ServerSortField,
  sortOrder: 'asc' | 'desc',
): ServerNode[] =>
  [...servers].sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === 'string') {
      return sortOrder === 'asc'
        ? valA.localeCompare(valB as string)
        : (valB as string).localeCompare(valA);
    }
    return sortOrder === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
  });

const round1 = (value: number): number => Math.round(value * 10) / 10;

/** 筛选后汇总：状态与角色分布、平均负载与温度、内存与功耗合计 */
export const summarizeServers = (servers: ServerNode[]): ServerSummary => {
  const total = servers.length;
  const memUsedGB = servers.reduce((sum, s) => sum + s.memUsedGB, 0);
  const memTotalGB = servers.reduce((sum, s) => sum + s.memTotalGB, 0);
  return {
    total,
    healthy: servers.filter((s) => s.status === 'normal').length,
    warning: servers.filter((s) => s.status === 'warning').length,
    critical: servers.filter((s) => s.status === 'critical').length,
    byRole: SERVER_ROLES.map((role) => ({
      role,
      count: servers.filter((s) => s.role === role).length,
    })),
    rackTotal: new Set(servers.map((s) => s.rack)).size,
    avgCpuUsage: total === 0 ? 0 : round1(servers.reduce((sum, s) => sum + s.cpuUsage, 0) / total),
    highLoad: servers.filter((s) => matchesServerLoad(s, 'high')).length,
    avgCpuTemp: total === 0 ? 0 : round1(servers.reduce((sum, s) => sum + s.cpuTemp, 0) / total),
    maxCpuTemp: total === 0 ? 0 : round1(Math.max(...servers.map((s) => s.cpuTemp))),
    memUsedGB,
    memTotalGB,
    memUsageRate: memTotalGB === 0 ? 0 : round1((memUsedGB / memTotalGB) * 100),
    totalPowerWatts: servers.reduce((sum, s) => sum + s.powerWatts, 0),
  };
};
