// 数据库监控数据模块：实例清单、引擎目录、状态口径与指标卡配置均由本模块提供，
// 视图只做展示与筛选联动，汇总与占比由筛选后 / 选中实例实时推导，不再写死。
import type {
  DatabaseEngineKey,
  DatabaseInstanceStatus,
  DatabaseSummary,
  DatabaseTreeItem,
} from '../types';

export const DATABASE_INSTANCES: DatabaseTreeItem[] = [
  {
    id: 'db-mysql-01',
    name: 'sys_orders_master_01',
    engine: 'MySQL',
    type: 'mysql',
    version: 'MySQL 8.0.36-28 Enterprise (InnoDB Engine)',
    status: 'healthy',
    uptime: '142天 08小时 25分',
    startTime: '2026-06-16 14:00:00',
    portStatus: '3306 (Listen / 监听中)',
    beginPerSec: 23,
    insertPerSec: 18,
    selectPerSec: 450,
    deletePerSec: 12,
    updatePerSec: 85,
    commitPerSec: 320,
    rollbackPerSec: 0,
    bytesReceivedPerSec: 1280450,
    bytesSentPerSec: 8450120,
    slowQueryCount: 2,
  },
  {
    id: 'db-mysql-02',
    name: 'user_center_replica_02',
    engine: 'MySQL',
    type: 'mysql',
    version: 'MySQL 8.0.36 Replica (Read-Only)',
    status: 'healthy',
    uptime: '98天 14小时 10分',
    startTime: '2026-07-30 09:15:00',
    portStatus: '3306 (Listen / 监听中)',
    beginPerSec: 15,
    insertPerSec: 0,
    selectPerSec: 820,
    deletePerSec: 0,
    updatePerSec: 0,
    commitPerSec: 15,
    rollbackPerSec: 0,
    bytesReceivedPerSec: 840200,
    bytesSentPerSec: 12450800,
    slowQueryCount: 0,
  },
  {
    id: 'db-mysql-03',
    name: 'inventory_cluster_db',
    engine: 'MySQL',
    type: 'mysql',
    version: 'MySQL 8.0.36 InnoDB Cluster',
    status: 'healthy',
    uptime: '210天 10小时 00分',
    startTime: '2026-04-09 13:00:00',
    portStatus: '3306 (Listen / 监听中)',
    beginPerSec: 42,
    insertPerSec: 35,
    selectPerSec: 610,
    deletePerSec: 8,
    updatePerSec: 140,
    commitPerSec: 480,
    rollbackPerSec: 1,
    bytesReceivedPerSec: 2100800,
    bytesSentPerSec: 15800400,
    slowQueryCount: 1,
  },
  {
    id: 'db-ck-01',
    name: 'ck_events_cluster_shard1',
    engine: 'ClickHouse',
    type: 'clickhouse',
    version: 'ClickHouse 24.3.2.14 LTS (ReplicatedMergeTree)',
    status: 'healthy',
    uptime: '180天 05小时 12分',
    startTime: '2026-05-09 18:30:00',
    portStatus: '8123 / 9000 (Listen / 监听中)',
    beginPerSec: 0,
    insertPerSec: 12500,
    selectPerSec: 3200,
    deletePerSec: 0,
    updatePerSec: 0,
    commitPerSec: 0,
    rollbackPerSec: 0,
    bytesReceivedPerSec: 45200000,
    bytesSentPerSec: 128400000,
    slowQueryCount: 3,
  },
  {
    id: 'db-pg-01',
    name: 'pg_billing_db_primary',
    engine: 'PostgreSQL',
    type: 'pg',
    version: 'PostgreSQL 16.2 (Patroni HA Cluster)',
    status: 'healthy',
    uptime: '150天 12小时 45分',
    startTime: '2026-06-08 11:20:00',
    portStatus: '5432 (Listen / 监听中)',
    beginPerSec: 85,
    insertPerSec: 64,
    selectPerSec: 1240,
    deletePerSec: 5,
    updatePerSec: 210,
    commitPerSec: 850,
    rollbackPerSec: 2,
    bytesReceivedPerSec: 4200100,
    bytesSentPerSec: 24800900,
    slowQueryCount: 1,
  },
];

/** 左侧实例树引擎目录：顺序、文案与强调色统一在此配置 */
export interface DatabaseEngineFolder {
  key: DatabaseEngineKey;
  label: string;
  iconClass: string;
  selectedClass: string;
}

export const DATABASE_ENGINE_FOLDERS: DatabaseEngineFolder[] = [
  {
    key: 'mysql',
    label: 'MySQL',
    iconClass: 'text-cyan-400',
    selectedClass: 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30',
  },
  {
    key: 'clickhouse',
    label: 'ClickHouse',
    iconClass: 'text-purple-400',
    selectedClass: 'bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30',
  },
  {
    key: 'pg',
    label: 'PostgreSQL',
    iconClass: 'text-blue-400',
    selectedClass: 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30',
  },
];

export const DATABASE_ENGINE_LABELS: Record<DatabaseEngineKey, string> = {
  mysql: 'MySQL',
  clickhouse: 'ClickHouse',
  pg: 'PostgreSQL',
};

/** 实例运行状态口径：文案与徽标样式 */
export const DATABASE_STATUS_META: Record<
  DatabaseInstanceStatus,
  { label: string; badgeClass: string; dotClass: string; textClass: string }
> = {
  healthy: {
    label: '正常运行 (Healthy)',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dotClass: 'bg-emerald-400',
    textClass: 'text-emerald-400',
  },
  warning: {
    label: '预警运行 (Warning)',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    dotClass: 'bg-amber-400',
    textClass: 'text-amber-400',
  },
  critical: {
    label: '异常 (Critical)',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    dotClass: 'bg-rose-400',
    textClass: 'text-rose-400',
  },
};

export const formatMBps = (bytesPerSec: number): string =>
  `${(bytesPerSec / 1024 / 1024).toFixed(2)} MB/s`;

/** 由筛选后实例列表实时汇总：页头指标与汇总条共用同一口径 */
export const summarizeDatabases = (list: DatabaseTreeItem[]): DatabaseSummary => ({
  total: list.length,
  healthy: list.filter((d) => d.status === 'healthy').length,
  byEngine: DATABASE_ENGINE_FOLDERS.map((folder) => ({
    engine: folder.key,
    count: list.filter((d) => d.type === folder.key).length,
  })),
  totalQps: list.reduce(
    (sum, d) => sum + d.insertPerSec + d.selectPerSec + d.updatePerSec + d.deletePerSec,
    0,
  ),
  slowQueryTotal: list.reduce((sum, d) => sum + d.slowQueryCount, 0),
  slowQueryInstances: list.filter((d) => d.slowQueryCount > 0).length,
  inboundMBps: list.reduce((sum, d) => sum + d.bytesReceivedPerSec, 0) / 1024 / 1024,
  outboundMBps: list.reduce((sum, d) => sum + d.bytesSentPerSec, 0) / 1024 / 1024,
});

/** 监控统计 10 张指标卡配置：取值与配色随选中实例推导 */
export interface DatabaseMetricDef {
  key: string;
  label: string;
  sublabel: string;
  subClass: string;
  value: (db: DatabaseTreeItem) => string;
  valueClass: (db: DatabaseTreeItem) => string;
  valueSizeClass?: string;
}

export const DATABASE_METRICS: DatabaseMetricDef[] = [
  { key: 'begin', label: '每秒begin数量', sublabel: 'START TRANSACTION', subClass: 'text-slate-500', value: (d) => `${d.beginPerSec}`, valueClass: () => 'text-cyan-300' },
  { key: 'insert', label: '每秒插入操作数', sublabel: 'INSERT ops/s', subClass: 'text-emerald-500', value: (d) => `${d.insertPerSec}`, valueClass: () => 'text-emerald-400' },
  { key: 'select', label: '每秒查询操作数', sublabel: 'SELECT ops/s', subClass: 'text-blue-500', value: (d) => `${d.selectPerSec}`, valueClass: () => 'text-blue-400' },
  { key: 'delete', label: '每秒删除操作数', sublabel: 'DELETE ops/s', subClass: 'text-purple-500', value: (d) => `${d.deletePerSec}`, valueClass: () => 'text-purple-300' },
  { key: 'update', label: '每秒更新操作数', sublabel: 'UPDATE ops/s', subClass: 'text-indigo-500', value: (d) => `${d.updatePerSec}`, valueClass: () => 'text-indigo-300' },
  { key: 'commit', label: '每秒commit数', sublabel: 'COMMIT ops/s', subClass: 'text-emerald-500', value: (d) => `${d.commitPerSec}`, valueClass: () => 'text-emerald-300' },
  { key: 'rollback', label: '每秒rollback数', sublabel: 'ROLLBACK ops/s', subClass: 'text-slate-500', value: (d) => `${d.rollbackPerSec}`, valueClass: (d) => (d.rollbackPerSec > 0 ? 'text-amber-400' : 'text-slate-400') },
  { key: 'inbound', label: '每秒接收字节', sublabel: 'Network Inbound', subClass: 'text-slate-500', value: (d) => formatMBps(d.bytesReceivedPerSec), valueClass: () => 'text-cyan-300', valueSizeClass: 'text-xl' },
  { key: 'outbound', label: '每秒发送字节', sublabel: 'Network Outbound', subClass: 'text-slate-500', value: (d) => formatMBps(d.bytesSentPerSec), valueClass: () => 'text-blue-300', valueSizeClass: 'text-xl' },
  { key: 'slow', label: '慢查询', sublabel: '>500ms Slow SQL', subClass: 'text-amber-500/80', value: (d) => `${d.slowQueryCount} 条`, valueClass: (d) => (d.slowQueryCount > 0 ? 'text-amber-400' : 'text-emerald-400') },
];

/** 选中实例 DML 读写占比：由四类每秒操作数实时计算 */
export const getDmlBreakdown = (db: DatabaseTreeItem) => {
  const parts = [
    { key: 'select', label: 'SELECT', count: db.selectPerSec, barClass: 'bg-blue-500', textClass: 'text-blue-400' },
    { key: 'update', label: 'UPDATE', count: db.updatePerSec, barClass: 'bg-emerald-500', textClass: 'text-indigo-400' },
    { key: 'insert', label: 'INSERT', count: db.insertPerSec, barClass: 'bg-purple-500', textClass: 'text-emerald-400' },
    { key: 'delete', label: 'DELETE', count: db.deletePerSec, barClass: 'bg-amber-500', textClass: 'text-amber-400' },
  ];
  const total = parts.reduce((sum, p) => sum + p.count, 0);
  return {
    total,
    parts: parts.map((p) => ({ ...p, percent: total === 0 ? 0 : (p.count / total) * 100 })),
  };
};

/** 选中实例网络吞吐占比与收发倍数 */
export const getNetworkBreakdown = (db: DatabaseTreeItem) => {
  const total = db.bytesReceivedPerSec + db.bytesSentPerSec;
  return {
    inboundPercent: total === 0 ? 0 : (db.bytesReceivedPerSec / total) * 100,
    outboundPercent: total === 0 ? 0 : (db.bytesSentPerSec / total) * 100,
    outboundMultiple:
      db.bytesReceivedPerSec === 0 ? 0 : db.bytesSentPerSec / db.bytesReceivedPerSec,
  };
};
