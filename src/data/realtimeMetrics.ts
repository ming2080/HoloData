// 实时指标页的数据计算模块：波形、峰值、收发速率与底部遥测条全部由选中节点的数据
// 实时计算，切换节点时整页数值随节点联动；不在视图里写死数值。
//
// 此前问题：
// - CPU 波形初始 24 个点与「峰值 78.4%」是写死常量，切换节点后波形与峰值完全不动；
// - RoCE 收发速率「RX: 78.4 Gbps · TX: 84.2 Gbps」写死为 SRV-003 的 roce0 网卡值，
//   选中其他节点时仍显示 SRV-003 的数值；
// - 底部 NVMe IOPS、Kafka 堆积、Flink 检查点三张卡片全部是写死常量，与节点无关。
//
// 口径：
// - 波形种子：以选中节点的 cpuUsage 为中心，在 ±6 个百分点内生成 24 个采样点，
//   切换节点时重新播种；实时推进时每 2 秒按随机游走追加一点，夹在 30%–95% 之间。
// - 峰值：当前 24 个采样点的最大值，保留 1 位小数。
// - 收发速率：选中节点所有 up 状态网卡的 rxMbps / txMbps 求和后换算为 Gbps，保留 1 位小数。
// - 遥测基线：按节点角色给定的每节点基线（见 NODE_TELEMETRY_BASELINE），
//   IOPS 与 Kafka 堆积按「当前负载 / 节点 cpuUsage」等比换算并取整，
//   读写延迟、消费时延、检查点耗时直接取基线值；查不到的节点用默认基线兜底。

import type { NodeTelemetry } from '../types';

export const TELEMETRY_POINT_COUNT = 24;
export const TELEMETRY_MIN = 30;
export const TELEMETRY_MAX = 95;

const DEFAULT_TELEMETRY: NodeTelemetry = {
  serverId: 'default',
  nvmeIops: 320000,
  readLatencyMs: 0.22,
  writeLatencyMs: 0.31,
  kafkaLag: 860,
  consumeLatencyMs: 52,
  checkpointMs: 410,
};

// 每节点遥测基线：存储节点 IOPS 高、网关节点低，GPU 节点检查点耗时略长，
// 其余按角色逐档给定；数值与节点角色对应，切换节点即可对照验证。
export const NODE_TELEMETRY_BASELINE: NodeTelemetry[] = [
  { serverId: 'SRV-001', nvmeIops: 420000, readLatencyMs: 0.19, writeLatencyMs: 0.26, kafkaLag: 980, consumeLatencyMs: 48, checkpointMs: 360 },
  { serverId: 'SRV-002', nvmeIops: 380000, readLatencyMs: 0.21, writeLatencyMs: 0.28, kafkaLag: 940, consumeLatencyMs: 51, checkpointMs: 380 },
  { serverId: 'SRV-003', nvmeIops: 580240, readLatencyMs: 0.18, writeLatencyMs: 0.24, kafkaLag: 1280, consumeLatencyMs: 45, checkpointMs: 340 },
  { serverId: 'SRV-004', nvmeIops: 540000, readLatencyMs: 0.18, writeLatencyMs: 0.25, kafkaLag: 1210, consumeLatencyMs: 46, checkpointMs: 355 },
  { serverId: 'SRV-005', nvmeIops: 460000, readLatencyMs: 0.2, writeLatencyMs: 0.27, kafkaLag: 1120, consumeLatencyMs: 49, checkpointMs: 390 },
  { serverId: 'SRV-006', nvmeIops: 470000, readLatencyMs: 0.2, writeLatencyMs: 0.27, kafkaLag: 1150, consumeLatencyMs: 49, checkpointMs: 395 },
  { serverId: 'SRV-007', nvmeIops: 720000, readLatencyMs: 0.15, writeLatencyMs: 0.2, kafkaLag: 760, consumeLatencyMs: 42, checkpointMs: 310 },
  { serverId: 'SRV-008', nvmeIops: 690000, readLatencyMs: 0.16, writeLatencyMs: 0.21, kafkaLag: 790, consumeLatencyMs: 43, checkpointMs: 320 },
  { serverId: 'SRV-009', nvmeIops: 260000, readLatencyMs: 0.24, writeLatencyMs: 0.33, kafkaLag: 1420, consumeLatencyMs: 58, checkpointMs: 430 },
];

export function getNodeTelemetry(serverId: string): NodeTelemetry {
  return NODE_TELEMETRY_BASELINE.find((t) => t.serverId === serverId) ?? DEFAULT_TELEMETRY;
}

// 以节点 cpuUsage 为中心生成波形种子点：24 个点在中心值 ±6 内均匀抖动，
// 并夹在 TELEMETRY_MIN–TELEMETRY_MAX 之间，保证首屏波形即反映该节点负载水平。
export function buildSeedPoints(cpuUsage: number): number[] {
  const points: number[] = [];
  for (let i = 0; i < TELEMETRY_POINT_COUNT; i++) {
    const drift = Math.sin(i * 1.7) * 4 + Math.cos(i * 0.9) * 2;
    const value = cpuUsage + drift;
    points.push(Math.round(Math.min(TELEMETRY_MAX, Math.max(TELEMETRY_MIN, value))));
  }
  return points;
}

export function calcPeak(points: number[]): number {
  if (points.length === 0) return 0;
  return Math.max(...points);
}

export function formatGbps(mbps: number): string {
  return (mbps / 1000).toFixed(1);
}

export interface LiveTelemetry {
  nvmeIops: number;
  kafkaLag: number;
}

// IOPS 与 Kafka 堆积随当前负载等比波动：当前负载高于节点基线负载时数值同步放大，
// 低于时同步缩小；负载为 0 时按基线的一半兜底，避免除零后数值归零。
export function calcLiveTelemetry(
  base: NodeTelemetry,
  currentCpu: number,
  baseCpu: number
): LiveTelemetry {
  const ratio = baseCpu > 0 ? currentCpu / baseCpu : 0.5;
  const clamped = Math.min(1.6, Math.max(0.4, ratio));
  return {
    nvmeIops: Math.round(base.nvmeIops * clamped),
    kafkaLag: Math.round(base.kafkaLag * clamped),
  };
}
