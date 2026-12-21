// 计算引擎数据模块：流批作业清单、引擎/形态/状态/反压筛选口径与汇总计算
// 统一由此提供，视图只做展示与筛选联动。页头指标、汇总条与页脚口径
// 均由筛选后列表实时计算，不再在视图里写死作业数与吞吐峰值。

import type {
  ComputeBackpressure,
  ComputeEngineName,
  ComputeJob,
  ComputeJobStatus,
  ComputeJobSummary,
  ComputeJobType,
} from '../types';

export type ComputeEngineFilter = ComputeEngineName | 'ALL';
export type ComputeJobTypeFilter = ComputeJobType | 'ALL';
export type ComputeJobStatusFilter = ComputeJobStatus | 'ALL';
export type ComputeBackpressureFilter = ComputeBackpressure | 'ALL';

/** 计算引擎清单：筛选下拉与汇总分布共用 */
export const COMPUTE_ENGINES: ComputeEngineName[] = [
  'Apache Flink 1.19',
  'Apache Spark 3.5',
  'Ray 2.10',
  'Trino 440',
];

/** 作业形态清单：含微批与交互式 SQL，与类型定义保持一致 */
export const COMPUTE_JOB_TYPES: ComputeJobType[] = [
  'Streaming',
  'Batch',
  'Micro-batch',
  'Interactive SQL',
];

export const COMPUTE_JOB_TYPE_LABELS: Record<ComputeJobType, string> = {
  Streaming: '流计算 (Streaming)',
  Batch: '离线批处理 (Batch)',
  'Micro-batch': '微批处理 (Micro-batch)',
  'Interactive SQL': '交互式 SQL (Interactive SQL)',
};

/** 作业状态清单与中文文案：状态徽标与筛选下拉共用 */
export const COMPUTE_JOB_STATUSES: ComputeJobStatus[] = [
  'RUNNING',
  'FINISHED',
  'FAILED',
  'RESTARTING',
];

export const COMPUTE_JOB_STATUS_LABELS: Record<ComputeJobStatus, string> = {
  RUNNING: '运行中',
  FINISHED: '已完成',
  FAILED: '已失败',
  RESTARTING: '重启中',
};

/** 反压状态清单与中文文案 */
export const COMPUTE_BACKPRESSURES: ComputeBackpressure[] = [
  'NONE',
  'LOW',
  'HIGH',
];

export const COMPUTE_BACKPRESSURE_LABELS: Record<ComputeBackpressure, string> = {
  NONE: '无反压',
  LOW: '低反压',
  HIGH: '高反压',
};

export const COMPUTE_ENGINE_FILTER_OPTIONS: {
  value: ComputeEngineFilter;
  label: string;
}[] = [
  { value: 'ALL', label: '全部引擎' },
  ...COMPUTE_ENGINES.map((engine) => ({ value: engine, label: engine })),
];

export const COMPUTE_JOB_TYPE_FILTER_OPTIONS: {
  value: ComputeJobTypeFilter;
  label: string;
}[] = [
  { value: 'ALL', label: '全部形态' },
  ...COMPUTE_JOB_TYPES.map((type) => ({
    value: type,
    label: COMPUTE_JOB_TYPE_LABELS[type],
  })),
];

export const COMPUTE_JOB_STATUS_FILTER_OPTIONS: {
  value: ComputeJobStatusFilter;
  label: string;
}[] = [
  { value: 'ALL', label: '全部状态' },
  ...COMPUTE_JOB_STATUSES.map((status) => ({
    value: status,
    label: `${COMPUTE_JOB_STATUS_LABELS[status]} (${status})`,
  })),
];

export const COMPUTE_BACKPRESSURE_FILTER_OPTIONS: {
  value: ComputeBackpressureFilter;
  label: string;
}[] = [
  { value: 'ALL', label: '全部反压' },
  ...COMPUTE_BACKPRESSURES.map((backpressure) => ({
    value: backpressure,
    label: `${COMPUTE_BACKPRESSURE_LABELS[backpressure]} (${backpressure})`,
  })),
];

export const INITIAL_COMPUTE_JOBS: ComputeJob[] = [
  {
    id: 'JOB-FLK-001',
    engine: 'Apache Flink 1.19',
    name: '实时全息用户行为事件流分析管道',
    type: 'Streaming',
    parallelism: 64,
    allocatedCores: 128,
    allocatedMemoryGB: 256,
    startTime: '2026-11-01 00:00:00',
    duration: '4天 18小时',
    status: 'RUNNING',
    recordsPerSec: 284000,
    checkpointLatencyMs: 340,
    backpressure: 'NONE',
  },
  {
    id: 'JOB-FLK-002',
    engine: 'Apache Flink 1.19',
    name: '实时反欺诈风控规则引擎与特征计算',
    type: 'Streaming',
    parallelism: 48,
    allocatedCores: 96,
    allocatedMemoryGB: 192,
    startTime: '2026-11-02 04:30:12',
    duration: '3天 13小时',
    status: 'RUNNING',
    recordsPerSec: 142000,
    checkpointLatencyMs: 290,
    backpressure: 'NONE',
  },
  {
    id: 'JOB-FLK-003',
    engine: 'Apache Flink 1.19',
    name: '全国物流网全息动态轨迹与时空聚合',
    type: 'Streaming',
    parallelism: 32,
    allocatedCores: 64,
    allocatedMemoryGB: 128,
    startTime: '2026-11-04 12:10:00',
    duration: '1天 6小时',
    status: 'RUNNING',
    recordsPerSec: 68000,
    checkpointLatencyMs: 680,
    backpressure: 'LOW',
  },
  {
    id: 'JOB-SPK-001',
    engine: 'Apache Spark 3.5',
    name: '全域湖仓每日全量数据增量对账批处理 (T+1)',
    type: 'Batch',
    parallelism: 256,
    allocatedCores: 512,
    allocatedMemoryGB: 1024,
    startTime: '2026-11-05 02:00:00',
    duration: '2小时 45分钟',
    status: 'FINISHED',
    recordsPerSec: 0,
    backpressure: 'NONE',
  },
  {
    id: 'JOB-SPK-002',
    engine: 'Apache Spark 3.5',
    name: '万亿级图计算关联挖掘 (GraphX Louvain)',
    type: 'Batch',
    parallelism: 180,
    allocatedCores: 360,
    allocatedMemoryGB: 720,
    startTime: '2026-11-05 16:40:00',
    duration: '1小时 46分钟',
    status: 'RUNNING',
    recordsPerSec: 42000,
    backpressure: 'NONE',
  },
  {
    id: 'JOB-RAY-001',
    engine: 'Ray 2.10',
    name: '大语言模型分布式微调权重梯步同步',
    type: 'Batch',
    parallelism: 64,
    allocatedCores: 192,
    allocatedMemoryGB: 512,
    startTime: '2026-11-05 10:15:00',
    duration: '8小时 11分钟',
    status: 'RUNNING',
    recordsPerSec: 8900,
    backpressure: 'NONE',
  },
];

/** 由筛选后作业列表实时计算汇总：运行数、吞吐、算力、反压与检查点延迟 */
export function summarizeComputeJobs(list: ComputeJob[]): ComputeJobSummary {
  const checkpointLatencies = list
    .map((job) => job.checkpointLatencyMs)
    .filter((value): value is number => typeof value === 'number');
  return {
    total: list.length,
    runningTotal: list.filter((job) => job.status === 'RUNNING').length,
    streamingTotal: list.filter((job) => job.type === 'Streaming').length,
    totalRecordsPerSec: list.reduce((sum, job) => sum + job.recordsPerSec, 0),
    totalCores: list.reduce((sum, job) => sum + job.allocatedCores, 0),
    totalMemoryGB: list.reduce((sum, job) => sum + job.allocatedMemoryGB, 0),
    backpressureTotal: list.filter((job) => job.backpressure !== 'NONE').length,
    avgCheckpointLatencyMs:
      checkpointLatencies.length === 0
        ? null
        : Math.round(
            checkpointLatencies.reduce((sum, value) => sum + value, 0) /
              checkpointLatencies.length,
          ),
    byEngine: COMPUTE_ENGINES.map((engine) => ({
      engine,
      count: list.filter((job) => job.engine === engine).length,
    })),
    byStatus: COMPUTE_JOB_STATUSES.map((status) => ({
      status,
      count: list.filter((job) => job.status === status).length,
    })),
  };
}
