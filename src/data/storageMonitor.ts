import type {
  HardwareStatus,
  StorageDevice,
  StorageStatusFilter,
  StorageSummary,
  StorageTypeFilter,
} from '../types';

// 存储监控页口径：状态文案、筛选选项与纠删码配置抽离为数据模块，
// 页头指标与 KPI 卡由筛选后存储池列表实时计算，不在视图里写死数值。
export const STORAGE_STATUS_LABELS: Record<HardwareStatus, string> = {
  normal: '健康在线',
  warning: '热备重建中',
  critical: '严重告警',
  offline: '离线',
};

export const STORAGE_STATUS_OPTIONS: { value: StorageStatusFilter; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'normal', label: STORAGE_STATUS_LABELS.normal },
  { value: 'warning', label: STORAGE_STATUS_LABELS.warning },
  { value: 'critical', label: STORAGE_STATUS_LABELS.critical },
  { value: 'offline', label: STORAGE_STATUS_LABELS.offline },
];

export const STORAGE_TYPE_OPTIONS: { value: StorageTypeFilter; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'NVMe-oF Array', label: 'NVMe-oF 全闪阵列' },
  { value: 'Ceph Distributed Pool', label: 'Ceph 分布式池' },
  { value: 'Enterprise SAN', label: '企业级 SAN' },
  { value: 'High-Cap DAS', label: '高吞吐 DAS' },
];

// 分布式池纠删码配置：数据片 + 校验片，容忍故障数即校验片数
export const STORAGE_ERASURE_CODING = { dataShards: 8, parityShards: 4 };

export function filterStorages(
  storages: StorageDevice[],
  keyword: string,
  status: StorageStatusFilter,
  type: StorageTypeFilter,
): StorageDevice[] {
  const kw = keyword.trim().toLowerCase();
  return storages.filter((device) => {
    if (status !== 'all' && device.status !== status) return false;
    if (type !== 'all' && device.type !== type) return false;
    if (!kw) return true;
    return [device.id, device.name, device.type, device.vendor, device.raidType]
      .join(' ')
      .toLowerCase()
      .includes(kw);
  });
}

export function summarizeStorages(storages: StorageDevice[]): StorageSummary {
  const total = storages.length;
  const capacityTB = storages.reduce((acc, s) => acc + s.capacityTB, 0);
  const usedTB = storages.reduce((acc, s) => acc + s.usedTB, 0);
  const avg = (pick: (s: StorageDevice) => number) =>
    total === 0 ? 0 : storages.reduce((acc, s) => acc + pick(s), 0) / total;
  return {
    total,
    healthy: storages.filter((s) => s.status === 'normal').length,
    rebuilding: storages.filter((s) => s.rebuildProgress !== undefined).length,
    capacityTB,
    usedTB,
    usageRate: capacityTB === 0 ? 0 : (usedTB / capacityTB) * 100,
    totalIops: storages.reduce((acc, s) => acc + s.iops, 0),
    avgReadLatencyMs: avg((s) => s.readLatencyMs),
    avgWriteLatencyMs: avg((s) => s.writeLatencyMs),
    avgHealthScore: avg((s) => s.healthScore),
  };
}
