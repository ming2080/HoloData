// 审计日志数据模块：动作类型清单（含中文说明）与汇总统计均由本模块提供，
// 视图只做展示与筛选联动，不再内联写死下拉选项。
// 注意：类型联合里包含 SYSTEM_REBOOT，旧下拉漏了这一项，现由清单统一补齐。

import type { AuditLog } from '../types';

export type AuditActionType = AuditLog['actionType'];
export type AuditStatus = AuditLog['status'];

export interface AuditActionTypeOption {
  value: AuditActionType;
  label: string;
}

export const AUDIT_ACTION_TYPES: AuditActionTypeOption[] = [
  { value: 'LOGIN', label: 'LOGIN 登录接入' },
  { value: 'CONFIG_CHANGE', label: 'CONFIG_CHANGE 配置热更新' },
  { value: 'PERM_GRANT', label: 'PERM_GRANT 授权审批' },
  { value: 'WORK_ORDER', label: 'WORK_ORDER 工单处置' },
  { value: 'RESTART', label: 'RESTART 滚动重启' },
  { value: 'SYSTEM_REBOOT', label: 'SYSTEM_REBOOT 系统重启' },
];

export interface AuditSummary {
  total: number;
  success: number;
  failed: number;
  denied: number;
  // 成功率（百分比，保留一位小数）；无记录时为 0
  successRate: number;
  operatorCount: number;
  sourceIpCount: number;
  byType: { type: AuditActionType; label: string; count: number }[];
}

// 由筛选后列表实时计算：结果分布、成功率、操作人与源 IP 去重数、各动作类型条数
export function calcAuditSummary(logs: AuditLog[]): AuditSummary {
  const byTypeMap = new Map<AuditActionType, number>();
  const operators = new Set<string>();
  const sourceIps = new Set<string>();
  let success = 0;
  let failed = 0;
  let denied = 0;
  for (const log of logs) {
    if (log.status === 'SUCCESS') {
      success += 1;
    } else if (log.status === 'DENIED') {
      denied += 1;
    } else {
      failed += 1;
    }
    operators.add(log.operator);
    sourceIps.add(log.operatorIp);
    byTypeMap.set(log.actionType, (byTypeMap.get(log.actionType) ?? 0) + 1);
  }
  return {
    total: logs.length,
    success,
    failed,
    denied,
    successRate:
      logs.length === 0 ? 0 : Math.round((success / logs.length) * 1000) / 10,
    operatorCount: operators.size,
    sourceIpCount: sourceIps.size,
    byType: AUDIT_ACTION_TYPES.map((option) => ({
      type: option.value,
      label: option.label,
      count: byTypeMap.get(option.value) ?? 0,
    })).filter((entry) => entry.count > 0),
  };
}
