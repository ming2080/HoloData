// 探针与采集代理管控数据模块：状态文案、筛选与汇总口径统一由此提供，
// 视图只做展示与筛选联动。汇总（在线率、平均 CPU、内存合计、类型分布）
// 均由筛选后列表实时计算。

import type { TelemetryAgent } from '../types';

export type AgentStatus = TelemetryAgent['status'];
export type AgentStatusFilter = AgentStatus | 'all';

export const AGENT_STATUS_LABELS: Record<AgentStatus, string> = {
  online: '在线',
  degraded: '响应稍缓',
  offline: '离线',
};

export const AGENT_STATUS_OPTIONS: { value: AgentStatusFilter; label: string }[] = [
  { value: 'all', label: '全部探针状态' },
  { value: 'online', label: AGENT_STATUS_LABELS.online },
  { value: 'degraded', label: AGENT_STATUS_LABELS.degraded },
  { value: 'offline', label: AGENT_STATUS_LABELS.offline },
];

// 采集器类型筛选项由探针清单去重推导，新增类型自动进入下拉
export function deriveAgentTypes(agents: TelemetryAgent[]): string[] {
  return Array.from(new Set(agents.map((agent) => agent.agentType)));
}

// 搜索（编号 / 主机名 / IP / 版本）与状态、采集器类型筛选组合生效
export function filterAgents(
  agents: TelemetryAgent[],
  keyword: string,
  statusFilter: AgentStatusFilter,
  typeFilter: string,
): TelemetryAgent[] {
  const normalized = keyword.trim().toLowerCase();
  return agents.filter((agent) => {
    const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
    const matchesType = typeFilter === 'all' || agent.agentType === typeFilter;
    const matchesKeyword =
      normalized === '' ||
      agent.id.toLowerCase().includes(normalized) ||
      agent.hostname.toLowerCase().includes(normalized) ||
      agent.ip.includes(normalized) ||
      agent.version.toLowerCase().includes(normalized);
    return matchesStatus && matchesType && matchesKeyword;
  });
}

export interface AgentSummary {
  total: number;
  online: number;
  degraded: number;
  offline: number;
  onlineRate: number;
  avgCpuUsage: number;
  totalMemMB: number;
  typeCount: number;
  byType: { type: string; count: number }[];
}

// 由筛选后列表实时计算：状态分布、在线率、平均 CPU、内存合计、类型分布
export function calcAgentSummary(agents: TelemetryAgent[]): AgentSummary {
  let online = 0;
  let degraded = 0;
  let offline = 0;
  let cpuTotal = 0;
  let totalMemMB = 0;
  const typeCounts = new Map<string, number>();
  for (const agent of agents) {
    if (agent.status === 'online') online += 1;
    else if (agent.status === 'degraded') degraded += 1;
    else offline += 1;
    cpuTotal += agent.cpuUsage;
    totalMemMB += agent.memMB;
    typeCounts.set(agent.agentType, (typeCounts.get(agent.agentType) ?? 0) + 1);
  }
  const total = agents.length;
  return {
    total,
    online,
    degraded,
    offline,
    onlineRate: total === 0 ? 0 : Math.round((online / total) * 1000) / 10,
    avgCpuUsage: total === 0 ? 0 : Math.round((cpuTotal / total) * 10) / 10,
    totalMemMB,
    typeCount: typeCounts.size,
    byType: Array.from(typeCounts.entries()).map(([type, count]) => ({ type, count })),
  };
}
