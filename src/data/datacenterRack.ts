// 机房机架与物理拓扑数据模块：健康与配电负荷口径、筛选选项、阈值配置、
// 筛选与汇总计算统一由此提供，视图只做展示与联动。
// 页头指标、机柜卡片与汇总条全部由机柜列表实时计算，不再在视图里写死。

import type {
  DatacenterRack,
  RackHealthFilter,
  RackLoadFilter,
  RackSummary,
} from '../types';

/** 配电负荷率告警阈值（%）：负荷档位筛选与卡片着色共用同一口径 */
export const RACK_POWER_WARNING = 70;
export const RACK_POWER_CRITICAL = 85;

/** 冷通道送风合规上限（°C，ASHRAE A1 推荐区间上界） */
export const RACK_INLET_TEMP_MAX = 27;

/** PDU 双路进线基准配置：电流由机柜实时负荷按双路均分推导 */
export const RACK_PDU_CONFIG = {
  voltageA: 224.2,
  voltageB: 223.8,
  powerFactor: 0.998,
  pue: 1.18,
  pueLabel: '绿色智算',
};

/** 机柜健康口径：由柜内节点状态推导，临界优先于预警 */
export type RackHealth = Exclude<RackHealthFilter, 'all'>;

export const RACK_HEALTH_LABELS: Record<RackHealth, string> = {
  normal: '健康',
  warning: '含预警节点',
  critical: '含临界故障',
};

export const RACK_HEALTH_FILTER_OPTIONS: { value: RackHealthFilter; label: string }[] = [
  { value: 'all', label: '全部健康状态' },
  { value: 'normal', label: RACK_HEALTH_LABELS.normal },
  { value: 'warning', label: RACK_HEALTH_LABELS.warning },
  { value: 'critical', label: RACK_HEALTH_LABELS.critical },
];

/** 配电负荷档位：按告警阈值划分，与卡片着色口径一致 */
export const RACK_LOAD_FILTER_OPTIONS: { value: RackLoadFilter; label: string }[] = [
  { value: 'all', label: '全部负荷' },
  { value: 'high', label: `高负荷（>${RACK_POWER_CRITICAL}%）` },
  { value: 'medium', label: `中负荷（${RACK_POWER_WARNING}%–${RACK_POWER_CRITICAL}%）` },
  { value: 'low', label: `低负荷（≤${RACK_POWER_WARNING}%）` },
];

/** 单柜空间占用率（%） */
export const rackOccupancyRate = (rack: DatacenterRack): number =>
  rack.totalU > 0 ? (rack.occupiedU / rack.totalU) * 100 : 0;

/** 单柜配电负荷率（%） */
export const rackPowerRate = (rack: DatacenterRack): number =>
  rack.maxPowerKW > 0 ? (rack.powerLoadKW / rack.maxPowerKW) * 100 : 0;

/** 单柜健康状态：柜内任一节点临界则整柜临界，其次预警 */
export const rackHealth = (rack: DatacenterRack): RackHealth => {
  if (rack.units.some((unit) => unit.nodeStatus === 'critical')) return 'critical';
  if (rack.units.some((unit) => unit.nodeStatus === 'warning')) return 'warning';
  return 'normal';
};

/** 单柜预警与临界故障节点数 */
export const rackAlertUnitCount = (rack: DatacenterRack): number =>
  rack.units.filter(
    (unit) => unit.nodeStatus === 'warning' || unit.nodeStatus === 'critical',
  ).length;

export const matchesRackLoad = (rack: DatacenterRack, load: RackLoadFilter): boolean => {
  const rate = rackPowerRate(rack);
  if (load === 'high') return rate > RACK_POWER_CRITICAL;
  if (load === 'medium') return rate > RACK_POWER_WARNING && rate <= RACK_POWER_CRITICAL;
  if (load === 'low') return rate <= RACK_POWER_WARNING;
  return true;
};

/** 机柜筛选：搜索匹配机柜编号、名称、区域与柜内主机名 */
export const filterRacks = (
  racks: DatacenterRack[],
  searchTerm: string,
  health: RackHealthFilter,
  load: RackLoadFilter,
): DatacenterRack[] => {
  const keyword = searchTerm.trim().toLowerCase();
  return racks.filter((rack) => {
    if (health !== 'all' && rackHealth(rack) !== health) return false;
    if (!matchesRackLoad(rack, load)) return false;
    if (!keyword) return true;
    const haystack = [
      rack.id,
      rack.name,
      rack.zone,
      ...rack.units.map((unit) => unit.hostname ?? ''),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(keyword);
  });
};

/** 机柜汇总：由筛选后列表实时计算，页头指标与汇总条共用 */
export const summarizeRacks = (racks: DatacenterRack[]): RackSummary => {
  const occupiedU = racks.reduce((sum, rack) => sum + rack.occupiedU, 0);
  const totalU = racks.reduce((sum, rack) => sum + rack.totalU, 0);
  const powerLoadKW = racks.reduce((sum, rack) => sum + rack.powerLoadKW, 0);
  const maxPowerKW = racks.reduce((sum, rack) => sum + rack.maxPowerKW, 0);
  return {
    total: racks.length,
    healthy: racks.filter((rack) => rackHealth(rack) === 'normal').length,
    warning: racks.filter((rack) => rackHealth(rack) === 'warning').length,
    critical: racks.filter((rack) => rackHealth(rack) === 'critical').length,
    occupiedU,
    totalU,
    occupancyRate: totalU > 0 ? (occupiedU / totalU) * 100 : 0,
    powerLoadKW,
    maxPowerKW,
    powerRate: maxPowerKW > 0 ? (powerLoadKW / maxPowerKW) * 100 : 0,
    avgInletTempC:
      racks.length > 0
        ? racks.reduce((sum, rack) => sum + rack.inletTempC, 0) / racks.length
        : 0,
    maxExhaustTempC:
      racks.length > 0 ? Math.max(...racks.map((rack) => rack.exhaustTempC)) : 0,
    alertUnits: racks.reduce((sum, rack) => sum + rackAlertUnitCount(rack), 0),
  };
};

/** PDU 单路电流（A）：机柜负荷双路均分后按进线电压与功率因数推导 */
export const rackPduCurrentA = (rack: DatacenterRack, voltage: number): number =>
  voltage > 0
    ? (rack.powerLoadKW * 1000) / 2 / (voltage * RACK_PDU_CONFIG.powerFactor)
    : 0;
