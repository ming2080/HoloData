// 账户管理数据模块：主机账户凭据清单、操作系统类型筛选口径与汇总计算
// 统一由此提供，视图只做展示与筛选联动。汇总条口径由筛选后列表实时计算，
// 新增、编辑、删除账户后随之更新，不再在视图里写死账户数据与类型清单。

import type {
  HostAccountItem,
  HostAccountSummary,
  HostOsType,
} from '../types';

export type HostOsTypeFilter = HostOsType | 'ALL';

/** 操作系统类型清单：新增 / 修改表单下拉与类型徽标共用 */
export const HOST_OS_TYPES: HostOsType[] = [
  'Linux',
  'Windows',
  'BMC/IPMI',
  'Kubernetes',
];

export const HOST_OS_TYPE_FILTER_OPTIONS: { value: HostOsTypeFilter; label: string }[] = [
  { value: 'ALL', label: '全部类型' },
  ...HOST_OS_TYPES.map((osType) => ({ value: osType, label: osType })),
];

export const INITIAL_HOST_ACCOUNTS: HostAccountItem[] = [
  {
    id: 'ACC-001',
    number: 1,
    hostName: 'gpu-cluster-node-01',
    managementIp: '10.120.99.15',
    osType: 'Linux',
    accountName: 'admin',
    createdAt: '2026-11-01 09:00:00',
    updater: '程总工',
    updatedAt: '2026-11-06 12:12:20',
    description: 'H800 算力节点 root 运维管理账号',
  },
  {
    id: 'ACC-002',
    number: 2,
    hostName: 'storage-nas-02',
    managementIp: '10.120.98.22',
    osType: 'Windows',
    accountName: 'administrator',
    createdAt: '2026-11-02 10:15:00',
    updater: '李健',
    updatedAt: '2026-11-06 11:30:15',
    description: 'Windows 存储网关域控管理员账户',
  },
  {
    id: 'ACC-003',
    number: 3,
    hostName: 'k8s-master-01',
    managementIp: '10.120.99.10',
    osType: 'Linux',
    accountName: 'root',
    createdAt: '2026-11-02 14:20:00',
    updater: '赵敏',
    updatedAt: '2026-11-05 16:40:10',
    description: 'Kubernetes 控制平面集群主节点超级账号',
  },
  {
    id: 'ACC-004',
    number: 4,
    hostName: 'db-pg-replica-03',
    managementIp: '10.120.99.40',
    osType: 'Linux',
    accountName: 'postgres',
    createdAt: '2026-11-03 08:30:00',
    updater: '郑秀',
    updatedAt: '2026-11-05 09:20:00',
    description: 'PostgreSQL 16 数据库实例管理账号',
  },
  {
    id: 'ACC-005',
    number: 5,
    hostName: 'switch-spine-01',
    managementIp: '10.120.254.1',
    osType: 'BMC/IPMI',
    accountName: 'sysop',
    createdAt: '2026-11-03 11:00:00',
    updater: '吴刚',
    updatedAt: '2026-11-04 15:10:00',
    description: '400G Spine 核心交换机带外网管账号',
  },
  {
    id: 'ACC-006',
    number: 6,
    hostName: 'clickhouse-lake-01',
    managementIp: '10.120.98.55',
    osType: 'Linux',
    accountName: 'default',
    createdAt: '2026-11-04 13:40:00',
    updater: '王芳',
    updatedAt: '2026-11-04 18:20:00',
    description: 'ClickHouse 数据湖分布式分析管理员账号',
  },
  {
    id: 'ACC-007',
    number: 7,
    hostName: 'gateway-nginx-01',
    managementIp: '10.120.99.88',
    osType: 'Linux',
    accountName: 'admin',
    createdAt: '2026-11-04 16:00:00',
    updater: '黄蓉',
    updatedAt: '2026-11-03 14:00:00',
    description: 'API 网关反向代理控制台管理员账号',
  },
  {
    id: 'ACC-008',
    number: 8,
    hostName: 'server-dell-r760',
    managementIp: '10.120.99.100',
    osType: 'BMC/IPMI',
    accountName: 'root',
    createdAt: '2026-11-05 09:10:00',
    updater: '李健',
    updatedAt: '2026-11-03 10:00:00',
    description: 'Dell iDRAC 带外控制器管理账号',
  },
];

/** 由筛选后账户列表实时计算汇总：总数、各类型分布、涉及主机与更新人、最近更新时间 */
export function summarizeHostAccounts(list: HostAccountItem[]): HostAccountSummary {
  const byOsType = HOST_OS_TYPES.map((osType) => ({
    osType,
    count: list.filter((a) => a.osType === osType).length,
  }));
  const latestUpdatedAt =
    list.length === 0
      ? '--'
      : list.reduce((latest, a) => (a.updatedAt > latest ? a.updatedAt : latest), list[0].updatedAt);
  return {
    total: list.length,
    byOsType,
    hostTotal: new Set(list.map((a) => a.hostName)).size,
    updaterTotal: new Set(list.map((a) => a.updater)).size,
    latestUpdatedAt,
  };
}
