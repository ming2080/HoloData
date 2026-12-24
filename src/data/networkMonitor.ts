// 网络监控数据模块：网络设备清单、角色与状态口径、筛选选项与汇总计算
// 统一由此提供，视图只做展示与筛选联动。页头指标、汇总条与协议健康卡
// 全部由筛选后设备列表（或当前选中设备）实时计算，不再在视图里写死。

import type {
  HardwareStatus,
  NetworkDevice,
  NetworkRole,
  NetworkSummary,
} from '../types';

export type NetworkRoleFilter = NetworkRole | 'ALL';
export type NetworkStatusFilter = HardwareStatus | 'ALL';

/** 网络设备角色清单：筛选下拉与角色分布共用 */
export const NETWORK_ROLES: NetworkRole[] = [
  'Spine Switch',
  'Leaf Switch',
  'Border Gateway',
  'Out-of-band Mgmt',
];

export const NETWORK_ROLE_LABELS: Record<NetworkRole, string> = {
  'Spine Switch': '核心脊交换机',
  'Leaf Switch': '叶交换机',
  'Border Gateway': '边界网关',
  'Out-of-band Mgmt': '带外管控',
};

export const NETWORK_ROLE_FILTER_OPTIONS: { value: NetworkRoleFilter; label: string }[] = [
  { value: 'ALL', label: '全部角色' },
  ...NETWORK_ROLES.map((role) => ({ value: role, label: NETWORK_ROLE_LABELS[role] })),
];

/** 硬件状态口径：状态徽标与状态筛选共用 */
export const NETWORK_STATUSES: HardwareStatus[] = [
  'normal',
  'warning',
  'critical',
  'offline',
];

export const NETWORK_STATUS_LABELS: Record<HardwareStatus, string> = {
  normal: '正常',
  warning: '告警',
  critical: '严重',
  offline: '离线',
};

export const NETWORK_STATUS_FILTER_OPTIONS: { value: NetworkStatusFilter; label: string }[] = [
  { value: 'ALL', label: '全部状态' },
  ...NETWORK_STATUSES.map((status) => ({ value: status, label: NETWORK_STATUS_LABELS[status] })),
];

export const INITIAL_NETWORKS: NetworkDevice[] = [
  {
    id: 'NET-01',
    name: '核心脊交换机 Spine-01',
    role: 'Spine Switch',
    model: 'Arista 7808R3 400G Fabric Switch',
    managementIp: '10.120.0.1',
    totalPorts: 128,
    activePorts: 112,
    uplinkSpeed: '400 Gbps',
    inboundGbps: 312.4,
    outboundGbps: 348.6,
    packetLossRate: 0.0001,
    status: 'normal',
    temperature: 41.2,
    bgpPeers: 32,
  },
  {
    id: 'NET-02',
    name: '核心脊交换机 Spine-02 (HA)',
    role: 'Spine Switch',
    model: 'Arista 7808R3 400G Fabric Switch',
    managementIp: '10.120.0.2',
    totalPorts: 128,
    activePorts: 112,
    uplinkSpeed: '400 Gbps',
    inboundGbps: 298.1,
    outboundGbps: 325.8,
    packetLossRate: 0.0001,
    status: 'normal',
    temperature: 40.8,
    bgpPeers: 32,
  },
  {
    id: 'NET-03',
    name: '计算区叶交换机 Leaf-A01',
    role: 'Leaf Switch',
    model: 'Cisco Nexus 9336C-FX2 100G',
    managementIp: '10.120.0.11',
    totalPorts: 48,
    activePorts: 44,
    uplinkSpeed: '200 Gbps',
    inboundGbps: 84.2,
    outboundGbps: 89.5,
    packetLossRate: 0.0002,
    status: 'normal',
    temperature: 38.6,
    bgpPeers: 4,
  },
  {
    id: 'NET-04',
    name: 'GPU区超算 RoCE 叶交换机 Leaf-GPU01',
    role: 'Leaf Switch',
    model: 'Mellanox SN4600 400G RoCEv2',
    managementIp: '10.120.0.21',
    totalPorts: 64,
    activePorts: 58,
    uplinkSpeed: '400 Gbps',
    inboundGbps: 285.0,
    outboundGbps: 294.2,
    packetLossRate: 0.0000,
    status: 'normal',
    temperature: 43.1,
    bgpPeers: 4,
  },
  {
    id: 'NET-05',
    name: '带外管控交换机 OOB-SW-01',
    role: 'Out-of-band Mgmt',
    model: 'Huawei CloudEngine S5735-L 1G/10G',
    managementIp: '10.120.100.1',
    totalPorts: 48,
    activePorts: 46,
    uplinkSpeed: '10 Gbps',
    inboundGbps: 2.1,
    outboundGbps: 2.8,
    packetLossRate: 0.0005,
    status: 'normal',
    temperature: 32.4,
    bgpPeers: 2,
  },
];

/** 由筛选后设备列表实时计算汇总：角色分布、端口在线率、流量合计与平均丢包率 */
export function summarizeNetworks(list: NetworkDevice[]): NetworkSummary {
  const activePorts = list.reduce((sum, n) => sum + n.activePorts, 0);
  const totalPorts = list.reduce((sum, n) => sum + n.totalPorts, 0);
  return {
    total: list.length,
    healthy: list.filter((n) => n.status === 'normal').length,
    byRole: NETWORK_ROLES.map((role) => ({
      role,
      count: list.filter((n) => n.role === role).length,
    })),
    activePorts,
    totalPorts,
    portUsageRate: totalPorts === 0 ? 0 : Math.round((activePorts / totalPorts) * 1000) / 10,
    inboundGbps: list.reduce((sum, n) => sum + n.inboundGbps, 0),
    outboundGbps: list.reduce((sum, n) => sum + n.outboundGbps, 0),
    avgPacketLossRate:
      list.length === 0
        ? 0
        : list.reduce((sum, n) => sum + n.packetLossRate, 0) / list.length,
    bgpPeers: list.reduce((sum, n) => sum + n.bgpPeers, 0),
    maxTemperature: list.reduce((max, n) => Math.max(max, n.temperature), 0),
  };
}

/** 带宽格式化：达到 1000 Gbps 时换算为 Tbps */
export function formatBandwidth(gbps: number): string {
  return gbps >= 1000 ? `${(gbps / 1000).toFixed(2)} Tbps` : `${gbps.toFixed(1)} Gbps`;
}

/** 丢包率格式化：保留四位小数百分比 */
export function formatPacketLoss(rate: number): string {
  return `${rate.toFixed(4)}%`;
}

/**
 * 协议健康卡口径：由当前选中设备的角色、丢包率与上行速率推导，
 * 带外管控设备不跑 RoCE / MLAG，按其实际用途给出对应说明。
 */
export function describeProtocolHealth(device: NetworkDevice): {
  roceValue: string;
  roceNote: string;
  lacpValue: string;
  lacpNote: string;
} {
  if (device.role === 'Out-of-band Mgmt') {
    return {
      roceValue: '不承载 RDMA 流量',
      roceNote: '仅带外管控与 BMC 通道',
      lacpValue: `${device.uplinkSpeed} 上行`,
      lacpNote: '管控网独立平面，不与业务面混跑',
    };
  }
  return {
    roceValue: device.packetLossRate === 0 ? '0 Drops / sec' : `丢包率 ${formatPacketLoss(device.packetLossRate)}`,
    roceNote: 'PFC 优先级流控使能',
    lacpValue: device.role === 'Spine Switch' ? '8x 100G MLAG 双活' : `${device.uplinkSpeed} 上行聚合`,
    lacpNote: device.role === 'Spine Switch' ? 'HA 冗余热切换延迟 < 5ms' : '双上行至核心脊交换机',
  };
}
