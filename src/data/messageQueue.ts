// 消息中间件监控数据模块：集群清单、类型筛选口径与汇总计算统一由此提供，
// 视图只做展示与筛选联动。汇总条与页脚口径均由筛选后列表实时计算，
// 不再写死吞吐 SLA 与副本同步结论。

import type {
  MessageQueueCluster,
  MessageQueueClusterType,
  MessageQueueSummary,
} from '../types';

export type MessageQueueTypeFilter = MessageQueueClusterType | 'all';

export const MESSAGE_QUEUE_TYPE_OPTIONS: { value: MessageQueueTypeFilter; label: string }[] = [
  { value: 'all', label: '全部中间件类型' },
  { value: 'Apache Kafka 3.7', label: 'Kafka' },
  { value: 'Apache RocketMQ 5.2', label: 'RocketMQ' },
  { value: 'RabbitMQ 3.13 Cluster', label: 'RabbitMQ' },
];

export const TOPIC_METRIC_OPTIONS = ['测试指标1', '核心消费数据流', '高吞吐写流控'] as const;
export const BROKER_METRIC_OPTIONS = ['测试指标1', 'Broker集群多副本', 'ConsumerLag耗时'] as const;

export const MESSAGE_QUEUE_CLUSTERS: MessageQueueCluster[] = [
  {
    id: 'mq-01',
    name: 'hologram-kafka-cluster-prod',
    clusterName: 'Kafka 生产核心集群 (KRaft)',
    type: 'Apache Kafka 3.7',
    ip: '10.120.40.11:9092',
    uptime: '158天 12小时 40分',
    startTime: '2026-06-01 00:00:00',
    heapTotalGB: 36,
    heapUsedGB: 12,
    heapFreeGB: 24,
    nonHeapTotalGB: 36,
    nonHeapUsedGB: 8,
    nonHeapFreeGB: 28,
    topicMsgInPerSec: 90,
    topicBytesInPerSec: 125,
    topicBytesOutPerSec: 234,
    topicRejectedBytesPerSec: 12,
    topicFetchFailedCountPerSec: 45,
    syncFailedReplicas: 0,
    leaderReplicas: 150,
    partitionCount: 568,
    offlinePartitions: 0,
    leaderElectionTimeMs: 90,
    consumerProduceFetchTimeMs: 120,
    maxLagFollowerLeader: 1233,
  },
  {
    id: 'mq-02',
    name: 'hologram-rocketmq-trade-bus',
    clusterName: 'RocketMQ 交易消息总线',
    type: 'Apache RocketMQ 5.2',
    ip: '10.120.40.15:9876',
    uptime: '88天 06小时 15分',
    startTime: '2026-08-09 14:00:00',
    heapTotalGB: 36,
    heapUsedGB: 15,
    heapFreeGB: 21,
    nonHeapTotalGB: 36,
    nonHeapUsedGB: 10,
    nonHeapFreeGB: 26,
    topicMsgInPerSec: 180,
    topicBytesInPerSec: 260,
    topicBytesOutPerSec: 480,
    topicRejectedBytesPerSec: 0,
    topicFetchFailedCountPerSec: 8,
    syncFailedReplicas: 0,
    leaderReplicas: 210,
    partitionCount: 840,
    offlinePartitions: 0,
    leaderElectionTimeMs: 45,
    consumerProduceFetchTimeMs: 85,
    maxLagFollowerLeader: 420,
  },
  {
    id: 'mq-03',
    name: 'hologram-rabbitmq-async-tasks',
    clusterName: 'RabbitMQ 异步任务队列',
    type: 'RabbitMQ 3.13 Cluster',
    ip: '10.120.40.20:5672',
    uptime: '45天 20小时 10分',
    startTime: '2026-09-21 08:30:00',
    heapTotalGB: 36,
    heapUsedGB: 9,
    heapFreeGB: 27,
    nonHeapTotalGB: 36,
    nonHeapUsedGB: 6,
    nonHeapFreeGB: 30,
    topicMsgInPerSec: 45,
    topicBytesInPerSec: 85,
    topicBytesOutPerSec: 140,
    topicRejectedBytesPerSec: 0,
    topicFetchFailedCountPerSec: 2,
    syncFailedReplicas: 0,
    leaderReplicas: 90,
    partitionCount: 360,
    offlinePartitions: 0,
    leaderElectionTimeMs: 25,
    consumerProduceFetchTimeMs: 60,
    maxLagFollowerLeader: 150,
  },
];

// 搜索（集群名 / 中文名 / IP / 类型）与中间件类型筛选组合生效
export function filterMessageQueueClusters(
  clusters: MessageQueueCluster[],
  keyword: string,
  typeFilter: MessageQueueTypeFilter,
): MessageQueueCluster[] {
  const normalized = keyword.trim().toLowerCase();
  return clusters.filter((item) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesKeyword =
      normalized === '' ||
      item.name.toLowerCase().includes(normalized) ||
      item.clusterName.toLowerCase().includes(normalized) ||
      item.type.toLowerCase().includes(normalized) ||
      item.ip.includes(normalized);
    return matchesType && matchesKeyword;
  });
}

// 由筛选后集群列表实时计算：Partition / Leader 合计、吞吐合计、
// 最大滞后与 Partition 在线率（无 Partition 时按 0 处理）
export function calcMessageQueueSummary(
  clusters: MessageQueueCluster[],
): MessageQueueSummary {
  let partitionCount = 0;
  let leaderReplicas = 0;
  let offlinePartitions = 0;
  let syncFailedReplicas = 0;
  let topicMsgInPerSec = 0;
  let topicBytesInPerSec = 0;
  let topicBytesOutPerSec = 0;
  let maxLag = 0;
  for (const item of clusters) {
    partitionCount += item.partitionCount;
    leaderReplicas += item.leaderReplicas;
    offlinePartitions += item.offlinePartitions;
    syncFailedReplicas += item.syncFailedReplicas;
    topicMsgInPerSec += item.topicMsgInPerSec;
    topicBytesInPerSec += item.topicBytesInPerSec;
    topicBytesOutPerSec += item.topicBytesOutPerSec;
    maxLag = Math.max(maxLag, item.maxLagFollowerLeader);
  }
  return {
    total: clusters.length,
    partitionCount,
    leaderReplicas,
    offlinePartitions,
    syncFailedReplicas,
    topicMsgInPerSec,
    topicBytesInPerSec,
    topicBytesOutPerSec,
    maxLag,
    partitionOnlineRate:
      partitionCount > 0
        ? Math.round(((partitionCount - offlinePartitions) / partitionCount) * 100000) / 1000
        : 0,
  };
}
