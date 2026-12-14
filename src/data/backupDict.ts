// 数据字典与备份容灾数据模块：备份策略卡片与核心编目资产统一由此提供，
// 视图只做展示与筛选联动，不再内联写死卡片与资产清单。
// 编目资产行数存数值，汇总（资产数、字段合计、行数合计、引擎分布）
// 均由筛选后列表实时计算。

import type { BackupSchedule, CatalogAsset } from '../types';

export const BACKUP_SCHEDULES: BackupSchedule[] = [
  {
    id: 'hdfs-fsimage',
    title: 'HDFS NameNode 镜像快照 (FSImage)',
    cadence: '每天 02:00 (自动增量滚动)',
    detail: '留存策略: 保留最近 90 天快照 · 容灾目的地: STO-03 灾备池',
    accent: 'cyan',
  },
  {
    id: 'zookeeper-snapshot',
    title: 'ZooKeeper 事务日志与全量快照',
    cadence: '每 6 小时自动增量导出',
    detail: '高频 Quorum 恢复点目标 (RPO): < 5 分钟',
    accent: 'emerald',
  },
  {
    id: 'metastore-backup',
    title: 'Hive / Doris 统一元数据库 (Metastore)',
    cadence: '每 12 小时异地多副本备份',
    detail: '端到端恢复时间目标 (RTO): < 15 分钟',
    accent: 'indigo',
  },
];

export const CATALOG_ASSETS: CatalogAsset[] = [
  {
    name: 'dw_realtime.user_behavior_wide_dws',
    desc: '全域用户行为实时 DWS 宽表',
    engine: 'ClickHouse / Doris',
    fields: 184,
    rows: 2840000000,
  },
  {
    name: 'dw_lakehouse.order_detail_full_fact',
    desc: '核心交易订单全链路增量事实表',
    engine: 'Apache Iceberg / HDFS',
    fields: 92,
    rows: 1420000000,
  },
  {
    name: 'dw_ai.vector_embedding_index_768d',
    desc: '大模型微调 768 维特征向量索引表',
    engine: 'ClickHouse Vector',
    fields: 12,
    rows: 38000000,
  },
  {
    name: 'dw_realtime.device_telemetry_stream_ods',
    desc: '设备遥测原始流 ODS 接入表',
    engine: 'Apache Iceberg / HDFS',
    fields: 46,
    rows: 960000000,
  },
  {
    name: 'dw_warehouse.inventory_snapshot_dwd',
    desc: '库存每日快照 DWD 明细表',
    engine: 'ClickHouse / Doris',
    fields: 58,
    rows: 126000000,
  },
  {
    name: 'dw_ai.knowledge_chunk_embedding_768d',
    desc: '知识库分块向量索引表',
    engine: 'ClickHouse Vector',
    fields: 9,
    rows: 8400000,
  },
];

// 引擎筛选项由资产清单去重推导，新增资产自动进入下拉
export const CATALOG_ENGINES: string[] = Array.from(
  new Set(CATALOG_ASSETS.map((asset) => asset.engine)),
);

export interface CatalogSummary {
  assetCount: number;
  totalFields: number;
  totalRows: number;
  engineCount: number;
  // 行数占比最大的资产（无资产时为 null）
  largestAsset: CatalogAsset | null;
  largestSharePct: number;
}

// 由筛选后列表实时计算：资产数、字段与行数合计、引擎去重数、最大资产占比
export function calcCatalogSummary(assets: CatalogAsset[]): CatalogSummary {
  let totalFields = 0;
  let totalRows = 0;
  let largestAsset: CatalogAsset | null = null;
  const engines = new Set<string>();
  for (const asset of assets) {
    totalFields += asset.fields;
    totalRows += asset.rows;
    engines.add(asset.engine);
    if (largestAsset === null || asset.rows > largestAsset.rows) {
      largestAsset = asset;
    }
  }
  return {
    assetCount: assets.length,
    totalFields,
    totalRows,
    engineCount: engines.size,
    largestAsset,
    largestSharePct:
      largestAsset === null || totalRows === 0
        ? 0
        : Math.round((largestAsset.rows / totalRows) * 1000) / 10,
  };
}
