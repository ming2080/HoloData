// 告警策略页的数据计算模块：顶部 KPI 与级别分布全部由过滤规则列表实时计算，
// 不在视图里写死统计值；新增、删除与修改启用状态后 KPI 随列表联动变化。
//
// 口径（按过滤规则列表的 status / severity / suppressedCount 字段）：
// - 生效过滤规则数：状态为「已启用」的规则数
// - 今日抑制无效告警：已启用规则的累计抑制数（suppressedCount）之和；
//   已停用规则的抑制数不计入（当前两条已停用规则的抑制数均为 0）
// - 规则启用率：已启用规则数占规则总数的比例（0 条时为 0%）；
//   原写死的「告警风暴降噪率 84.5%」在站内没有可算的分母（无告警总量数据），
//   改为列表可算的启用率，新增 / 删除 / 改状态后联动变化
// - 级别分布：按重大 / 严重 / 一般 / 轻微 / 消息统计规则数与累计抑制数，
//   点击某级别可联动表格的级别筛选
// - 平均去重耗时仍为平台基线统计值，规则列表里没有对应字段，暂不纳入计算。
//
import type { AlarmFilterRuleItem } from '../types';

export type { AlarmFilterRuleItem };

export const INITIAL_FILTER_RULES_LIST: AlarmFilterRuleItem[] = [
  {
    id: 'RULE-2026-001',
    ruleCode: 'FLT-001',
    contentPattern: '服务器内存溢出告警',
    sourcePattern: 'web-server-*.tj.node',
    severity: '严重',
    status: '已启用',
    addTime: '2026/10/15 09:30:00',
    filterAction: '分钟级阈值抑制',
    suppressedCount: 1240,
  },
  {
    id: 'RULE-2026-002',
    ruleCode: 'FLT-002',
    contentPattern: '设备告警',
    sourcePattern: 'rfid-reader-gate-*',
    severity: '重大',
    status: '已启用',
    addTime: '2026/10/18 14:20:00',
    filterAction: '30秒闪断静音',
    suppressedCount: 3850,
  },
  {
    id: 'RULE-2026-003',
    ruleCode: 'FLT-003',
    contentPattern: '服务器内存溢出告警',
    sourcePattern: 'rfid-antenna-array-*',
    severity: '消息',
    status: '已启用',
    addTime: '2026/10/22 11:15:00',
    filterAction: '平滑滤波抑制',
    suppressedCount: 680,
  },
  {
    id: 'RULE-2026-004',
    ruleCode: 'FLT-004',
    contentPattern: '设备告警',
    sourcePattern: 'db-cluster-master-*',
    severity: '严重',
    status: '已启用',
    addTime: '2026/10/25 16:40:00',
    filterAction: '5秒内自动静音',
    suppressedCount: 920,
  },
  {
    id: 'RULE-2026-005',
    ruleCode: 'FLT-005',
    contentPattern: 'PoE网口物理链路丢包',
    sourcePattern: 'edge-controller-master-*',
    severity: '轻微',
    status: '已启用',
    addTime: '2026/10/28 10:05:00',
    filterAction: '告警合并汇总',
    suppressedCount: 2150,
  },
  {
    id: 'RULE-2026-006',
    ruleCode: 'FLT-006',
    contentPattern: 'Kafka 消息积压量过高',
    sourcePattern: 'kafka-broker-*.tj.cluster',
    severity: '一般',
    status: '已启用',
    addTime: '2026/10/30 08:50:00',
    filterAction: '重平衡窗口抑制',
    suppressedCount: 1480,
  },
  {
    id: 'RULE-2026-007',
    ruleCode: 'FLT-007',
    contentPattern: '设备芯片温度过高告警',
    sourcePattern: 'rv-coder-allinone-*',
    severity: '消息',
    status: '已启用',
    addTime: '2026/11/01 15:12:00',
    filterAction: '低于60°C静音',
    suppressedCount: 410,
  },
  {
    id: 'RULE-2026-008',
    ruleCode: 'FLT-008',
    contentPattern: 'Redis 缓存命中率异常下降',
    sourcePattern: 'redis-cluster-node-*',
    severity: '轻微',
    status: '已停用',
    addTime: '2026/11/02 17:30:00',
    filterAction: '启动窗口过滤',
    suppressedCount: 0,
  },
  {
    id: 'RULE-2026-009',
    ruleCode: 'FLT-009',
    contentPattern: '服务器 CPU 利用率持续 > 95%',
    sourcePattern: 'k8s-node-worker-*',
    severity: '严重',
    status: '已启用',
    addTime: '2026/11/03 12:00:00',
    filterAction: 'Crontab 窗口静音',
    suppressedCount: 890,
  },
  {
    id: 'RULE-2026-010',
    ruleCode: 'FLT-010',
    contentPattern: '光纤交换机端口链路闪断',
    sourcePattern: 'sw-san-cisco-*',
    severity: '重大',
    status: '已启用',
    addTime: '2026/11/04 09:10:00',
    filterAction: '双路备份抑制',
    suppressedCount: 320,
  },
  {
    id: 'RULE-2026-011',
    ruleCode: 'FLT-011',
    contentPattern: '存储阵列坏道 ECC 纠错告警',
    sourcePattern: 'san-storage-pool-*',
    severity: '一般',
    status: '已启用',
    addTime: '2026/11/04 14:00:00',
    filterAction: '维护期静音',
    suppressedCount: 510,
  },
  {
    id: 'RULE-2026-012',
    ruleCode: 'FLT-012',
    contentPattern: 'API 接口响应延迟超 2000ms',
    sourcePattern: 'gateway-nginx-*',
    severity: '轻微',
    status: '已启用',
    addTime: '2026/11/04 18:25:00',
    filterAction: '限流队列抑制',
    suppressedCount: 4200,
  },
  {
    id: 'RULE-2026-013',
    ruleCode: 'FLT-013',
    contentPattern: '服务器磁盘空间不足告警 (>90%)',
    sourcePattern: 'log-analytics-node-*',
    severity: '严重',
    status: '已启用',
    addTime: '2026/11/05 08:30:00',
    filterAction: '自动轮转抑制',
    suppressedCount: 740,
  },
  {
    id: 'RULE-2026-014',
    ruleCode: 'FLT-014',
    contentPattern: 'RFID 标签高频重复读取去重',
    sourcePattern: 'rfid-reader-gate-08',
    severity: '消息',
    status: '已启用',
    addTime: '2026/11/05 10:15:00',
    filterAction: '毫秒级去重',
    suppressedCount: 15600,
  },
  {
    id: 'RULE-2026-015',
    ruleCode: 'FLT-015',
    contentPattern: '核心路由器 UPS 电压微幅抖动',
    sourcePattern: 'router-core-huawei-*',
    severity: '重大',
    status: '已停用',
    addTime: '2026/11/05 11:50:00',
    filterAction: '稳压静音',
    suppressedCount: 0,
  },
  {
    id: 'RULE-2026-016',
    ruleCode: 'FLT-016',
    contentPattern: 'MySQL 慢查询批处理时段告警',
    sourcePattern: 'db-cluster-slave-*',
    severity: '一般',
    status: '已启用',
    addTime: '2026/11/05 13:40:00',
    filterAction: '夜间批处理静音',
    suppressedCount: 1120,
  },
  {
    id: 'RULE-2026-017',
    ruleCode: 'FLT-017',
    contentPattern: '机房防爆电磁波瞬态噪声过滤',
    sourcePattern: 'cabinet-sensor-rack-*',
    severity: '轻微',
    status: '已启用',
    addTime: '2026/11/05 15:20:00',
    filterAction: '带通滤波降噪',
    suppressedCount: 2340,
  },
  {
    id: 'RULE-2026-018',
    ruleCode: 'FLT-018',
    contentPattern: 'Eureka 心跳续约微延迟规则',
    sourcePattern: 'eureka-server-cluster',
    severity: '严重',
    status: '已启用',
    addTime: '2026/11/05 16:05:00',
    filterAction: '续约窗口抑制',
    suppressedCount: 810,
  },
  {
    id: 'RULE-2026-019',
    ruleCode: 'FLT-019',
    contentPattern: 'AI 视觉镜头掉帧瞬时恢复规则',
    sourcePattern: 'ai-vision-camera-*',
    severity: '消息',
    status: '已启用',
    addTime: '2026/11/05 17:30:00',
    filterAction: '补帧恢复静音',
    suppressedCount: 3100,
  },
  {
    id: 'RULE-2026-020',
    ruleCode: 'FLT-020',
    contentPattern: '防火墙长连接会话超时释放过滤',
    sourcePattern: 'firewall-paloalto-*',
    severity: '重大',
    status: '已启用',
    addTime: '2026/11/05 19:10:00',
    filterAction: '超时会话抑制',
    suppressedCount: 650,
  },
];

export interface PolicyKpis {
  totalRules: number;
  enabledRules: number;
  disabledRules: number;
  /** 规则启用率，0-100 */
  enabledRate: number;
  /** 已启用规则的累计抑制数之和 */
  totalSuppressed: number;
}

export function calcPolicyKpis(rules: AlarmFilterRuleItem[]): PolicyKpis {
  const totalRules = rules.length;
  const enabledRules = rules.filter((r) => r.status === '已启用');
  const totalSuppressed = enabledRules.reduce((sum, r) => sum + r.suppressedCount, 0);
  return {
    totalRules,
    enabledRules: enabledRules.length,
    disabledRules: totalRules - enabledRules.length,
    enabledRate: totalRules === 0 ? 0 : (enabledRules.length / totalRules) * 100,
    totalSuppressed,
  };
}

export interface SeverityCount {
  severity: AlarmFilterRuleItem['severity'];
  count: number;
  suppressed: number;
}

const SEVERITY_ORDER: AlarmFilterRuleItem['severity'][] = ['重大', '严重', '一般', '轻微', '消息'];

export function countRulesBySeverity(rules: AlarmFilterRuleItem[]): SeverityCount[] {
  return SEVERITY_ORDER.map((severity) => {
    const group = rules.filter((r) => r.severity === severity);
    return {
      severity,
      count: group.length,
      suppressed: group.reduce((sum, r) => sum + r.suppressedCount, 0),
    };
  });
}
