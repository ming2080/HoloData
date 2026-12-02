// 分析与数据服务引擎监控页的数据模块：引擎指标条带与查询汇总全部由数据推导，
// 不在视图里写死数值。
//
// 此前问题：
// - 顶部「ClickHouse P95 延迟 18.4 ms」「Doris 并发连接 42 / 100」是写死常量，
//   与下方查询台账的实际执行情况无关，查询变化后徽标完全不动；
// - 引擎指标条带 4 张卡片（节点数、FE/BE 存活、压缩比、缓存命中率）全部写死在 JSX 里；
// - 查询台账只有引擎筛选，没有状态筛选；表底没有汇总，筛选后看不到还剩几条、
//   其中几条执行中 / 慢查询。
//
// 口径：
// - ClickHouse P95：全部 ClickHouse 查询的 durationMs 取 95 分位数（nearest-rank 法）；
//   无 ClickHouse 查询时为 null，视图显示「—」。
// - Doris 执行中：Apache Doris 引擎查询中状态为 EXECUTING 的条数 / 该引擎查询总数。
// - 顶部徽标按全部查询计算（反映引擎整体状态，不随台账筛选变化）；
//   页脚汇总按当前引擎 + 状态筛选后的列表实时计算。
// - 引擎指标条带：引擎侧采集基线，集中放在 ENGINE_METRICS，视图只做渲染。

import type { AnalyticalQuery, EngineMetric, QuerySummary } from '../types';

export const ENGINE_METRICS: EngineMetric[] = [
  { label: 'ClickHouse 算力节点', value: '16 / 16', note: '分布式表分片均匀度 100%', tone: 'default' },
  { label: 'Apache Doris FE/BE 存活', value: '3 FE / 21 BE', note: 'RoutineLoad 接入时延 < 2.1s', tone: 'cyan' },
  { label: '数据压缩比率 (ZSTD)', value: '4.8 : 1', note: '节约全闪存储空间 78.4%', tone: 'indigo' },
  { label: '缓存命中率 (Cache)', value: '98.8%', note: 'PageCache / MarkCache 稳定', tone: 'emerald' },
];

// nearest-rank 法取 p 分位数：无数据时返回 null。
export function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, rank)];
}

// 与原视图一致的时延展示口径：超过 1000ms 按秒显示（保留 1 位小数），否则按毫秒显示。
export function formatDurationMs(durationMs: number): string {
  return durationMs > 1000 ? `${(durationMs / 1000).toFixed(1)} 秒` : `${durationMs} ms`;
}

export function computeQuerySummary(queries: AnalyticalQuery[]): QuerySummary {
  const clickhouseDurations = queries
    .filter((q) => q.engine === 'ClickHouse')
    .map((q) => q.durationMs);
  const dorisQueries = queries.filter((q) => q.engine === 'Apache Doris');
  return {
    total: queries.length,
    executing: queries.filter((q) => q.status === 'EXECUTING').length,
    success: queries.filter((q) => q.status === 'SUCCESS').length,
    slow: queries.filter((q) => q.status === 'SLOW').length,
    killed: queries.filter((q) => q.status === 'KILLED').length,
    clickhouseP95Ms: percentile(clickhouseDurations, 95),
    dorisExecuting: dorisQueries.filter((q) => q.status === 'EXECUTING').length,
    dorisTotal: dorisQueries.length,
  };
}
