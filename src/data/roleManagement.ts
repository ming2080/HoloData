// 角色管理数据模块：岗位角色清单、状态与数据权限范围筛选口径、汇总计算
// 统一由此提供，视图只做展示与筛选联动。汇总条口径由筛选后列表实时计算，
// 新增、编辑、删除角色后随之更新，不再写死角色数与授权点数。

import type {
  RoleDataScope,
  RoleItem,
  RoleStatus,
  RoleSummary,
} from '../types';

export type RoleStatusFilter = RoleStatus | 'ALL';
export type RoleScopeFilter = RoleDataScope | 'ALL';

export const ROLE_STATUS_OPTIONS: { value: RoleStatusFilter; label: string }[] = [
  { value: 'ALL', label: '全部状态' },
  { value: '已启用', label: '已启用' },
  { value: '已停用', label: '已停用' },
];

export const ROLE_DATA_SCOPE_OPTIONS: RoleDataScope[] = [
  '全局算力集群',
  '本处室及下属科室',
  '已授权设备组',
  '仅限本人经办',
];

export const INITIAL_ROLES: RoleItem[] = [
  {
    id: 'ROLE-001',
    number: 1,
    roleCode: 'ROLE_SUPER_ADMIN',
    roleName: '超级管理员',
    permissionCount: 128,
    userCount: 2,
    dataScope: '全局算力集群',
    status: '已启用',
    updatedAt: '2026-11-06 14:20:00',
    description: '全域系统最高执行权限，包含基础设施配置、安全审计与敏感数据导出',
  },
  {
    id: 'ROLE-002',
    number: 2,
    roleCode: 'ROLE_SYS_ADMIN',
    roleName: '系统管理员',
    permissionCount: 96,
    userCount: 5,
    dataScope: '全局算力集群',
    status: '已启用',
    updatedAt: '2026-11-06 10:15:30',
    description: '负责服务器、网络、中间件与数据库系统运维与工单审批',
  },
  {
    id: 'ROLE-003',
    number: 3,
    roleCode: 'ROLE_SEC_AUDITOR',
    roleName: '安全审计员',
    permissionCount: 42,
    userCount: 3,
    dataScope: '全局算力集群',
    status: '已启用',
    updatedAt: '2026-11-05 16:45:12',
    description: '查阅全链路操作审计日志、配置 Diff、安全事件复盘与合规存证',
  },
  {
    id: 'ROLE-004',
    number: 4,
    roleCode: 'ROLE_SENIOR_OPS',
    roleName: '高级运维工程师',
    permissionCount: 75,
    userCount: 12,
    dataScope: '本处室及下属科室',
    status: '已启用',
    updatedAt: '2026-11-05 09:30:00',
    description: '执行设备巡检、容器调优、告警处置与变更工单提交',
  },
  {
    id: 'ROLE-005',
    number: 5,
    roleCode: 'ROLE_DBA_ADMIN',
    roleName: '数据库管理员 (DBA)',
    permissionCount: 68,
    userCount: 4,
    dataScope: '已授权设备组',
    status: '已启用',
    updatedAt: '2026-11-04 11:20:45',
    description: '负责 ClickHouse、Doris 与 PostgreSQL 实例运维、SQL 优化与慢日志分析',
  },
  {
    id: 'ROLE-006',
    number: 6,
    roleCode: 'ROLE_NET_ENGINEER',
    roleName: '网络运维工程师',
    permissionCount: 55,
    userCount: 6,
    dataScope: '已授权设备组',
    status: '已启用',
    updatedAt: '2026-11-04 15:10:00',
    description: '管控 Spine/Leaf 核心交换机、端口遥测与 400G 无损以太网 Fabric',
  },
  {
    id: 'ROLE-007',
    number: 7,
    roleCode: 'ROLE_JUNIOR_OPS',
    roleName: '普通运维员',
    permissionCount: 32,
    userCount: 18,
    dataScope: '仅限本人经办',
    status: '已启用',
    updatedAt: '2026-11-03 17:00:00',
    description: '日常设备状态巡视、基础告警响应与简单工单回复',
  },
  {
    id: 'ROLE-008',
    number: 8,
    roleCode: 'ROLE_GUEST_OBSERVER',
    roleName: '只读观察员',
    permissionCount: 15,
    userCount: 8,
    dataScope: '全局算力集群',
    status: '已启用',
    updatedAt: '2026-11-02 08:30:00',
    description: '看板全景可视化呈现，禁止任何写操作与配置修改',
  },
  {
    id: 'ROLE-009',
    number: 9,
    roleCode: 'ROLE_TEST_SANDBOX',
    roleName: '测试沙盒演练角色',
    permissionCount: 20,
    userCount: 0,
    dataScope: '仅限本人经办',
    status: '已停用',
    updatedAt: '2026-11-01 12:00:00',
    description: '演练环境临时角色，包含基础隔离算力单元调配权限',
  },
];

/** 由筛选后角色列表实时计算汇总：启停分布、关联人员与授权点数合计、各权限范围条数 */
export const summarizeRoles = (roles: RoleItem[]): RoleSummary => {
  const enabled = roles.filter((r) => r.status === '已启用').length;
  const permissionTotal = roles.reduce((sum, r) => sum + r.permissionCount, 0);
  return {
    total: roles.length,
    enabled,
    disabled: roles.length - enabled,
    enabledRate:
      roles.length === 0 ? 0 : Math.round((enabled / roles.length) * 1000) / 10,
    userTotal: roles.reduce((sum, r) => sum + r.userCount, 0),
    permissionTotal,
    avgPermission:
      roles.length === 0
        ? 0
        : Math.round((permissionTotal / roles.length) * 10) / 10,
    byScope: ROLE_DATA_SCOPE_OPTIONS.map((scope) => ({
      scope,
      count: roles.filter((r) => r.dataScope === scope).length,
    })).filter((entry) => entry.count > 0),
  };
};
