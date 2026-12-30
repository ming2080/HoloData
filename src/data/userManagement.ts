// 用户账号管理数据模块：账号状态口径、筛选选项与汇总计算统一由此提供，
// 视图只做展示与筛选联动。汇总口径由筛选后列表实时计算，锁定 / 解锁、
// 重置 MFA 后随之更新，不再在视图里写死状态文案与统计数字。

import type {
  UserAccount,
  UserAccountStatus,
  UserAccountSummary,
} from '../types';

export type UserStatusFilter = UserAccountStatus | 'ALL';
export type UserMfaFilter = 'ALL' | 'enabled' | 'disabled';

export interface UserStatusMeta {
  label: string;
  badgeClass: string;
}

/** 账号状态口径：状态徽标与筛选下拉共用，停用与锁定不再混为一谈 */
export const USER_STATUS_META: Record<UserAccountStatus, UserStatusMeta> = {
  active: {
    label: '正常激活',
    badgeClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  suspended: {
    label: '已停用',
    badgeClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  locked: {
    label: '已锁定',
    badgeClass: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  },
};

export const USER_STATUS_FILTER_OPTIONS: { value: UserStatusFilter; label: string }[] = [
  { value: 'ALL', label: '全部状态' },
  ...(Object.keys(USER_STATUS_META) as UserAccountStatus[]).map((status) => ({
    value: status,
    label: USER_STATUS_META[status].label,
  })),
];

export const USER_MFA_FILTER_OPTIONS: { value: UserMfaFilter; label: string }[] = [
  { value: 'ALL', label: '全部 MFA' },
  { value: 'enabled', label: '已使能 MFA' },
  { value: 'disabled', label: '未开启 MFA' },
];

/** 部门筛选选项由当前账号列表推导，新增部门自动出现 */
export function buildDepartmentFilterOptions(
  users: UserAccount[],
): { value: string; label: string }[] {
  const departments = Array.from(new Set(users.map((u) => u.department))).sort();
  return [
    { value: 'ALL', label: '全部部门' },
    ...departments.map((department) => ({ value: department, label: department })),
  ];
}

export interface UserFilters {
  searchTerm: string;
  status: UserStatusFilter;
  mfa: UserMfaFilter;
  department: string;
}

export function filterUsers(users: UserAccount[], filters: UserFilters): UserAccount[] {
  const keyword = filters.searchTerm.trim().toLowerCase();
  return users.filter((u) => {
    if (filters.status !== 'ALL' && u.status !== filters.status) return false;
    if (filters.mfa === 'enabled' && !u.mfaEnabled) return false;
    if (filters.mfa === 'disabled' && u.mfaEnabled) return false;
    if (filters.department !== 'ALL' && u.department !== filters.department) return false;
    if (!keyword) return true;
    return (
      u.fullName.toLowerCase().includes(keyword) ||
      u.username.toLowerCase().includes(keyword) ||
      u.email.toLowerCase().includes(keyword) ||
      u.department.toLowerCase().includes(keyword) ||
      u.role.toLowerCase().includes(keyword)
    );
  });
}

export function summarizeUsers(users: UserAccount[]): UserAccountSummary {
  const mfaEnabledTotal = users.filter((u) => u.mfaEnabled).length;
  return {
    total: users.length,
    activeTotal: users.filter((u) => u.status === 'active').length,
    suspendedTotal: users.filter((u) => u.status === 'suspended').length,
    lockedTotal: users.filter((u) => u.status === 'locked').length,
    mfaEnabledTotal,
    mfaRate: users.length === 0 ? 0 : Math.round((mfaEnabledTotal / users.length) * 100),
    departmentTotal: new Set(users.map((u) => u.department)).size,
    roleTotal: new Set(users.map((u) => u.role)).size,
    latestLogin:
      users.length === 0
        ? '—'
        : users.reduce((latest, u) => (u.lastLogin > latest ? u.lastLogin : latest), users[0].lastLogin),
  };
}
