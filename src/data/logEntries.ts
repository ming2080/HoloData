// 日志管理页的数据模块：日志条目、筛选与汇总统计全部由日志列表实时计算，
// 不在视图里写死数字；此前问题：
// - 顶部「2026-11-01 至 2026-11-06」只是一个自由文本输入框，改了也不过滤，
//   时间范围筛选是摆设；
// - 页脚只显示筛选后条数，没有涉及模块 / 操作人员 / 时间跨度等汇总口径。
//
// 口径：
// - 时间戳为 'YYYY-MM-DD HH:mm:ss' 字符串，起止日期按日期部分做字典序比较；
//   起止日期为空表示不限；起止日期填反时自动交换，保证不筛出空结果。
// - 汇总统计全部由筛选后的日志列表计算：条数、涉及模块数、涉及操作人数、
//   最早与最晚时间戳；空列表时最早/最晚显示 '--'。

import type { LogEntryItem } from '../types';

export const INITIAL_LOG_ITEMS: LogEntryItem[] = [
  {
    id: 'LOG-001',
    number: 1,
    moduleName: '控制平面组件',
    operator: '程总工',
    timestamp: '2026-11-06 14:20:15',
    systemCategory: '容器集群系统',
    actionDetail: 'Kubernetes v1.30 控制平面 etcd 数据库全量快照备份',
  },
  {
    id: 'LOG-002',
    number: 2,
    moduleName: '算力调度引擎',
    operator: '李健',
    timestamp: '2026-11-06 13:10:42',
    systemCategory: 'AI算力调度系统',
    actionDetail: 'H800 GPU 智算集群算力配额限额策略调整',
  },
  {
    id: 'LOG-003',
    number: 3,
    moduleName: '存储阵列网关',
    operator: '张伟',
    timestamp: '2026-11-06 11:05:30',
    systemCategory: '存储与数据湖系统',
    actionDetail: 'NVMe-oF 存储卷冷热分层策略与 SMART 状态巡检',
  },
  {
    id: 'LOG-004',
    number: 4,
    moduleName: '等保合规审计',
    operator: '王芳',
    timestamp: '2026-11-05 16:50:22',
    systemCategory: '网络与安全防护系统',
    actionDetail: '防火墙访问控制列表 (ACL) 合规检测与安全扫描',
  },
  {
    id: 'LOG-005',
    number: 5,
    moduleName: 'CMDB 配置中心',
    operator: '陈明',
    timestamp: '2026-11-05 10:15:00',
    systemCategory: 'CMDB配置系统',
    actionDetail: '400G 无损以太网 Spine-Leaf 资产拓扑自动发现',
  },
  {
    id: 'LOG-006',
    number: 6,
    moduleName: '控制平面组件',
    operator: '赵敏',
    timestamp: '2026-11-04 15:40:11',
    systemCategory: '容器集群系统',
    actionDetail: 'Cilium eBPF CNI 网络策略下发与路由表同步',
  },
  {
    id: 'LOG-007',
    number: 7,
    moduleName: '算力调度引擎',
    operator: '孙杰',
    timestamp: '2026-11-04 09:25:00',
    systemCategory: 'AI算力调度系统',
    actionDetail: '工业 RFID 读写器天线驻波比校准指令下发',
  },
  {
    id: 'LOG-008',
    number: 8,
    moduleName: '存储阵列网关',
    operator: '周涛',
    timestamp: '2026-11-03 17:00:55',
    systemCategory: '存储与数据湖系统',
    actionDetail: 'ClickHouse 数据湖集群冷热数据归档任务触发',
  },
  {
    id: 'LOG-009',
    number: 9,
    moduleName: '等保合规审计',
    operator: '吴强',
    timestamp: '2026-11-03 11:30:20',
    systemCategory: '网络与安全防护系统',
    actionDetail: 'MFA 多因子认证策略配置更新与凭据吊销',
  },
  {
    id: 'LOG-010',
    number: 10,
    moduleName: 'CMDB 配置中心',
    operator: '郑秀',
    timestamp: '2026-11-02 14:10:00',
    systemCategory: 'CMDB配置系统',
    actionDetail: 'PostgreSQL 16 主备复制集群故障转移演练',
  },
  {
    id: 'LOG-011',
    number: 11,
    moduleName: '控制平面组件',
    operator: '刘磊',
    timestamp: '2026-11-01 10:00:00',
    systemCategory: '容器集群系统',
    actionDetail: '集群节点证书到期自动轮换与安全校验',
  },
];

export interface LogFilters {
  systemCategory: string;
  moduleSearch: string;
  operatorFilter: string;
  startDate: string;
  endDate: string;
}

export const ALL_SYSTEM_CATEGORIES = 'ALL';
export const ALL_OPERATORS = '全部操作人员';

// 时间范围筛选真正接入联动：起止日期按时间戳的日期部分比较，
// 空值不限；起止填反时自动交换，避免误筛出空结果。
export function filterLogEntries(logs: LogEntryItem[], filters: LogFilters): LogEntryItem[] {
  let start = filters.startDate;
  let end = filters.endDate;
  if (start && end && start > end) {
    [start, end] = [end, start];
  }
  return logs.filter((item) => {
    const matchTree =
      filters.systemCategory === ALL_SYSTEM_CATEGORIES ||
      item.systemCategory === filters.systemCategory;
    const matchModule =
      item.moduleName.toLowerCase().includes(filters.moduleSearch.toLowerCase()) ||
      item.actionDetail.toLowerCase().includes(filters.moduleSearch.toLowerCase());
    const matchOperator =
      filters.operatorFilter === ALL_OPERATORS || item.operator === filters.operatorFilter;
    const logDate = item.timestamp.slice(0, 10);
    const matchStart = !start || logDate >= start;
    const matchEnd = !end || logDate <= end;
    return matchTree && matchModule && matchOperator && matchStart && matchEnd;
  });
}

export interface LogStats {
  total: number;
  moduleCount: number;
  operatorCount: number;
  earliest: string;
  latest: string;
}

// 汇总统计由筛选后的日志列表实时计算，筛选条件变化时同步联动。
export function computeLogStats(logs: LogEntryItem[]): LogStats {
  if (logs.length === 0) {
    return { total: 0, moduleCount: 0, operatorCount: 0, earliest: '--', latest: '--' };
  }
  const timestamps = logs.map((l) => l.timestamp);
  return {
    total: logs.length,
    moduleCount: new Set(logs.map((l) => l.moduleName)).size,
    operatorCount: new Set(logs.map((l) => l.operator)).size,
    earliest: timestamps.reduce((a, b) => (a < b ? a : b)),
    latest: timestamps.reduce((a, b) => (a > b ? a : b)),
  };
}
