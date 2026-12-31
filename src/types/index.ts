export type MenuKey =
  // 1. 集中监控 (二级菜单: IT设备监控、操作系统监控、容器监控、中间件监控、数据库监控、电子标识设备监控)
  | 'mon_it'
  | 'mon_it_network'
  | 'mon_it_server'
  | 'mon_it_stats'
  | 'mon_os'
  | 'mon_os_system'
  | 'mon_os_stats'
  | 'mon_container'
  | 'mon_container_data'
  | 'mon_container_stats'
  | 'mon_middleware'
  | 'mon_mw_web'
  | 'mon_mw_msg'
  | 'mon_mw_cache'
  | 'mon_mw_stats'
  | 'mon_database'
  | 'mon_db_data'
  | 'mon_db_stats'
  | 'mon_rfid'
  | 'mon_rfid_device'
  | 'mon_rfid_readrate'
  | 'mon_rfid_inspection'
  | 'mon_rfid_stats'
  | 'mon_rfid_alarms'
  | 'mon_alarm'
  | 'mon_alarm_info'
  | 'mon_alarm_rules'
  | 'mon_alarm_active'
  | 'mon_alarm_history'
  | 'mon_alarm_policy'
  // 兼容直接子页面
  | 'overview_cockpit'
  | 'overview_realtime'
  | 'hw_servers'
  | 'hw_storage'
  | 'hw_network'
  | 'hw_racks'
  | 'sw_bigdata'
  | 'sw_compute'
  | 'sw_queues'
  | 'sw_analytics'
  // 2. 事件中心 (待办事件、已办事件、所有事件、事件回顾、事件统计)
  | 'evt_todo'
  | 'evt_done'
  | 'evt_all'
  | 'evt_review'
  | 'evt_stats'
  | 'alarm_active'
  | 'alarm_history'
  | 'alarm_policy'
  // 3. 工单管理 (二级: 工单管理, 变更工单回顾)
  | 'wo_mgr'
  | 'wo_my'
  | 'wo_pending'
  | 'wo_done'
  | 'wo_all'
  | 'wo_reply'
  | 'wo_change_review'
  | 'wo_change_mgr'
  | 'wo_stats'
  | 'wo_lifecycle'
  | 'wo_analytics'
  // 4. 知识库
  | 'kb_list'
  | 'kb_troubleshooting'
  | 'kb_sop'
  | 'kb_drills'
  | 'kb_docs'
  // 5. 配置管理
  | 'cfg_items'
  | 'cfg_project'
  | 'cfg_params'
  | 'cfg_agents'
  | 'cfg_backup'
  // 6. 系统管理
  | 'sec_personnel'
  | 'sec_users'
  | 'sec_org'
  | 'sec_roles'
  | 'sec_resources'
  | 'sec_settings'
  | 'sec_logs'
  | 'sec_audit'
  | 'sec_accounts'
  | 'sec_sys_params'
  | 'sec_data_dicts';

export interface OperatingSystemMetric {
  id: string;
  hostname: string;
  ip: string;
  osName: string;
  kernelVersion: string;
  loadAvg1m: number;
  loadAvg5m: number;
  loadAvg15m: number;
  processCount: number;
  threadCount: number;
  contextSwitchesPerSec: number;
  memTotalGB: number;
  memUsedGB: number;
  memCachedGB: number;
  memBuffersGB: number;
  swapTotalGB: number;
  swapUsedGB: number;
  mounts: {
    mountPoint: string;
    device: string;
    fsType: string;
    totalGB: number;
    usedGB: number;
    inodesUsedPercent: number;
    ioAwaitMs: number;
  }[];
  systemServices: {
    name: string;
    status: 'active' | 'failed' | 'inactive';
    description: string;
  }[];
}

export interface ContainerWorkload {
  id: string;
  name: string;
  namespace: string;
  type: 'Deployment' | 'StatefulSet' | 'DaemonSet' | 'Job';
  readyReplicas: number;
  totalReplicas: number;
  cpuRequestCores: number;
  cpuLimitCores: number;
  cpuUsageCores: number;
  cpuThrottleRate: number; // percentage
  memoryRequestGB: number;
  memoryLimitGB: number;
  memoryUsageGB: number;
  restarts24h: number;
  status: 'Running' | 'Degraded' | 'Pending' | 'Completed';
  nodePlacement: string;
  image: string;
}

export interface DatabaseInstance {
  id: string;
  name: string;
  engine: 'ClickHouse OLAP' | 'Apache Doris' | 'PostgreSQL 16' | 'Redis 7.2 Cluster' | 'MySQL 8.4';
  role: 'Cluster Shards' | 'Master' | 'Replica' | 'Coordinator';
  version: string;
  endpoint: string;
  activeConnections: number;
  maxConnections: number;
  qps: number;
  tps: number;
  avgLatencyMs: number;
  p99LatencyMs: number;
  cacheHitRate: number;
  dataSizeGB: number;
  status: 'healthy' | 'warning' | 'critical';
  slowQueryCount: number;
}

export interface ElectronicTagDevice {
  id: string;
  name: string;
  deviceType: '解析递归节点' | '工业RFID读写器' | '边缘标识IoT网关' | '激光/喷码标识赋码机';
  model: string;
  ipAddress: string;
  macAddress: string;
  location: string;
  status: 'online' | 'warning' | 'offline';
  firmwareVersion: string;
  throughputPerSec: number; // QPS or Tag/s
  latencyMs: number;
  rssiSignalDbm?: number; // for RFID
  successRate: number;
  dailyResolvedCount: number;
  lastHeartbeat: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: '故障排障' | '标准作业SOP' | '应急预案' | '架构文档';
  author: string;
  updateTime: string;
  tags: string[];
  views: number;
  likes: number;
  summary: string;
  content: string[];
}

export interface MenuItem {
  key: MenuKey;
  label: string;
  description: string;
  children?: {
    key: MenuKey;
    label: string;
    description: string;
  }[];
}

export interface MenuGroup {
  key: string;
  label: string;
  iconName: string;
  badge?: number;
  children: MenuItem[];
}

export type HardwareStatus = 'normal' | 'warning' | 'critical' | 'offline';

export type ServerRole = 'Master' | 'Compute-Worker' | 'Storage-Worker' | 'GPU-AI' | 'Gateway';

export interface ServerNode {
  id: string;
  hostname: string;
  ip: string;
  bmcIp: string;
  rack: string;
  rackUnit: string;
  model: string;
  role: ServerRole;
  cpuModel: string;
  cpuCores: number;
  cpuUsage: number;
  cpuTemp: number; // Celsius
  memTotalGB: number;
  memUsedGB: number;
  diskTotalTB: number;
  diskUsedTB: number;
  fanSpeedRpm: number;
  powerWatts: number;
  gpuInfo?: {
    model: string;
    count: number;
    usage: number;
    temp: number;
  };
  status: HardwareStatus;
  uptimeDays: number;
  os: string;
  kernel: string;
  nics: {
    name: string;
    speed: string;
    rxMbps: number;
    txMbps: number;
    status: 'up' | 'down';
  }[];
}

// 实时指标页：单个节点的遥测基线（NVMe IOPS、Kafka 堆积、Flink 检查点等），
// 视图按选中节点取基线，再按当前负载波动换算，不在视图里写死数值。
export interface NodeTelemetry {
  serverId: string;
  nvmeIops: number;
  readLatencyMs: number;
  writeLatencyMs: number;
  kafkaLag: number;
  consumeLatencyMs: number;
  checkpointMs: number;
}

export interface StorageDevice {
  id: string;
  name: string;
  type: 'NVMe-oF Array' | 'Ceph Distributed Pool' | 'Enterprise SAN' | 'High-Cap DAS';
  vendor: string;
  capacityTB: number;
  usedTB: number;
  iops: number;
  readLatencyMs: number;
  writeLatencyMs: number;
  raidType: string;
  healthScore: number;
  status: HardwareStatus;
  temperature: number;
  rebuildProgress?: number;
}

// 存储监控页：状态与类型筛选取值（all 表示不筛选），以及筛选后汇总口径
export type StorageStatusFilter = 'all' | HardwareStatus;
export type StorageTypeFilter = 'all' | StorageDevice['type'];

export interface StorageSummary {
  total: number;
  healthy: number;
  rebuilding: number;
  capacityTB: number;
  usedTB: number;
  usageRate: number;
  totalIops: number;
  avgReadLatencyMs: number;
  avgWriteLatencyMs: number;
  avgHealthScore: number;
}

/** 网络设备角色：核心脊 / 计算区叶 / 边界网关 / 带外管控 */
export type NetworkRole =
  | 'Spine Switch'
  | 'Leaf Switch'
  | 'Border Gateway'
  | 'Out-of-band Mgmt';

export interface NetworkDevice {
  id: string;
  name: string;
  role: NetworkRole;
  model: string;
  managementIp: string;
  totalPorts: number;
  activePorts: number;
  uplinkSpeed: string;
  inboundGbps: number;
  outboundGbps: number;
  packetLossRate: number;
  status: HardwareStatus;
  temperature: number;
  bgpPeers: number;
}

export interface RackUnit {
  uSlot: number;
  nodeId?: string;
  hostname?: string;
  role?: string;
  status: 'occupied' | 'empty' | 'reserved';
  nodeStatus?: HardwareStatus;
}

export interface DatacenterRack {
  id: string;
  name: string;
  zone: string;
  totalU: number;
  occupiedU: number;
  powerLoadKW: number;
  maxPowerKW: number;
  inletTempC: number;
  exhaustTempC: number;
  units: RackUnit[];
}

export interface SoftwareComponent {
  id: string;
  name: string;
  category: 'bigdata' | 'compute' | 'queue' | 'analytics';
  version: string;
  role: 'Master-Slave' | 'Distributed Clustered' | 'Quorum Consensus' | 'Stand-alone';
  activeNodes: number;
  totalNodes: number;
  jvmHeapUsedGB: number;
  jvmHeapMaxGB: number;
  gcPauseMs: number;
  qps: number;
  status: 'healthy' | 'degraded' | 'critical' | 'stopped';
  leaderNode: string;
  uptimeHours: number;
  healthMetrics: {
    label: string;
    value: string;
    status: 'good' | 'warn' | 'bad';
  }[];
}

export type ComputeEngineName =
  | 'Apache Flink 1.19'
  | 'Apache Spark 3.5'
  | 'Ray 2.10'
  | 'Trino 440';

export type ComputeJobType =
  | 'Streaming'
  | 'Batch'
  | 'Micro-batch'
  | 'Interactive SQL';

export type ComputeJobStatus =
  | 'RUNNING'
  | 'FINISHED'
  | 'FAILED'
  | 'RESTARTING';

export type ComputeBackpressure = 'NONE' | 'LOW' | 'HIGH';

export interface ComputeJob {
  id: string;
  engine: ComputeEngineName;
  name: string;
  type: ComputeJobType;
  parallelism: number;
  allocatedCores: number;
  allocatedMemoryGB: number;
  startTime: string;
  duration: string;
  status: ComputeJobStatus;
  recordsPerSec: number;
  checkpointLatencyMs?: number;
  backpressure: ComputeBackpressure;
}

/** 计算引擎页汇总：全部由筛选后作业列表实时计算 */
export interface ComputeJobSummary {
  total: number; // 筛选后作业数
  runningTotal: number; // 运行中作业数
  streamingTotal: number; // 流计算作业数
  totalRecordsPerSec: number; // 处理速率合计（条/秒）
  totalCores: number; // 分配算力合计（Cores）
  totalMemoryGB: number; // 分配内存合计（GB）
  backpressureTotal: number; // 存在反压（LOW/HIGH）的作业数
  avgCheckpointLatencyMs: number | null; // 检查点平均延迟，无数据时为 null
  byEngine: { engine: ComputeEngineName; count: number }[]; // 各引擎作业数
  byStatus: { status: ComputeJobStatus; count: number }[]; // 各状态作业数
}

export interface MessageQueueTopic {
  topic: string;
  cluster: string;
  partitions: number;
  replicationFactor: number;
  messagesInSec: number;
  bytesInSecMB: number;
  consumerGroups: number;
  totalLag: number;
  retentionHours: number;
  status: 'healthy' | 'lagging' | 'degraded';
}

export interface AnalyticalQuery {
  queryId: string;
  engine: 'ClickHouse' | 'StarRocks' | 'Apache Doris' | 'Hive on Tez';
  user: string;
  database: string;
  durationMs: number;
  scannedRows: string;
  scannedBytesMB: number;
  memoryPeakMB: number;
  status: 'EXECUTING' | 'SUCCESS' | 'SLOW' | 'KILLED';
  submittedAt: string;
}

// 分析引擎页指标卡片（引擎指标条带）：数值来自引擎侧采集的静态基线，
// 集中放在数据模块里，视图只负责渲染，不在 JSX 里写死数字。
export interface EngineMetric {
  label: string;
  value: string;
  note: string;
  tone: 'default' | 'cyan' | 'indigo' | 'emerald';
}

// 分析引擎页查询汇总：全部由查询列表实时计算，引擎 / 状态筛选变化时同步联动。
export interface QuerySummary {
  total: number;
  executing: number;
  success: number;
  slow: number;
  killed: number;
  clickhouseP95Ms: number | null;
  dorisExecuting: number;
  dorisTotal: number;
}

export type AlarmSeverity = 'critical' | 'major' | 'warning' | 'info';

export interface AlarmItem {
  id: string;
  title: string;
  sourceType: 'HARDWARE' | 'SOFTWARE' | 'NETWORK' | 'STORAGE' | 'SECURITY';
  sourceEntity: string;
  severity: AlarmSeverity;
  metric: string;
  triggerValue: string;
  threshold: string;
  firstTriggeredAt: string;
  status: 'active' | 'acknowledged' | 'in_progress' | 'resolved';
  assignee?: string;
  resolutionNote?: string;
}

export interface AlarmRule {
  id: string;
  name: string;
  targetType: string;
  metric: string;
  operator: '>' | '<' | '==' | '!=';
  threshold: string;
  durationMinutes: number;
  severity: AlarmSeverity;
  channels: ('SMS' | 'EMAIL' | 'WEBHOOK' | 'DINGTALK')[];
  enabled: boolean;
  dutyPerson: string;
}

export interface AlarmFilterRuleItem {
  id: string;
  ruleCode: string;
  contentPattern: string;  // 告警内容匹配 (e.g. 服务器内存溢出告警过滤)
  sourcePattern: string;   // 告警源 (e.g. web-server-*.tj.node)
  severity: '重大' | '严重' | '一般' | '轻微' | '消息';
  status: '已启用' | '已停用';
  addTime: string;         // 添加时间 (2026)
  filterAction: string;    // 过滤策略 (静音 / 抑制 / 延迟合并)
  suppressedCount: number; // 累计静音告警数
}

export type WorkOrderStatus = 'pending' | 'in_progress' | 'review' | 'resolved' | 'closed';

export interface WorkOrder {
  id: string;
  title: string;
  type: '硬件故障报修' | '资源扩容审批' | '组件版本升级' | '安全权限申请' | '性能调优工单';
  priority: 'P1-紧急' | 'P2-高' | 'P3-中' | 'P4-低';
  applicant: string;
  applicantDept: string;
  assignee: string;
  targetObject: string;
  createdAt: string;
  dueTime: string;
  status: WorkOrderStatus;
  description: string;
  timeline: {
    time: string;
    operator: string;
    action: string;
    comment: string;
  }[];
}

export type UserAccountStatus = 'active' | 'suspended' | 'locked';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  department: string;
  role: string;
  status: UserAccountStatus;
  mfaEnabled: boolean;
  lastLogin: string;
  createdDate: string;
}

/** 用户账号筛选汇总：全部由筛选后列表实时计算 */
export interface UserAccountSummary {
  total: number;
  activeTotal: number;
  suspendedTotal: number;
  lockedTotal: number;
  mfaEnabledTotal: number;
  mfaRate: number;
  departmentTotal: number;
  roleTotal: number;
  latestLogin: string;
}

export interface RolePermission {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: {
    category: string;
    read: boolean;
    write: boolean;
    execute: boolean;
    delete: boolean;
  }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  operator: string;
  operatorIp: string;
  actionType: 'LOGIN' | 'RESTART' | 'CONFIG_CHANGE' | 'PERM_GRANT' | 'WORK_ORDER' | 'SYSTEM_REBOOT';
  targetResource: string;
  status: 'SUCCESS' | 'FAILED' | 'DENIED';
  detail: string;
  diffJson?: string;
}

// 系统操作日志条目（日志管理页）：时间戳为 'YYYY-MM-DD HH:mm:ss' 字符串，
// 日期筛选直接按日期部分做字典序比较，与数据模块的 filterLogEntries 共用此口径。
export interface LogEntryItem {
  id: string;
  number: number;
  moduleName: string;
  operator: string;
  timestamp: string;
  systemCategory: string;
  actionDetail: string;
}

export interface ClusterConfigParam {
  id: string;
  component: string;
  paramKey: string;
  currentValue: string;
  defaultValue: string;
  unit?: string;
  dynamicApply: boolean;
  lastModifiedBy: string;
  lastModifiedTime: string;
  description: string;
}

/** 集群配置生效机制筛选：全部 / 动态热生效 / 需滚动重启 */
export type ClusterConfigApplyFilter = 'ALL' | 'DYNAMIC' | 'RESTART';

/** 集群配置汇总：由筛选后参数列表实时计算 */
export interface ClusterConfigSummary {
  total: number; // 筛选后参数数
  modifiedTotal: number; // 已偏离出厂默认值的参数数
  dynamicTotal: number; // 动态热生效参数数
  componentTotal: number; // 涉及组件数（去重）
  latestModifiedAt: string; // 最近修改日期，无数据时为 --
}

export interface TelemetryAgent {
  id: string;
  hostname: string;
  ip: string;
  agentType: 'Node-Exporter' | 'Promtail' | 'Fluent-Bit' | 'Vector' | 'Holographic-Probe';
  version: string;
  status: 'online' | 'offline' | 'degraded';
  syncIntervalSec: number;
  cpuUsage: number;
  memMB: number;
  lastHeartbeat: string;
}

export type WorkOrderAnalyticsStatusFilter =
  | 'all'
  | '待分析'
  | '待审批'
  | '待实施'
  | '待验证'
  | '已完成';

export type WorkOrderAnalyticsTypeFilter =
  | 'all'
  | '硬件故障报修'
  | '紧急变更单'
  | '软件升级单'
  | '数据库调优单'
  | '网络安全单';

export interface WorkOrderDailyTrend {
  date: string; // 如 2026/11/1
  completed: number; // 已完成
  pending: number; // 未完成
  total: number;
}

export interface WorkOrderTypeShare {
  label: string;
  count: number;
  color: string;
}

export interface SlaMetric {
  metric: string;
  target: string;
  actual: string;
  status: '优异' | '达标' | '待改进';
}

export interface EngineerPerformance {
  name: string;
  role: string;
  closed: number;
  avgTime: string;
  rating: number;
}

export interface CategoryTurnaround {
  label: string;
  time: string;
  pct: number;
  color: string;
}

/** 历史告警趋势：时间范围（默认近 30 天，与原静态展示口径一致） */
export type AlarmHistoryRange = '7d' | '30d' | '90d';

export interface AlarmRootCauseStat {
  label: string;
  count: number; // 事件次数（源数据），占比由次数实时计算
  color: string;
}

export interface AlarmSlaSummary {
  mttaMinutes: number; // 平均告警响应时间（分钟）
  mttaTargetMinutes: number; // MTTA 目标（分钟）
  mttaSlaRate: number; // MTTA SLA 达标率（%）
  mttrMinutes: number; // 平均故障恢复时间（分钟）
  mttrImprovementPct: number; // MTTR 较上月提速（%）
  convergencePct: number; // 告警智能收敛抑制比（%）
  closurePct: number; // 年度告警闭环率（%）
}

export interface AlarmMonthlyTrend {
  month: string; // 如 2026/06
  mttaMinutes: number;
  mttrMinutes: number;
}

/** 集群驾驶舱：节点矩阵筛选（按服务器角色归类） */
export type ClusterNodeFilter = 'all' | 'compute' | 'storage' | 'ai';

/** 集群驾驶舱 KPI 汇总：采样均值 × 集群总量推导，全部由服务器与存储列表实时计算 */
export interface ClusterKpiSummary {
  totalNodes: number; // 集群物理节点总量
  onlineNodes: number; // 在线节点 = 总量 - 预警 - 临界
  warningNodes: number; // 预警节点数（采样列表统计）
  criticalNodes: number; // 临界节点数（采样列表统计）
  cpuUsageAvg: number; // 采样节点平均 CPU 使用率（%）
  totalCores: number; // 集群 CPU 总核数
  memUsageRatio: number; // 采样节点平均内存占用率（%）
  memUsedTB: number; // 内存已用量 = 占用率 × 集群内存总量（TB）
  totalMemoryTB: number; // 集群内存总量（TB）
  storageUsageRatio: number; // 存储占用率（%）
  storageUsedPB: number; // 存储已用量 = 占用率 × 集群存储总量（PB）
  totalStoragePB: number; // 集群存储总量（PB）
  totalIopsK: number; // 存储 IOPS 合计（K）
  bestReadLatencyMs: number; // 存储最优读延迟（ms）
  throughputGBps: number; // 实时数据流吞吐（GB/s，采样值）
  recordsPerSec: number; // 每秒处理记录数（采样值）
}

/** 数据字典与备份容灾：自动化备份策略（卡片展示口径） */
export interface BackupSchedule {
  id: string;
  title: string;
  cadence: string; // 执行周期说明
  detail: string; // 留存 / RPO / RTO 等补充说明
  accent: 'cyan' | 'emerald' | 'indigo';
}

/** 数据字典与备份容灾：核心编目资产（行数为数值，展示时格式化） */
export interface CatalogAsset {
  name: string;
  desc: string;
  engine: string;
  fields: number;
  rows: number;
}

/** 登录页配置：品牌文案、预填账号与校验口径统一抽到数据模块 */
export interface LoginConfig {
  platformName: string;
  platformSubtitle: string;
  loginTitle: string;
  loginHint: string;
  footerNote: string;
  captionTitle: string;
  captionStatus: string;
  captionDesc: string;
  defaultUsername: string;
  defaultPassword: string;
  allowedUsernames: string[]; // 允许登录的运维账号清单
  authDelayMs: number; // 模拟验证耗时（ms）
}

/** 大数据基础组件汇总：由筛选后组件列表实时计算 */
export interface BigDataCoreSummary {
  total: number; // 筛选后组件数
  healthy: number; // 健康运行中组件数
  degraded: number; // 性能降级组件数
  critical: number; // 严重告警组件数
  stopped: number; // 已停止组件数
  activeNodes: number; // 存活节点合计
  totalNodes: number; // 节点总数合计
  haRate: number; // 高可用率 = 存活节点 / 节点总数（%，保留一位小数）
  totalQps: number; // QPS 合计（次/秒）
  avgGcPauseMs: number; // GC 平均停顿（ms，保留一位小数）
}

/** 消息中间件集群类型（筛选口径） */
export type MessageQueueClusterType =
  | 'Apache Kafka 3.7'
  | 'Apache RocketMQ 5.2'
  | 'RabbitMQ 3.13 Cluster';

/** 消息中间件监控：单个集群的内存、Topic 与 Broker 指标 */
export interface MessageQueueCluster {
  id: string;
  name: string;
  clusterName: string;
  type: MessageQueueClusterType;
  ip: string;
  uptime: string;
  startTime: string;
  heapTotalGB: number;
  heapUsedGB: number;
  heapFreeGB: number;
  nonHeapTotalGB: number;
  nonHeapUsedGB: number;
  nonHeapFreeGB: number;
  topicMsgInPerSec: number;
  topicBytesInPerSec: number;
  topicBytesOutPerSec: number;
  topicRejectedBytesPerSec: number;
  topicFetchFailedCountPerSec: number;
  syncFailedReplicas: number;
  leaderReplicas: number;
  partitionCount: number;
  offlinePartitions: number;
  leaderElectionTimeMs: number;
  consumerProduceFetchTimeMs: number;
  maxLagFollowerLeader: number;
}

/** 消息中间件汇总：由筛选后集群列表实时计算 */
export interface MessageQueueSummary {
  total: number; // 筛选后集群数
  partitionCount: number; // Partition 合计
  leaderReplicas: number; // Leader 副本合计
  offlinePartitions: number; // 下线 Partition 合计
  syncFailedReplicas: number; // 同步失效副本合计
  topicMsgInPerSec: number; // 消息入站速率合计（条/秒）
  topicBytesInPerSec: number; // 入站字节速率合计（Bytes/s）
  topicBytesOutPerSec: number; // 出站字节速率合计（Bytes/s）
  maxLag: number; // 筛选范围内最大滞后消息量
  partitionOnlineRate: number; // Partition 在线率（%，保留三位小数）
}

/** 岗位角色数据权限范围 */
export type RoleDataScope =
  | '全局算力集群'
  | '本处室及下属科室'
  | '已授权设备组'
  | '仅限本人经办';

/** 岗位角色启用状态 */
export type RoleStatus = '已启用' | '已停用';

/** 角色管理：单个岗位角色的授权与关联人员信息 */
export interface RoleItem {
  id: string;
  number: number;
  roleCode: string;
  roleName: string;
  permissionCount: number;
  userCount: number;
  dataScope: RoleDataScope;
  status: RoleStatus;
  updatedAt: string;
  description: string;
}

/** 角色管理汇总：由筛选后角色列表实时计算 */
export interface RoleSummary {
  total: number; // 筛选后角色数
  enabled: number; // 已启用角色数
  disabled: number; // 已停用角色数
  enabledRate: number; // 启用率（%，保留一位小数）
  userTotal: number; // 关联人员合计
  permissionTotal: number; // 授权点数合计
  avgPermission: number; // 平均授权点数（保留一位小数）
  byScope: { scope: RoleDataScope; count: number }[]; // 各数据权限范围角色数
}

/** 主机账户操作系统类型 */
export type HostOsType = 'Linux' | 'Windows' | 'BMC/IPMI' | 'Kubernetes';

/** 账户管理：单个主机运维账户凭据信息 */
export interface HostAccountItem {
  id: string;
  number: number;
  hostName: string;
  managementIp: string;
  osType: HostOsType;
  accountName: string;
  createdAt: string;
  updater: string;
  updatedAt: string;
  description: string;
}

/** 账户管理汇总：由筛选后账户列表实时计算 */
export interface HostAccountSummary {
  total: number; // 筛选后账户数
  byOsType: { osType: HostOsType; count: number }[]; // 各操作系统类型账户数
  hostTotal: number; // 涉及主机数（去重）
  updaterTotal: number; // 更新人数（去重）
  latestUpdatedAt: string; // 最近更新时间，无数据时为 --
}

/** 网络监控汇总：由筛选后网络设备列表实时计算 */
export interface NetworkSummary {
  total: number; // 筛选后设备数
  healthy: number; // 状态正常的设备数
  byRole: { role: NetworkRole; count: number }[]; // 各角色设备数
  activePorts: number; // 在线端口合计
  totalPorts: number; // 端口总数合计
  portUsageRate: number; // 端口在线率（%，保留一位小数）
  inboundGbps: number; // 入向流速合计
  outboundGbps: number; // 出向流速合计（总出口带宽）
  avgPacketLossRate: number; // 平均丢包率（%）
  bgpPeers: number; // BGP 活跃对等体合计
  maxTemperature: number; // 最高工作温度（°C），无数据时为 0
}


/** 物理服务器监控页：角色、状态与负载档位筛选取值（all 表示不筛选） */
export type ServerRoleFilter = 'all' | ServerRole;
export type ServerStatusFilter = 'all' | HardwareStatus;
export type ServerLoadFilter = 'all' | 'high' | 'medium' | 'low';
export type ServerSortField = 'cpuUsage' | 'cpuTemp' | 'hostname';

/** 物理服务器监控汇总：由筛选后服务器列表实时计算 */
export interface ServerSummary {
  total: number; // 筛选后服务器数
  healthy: number; // 健康服务器数
  warning: number; // 预警服务器数
  critical: number; // 临界故障服务器数
  byRole: { role: ServerRole; count: number }[]; // 各角色服务器数
  rackTotal: number; // 涉及机柜数（去重）
  avgCpuUsage: number; // 平均 CPU 负载（%）
  highLoad: number; // 高负载服务器数
  avgCpuTemp: number; // 平均核心温度（°C）
  maxCpuTemp: number; // 最高核心温度（°C），无数据时为 0
  memUsedGB: number; // 内存已用合计（GB）
  memTotalGB: number; // 内存总量合计（GB）
  memUsageRate: number; // 内存占用率（%）
  totalPowerWatts: number; // 整机功耗合计（W）
}

/** 机房机架页：机柜健康与配电负荷档位筛选取值（all 表示不筛选） */
export type RackHealthFilter = 'all' | 'normal' | 'warning' | 'critical';
export type RackLoadFilter = 'all' | 'high' | 'medium' | 'low';

/** 机房机架汇总：由筛选后机柜列表实时计算 */
export interface RackSummary {
  total: number; // 筛选后机柜数
  healthy: number; // 健康机柜数
  warning: number; // 含预警节点的机柜数
  critical: number; // 含临界故障节点的机柜数
  occupiedU: number; // 已占用 U 位合计
  totalU: number; // U 位总容量合计
  occupancyRate: number; // 空间占用率（%）
  powerLoadKW: number; // 配电负荷合计（kW）
  maxPowerKW: number; // 配电容量合计（kW）
  powerRate: number; // 配电负荷率（%）
  avgInletTempC: number; // 冷通道平均送风温度（°C）
  maxExhaustTempC: number; // 最高热通道排风温度（°C），无数据时为 0
  alertUnits: number; // 预警与临界故障节点合计
}

/** 数据库监控页：引擎与实例运行状态口径 */
export type DatabaseEngineKey = 'mysql' | 'clickhouse' | 'pg';
export type DatabaseInstanceStatus = 'healthy' | 'warning' | 'critical';
export type DatabaseEngineFilter = 'all' | DatabaseEngineKey;

/** 数据库监控页实例：基本信息与每秒 SQL / 网络遥测指标 */
export interface DatabaseTreeItem {
  id: string;
  name: string;
  engine: string;
  type: DatabaseEngineKey;
  version: string;
  status: DatabaseInstanceStatus;
  uptime: string;
  startTime: string;
  portStatus: string;
  beginPerSec: number;
  insertPerSec: number;
  selectPerSec: number;
  deletePerSec: number;
  updatePerSec: number;
  commitPerSec: number;
  rollbackPerSec: number;
  bytesReceivedPerSec: number;
  bytesSentPerSec: number;
  slowQueryCount: number;
}

/** 数据库监控汇总：由筛选后实例列表实时计算 */
export interface DatabaseSummary {
  total: number; // 筛选后实例数
  healthy: number; // 正常运行实例数
  byEngine: { engine: DatabaseEngineKey; count: number }[]; // 各引擎实例数
  totalQps: number; // 活跃 SQL QPS（增删改查每秒操作数合计）
  slowQueryTotal: number; // 慢查询条数合计
  slowQueryInstances: number; // 存在慢查询的实例数
  inboundMBps: number; // 每秒接收字节合计（MB/s）
  outboundMBps: number; // 每秒发送字节合计（MB/s）
}

/** 容器监控页：CPU 负载档位筛选取值（all 表示不筛选） */
export type ContainerCpuFilter = 'all' | 'high' | 'medium' | 'low';

/** 容器监控页实例：基础信息与 CPU / 内存 / 网络 / 磁盘 / 进程遥测 */
export interface ContainerDetailItem {
  id: string;
  name: string;
  containerId: string;
  startTime: string;
  uptime: string;
  namespace: string;
  ip: string;
  image: string;
  cpuUsage: number; // CPU 使用率（%）
  cpuIdle: number; // CPU 空闲率（%）
  memTotal: number; // 内存总量（GB）
  memUsed: number; // 内存已用（GB）
  memIdle: number; // 内存剩余（GB）
  netIn: number; // 入口流量（MBPS）
  netOut: number; // 出口流量（MBPS）
  diskUsed: number; // 磁盘已用（GB）
  diskFree: number; // 磁盘可用（GB）
  diskTotal: number; // 磁盘总量（GB）
  processes: number; // 当前进程数
  runningProc: number; // 运行进程数
  users: number; // 登录用户数
}

/** 容器监控汇总：由筛选后容器列表实时计算 */
export interface ContainerSummary {
  total: number;
  namespaceTotal: number;
  avgCpuUsage: number;
  highLoad: number;
  memUsedGB: number;
  memTotalGB: number;
  memUsageRate: number;
  netInTotal: number;
  netOutTotal: number;
  diskUsageRate: number;
  processTotal: number;
  runningProcTotal: number;
}
