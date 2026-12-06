// 电子标签监控页：设备树与双基站卡口点位数据
// 数据与视图分离，视图仅负责筛选与展示。

export interface DualBaseLocationItem {
  rank: number;
  locationName: string;
  district: string;
  rfidRate: number;
  videoRate: number;
  avgRate: number;
  status: 'excellent' | 'normal' | 'attention';
  xPct: number;
  yPct: number;
}

export const TOP10_DUAL_BASE_LOCATIONS: DualBaseLocationItem[] = [
  { rank: 1, locationName: '天津市河西区湘江道 34号', district: '河西区湘江道核心卡口', rfidRate: 99.5, videoRate: 98.9, avgRate: 99.20, status: 'excellent', xPct: 45, yPct: 42 },
  { rank: 2, locationName: '天津滨海新区港区智能卡口 01#', district: '滨海新区集装箱货运通道', rfidRate: 99.2, videoRate: 98.6, avgRate: 98.90, status: 'excellent', xPct: 68, yPct: 35 },
  { rank: 3, locationName: '天津西青区智造工业园区 02#', district: '西青区总装物流大门', rfidRate: 99.0, videoRate: 98.4, avgRate: 98.70, status: 'excellent', xPct: 32, yPct: 58 },
  { rank: 4, locationName: '天津南开区鞍山道智能卡口 03#', district: '南开区医疗物资配送站', rfidRate: 98.8, videoRate: 98.2, avgRate: 98.50, status: 'excellent', xPct: 40, yPct: 48 },
  { rank: 5, locationName: '天津津南区海河教育园卡口 04#', district: '海河教育园科研物资通道', rfidRate: 98.6, videoRate: 98.0, avgRate: 98.30, status: 'excellent', xPct: 55, yPct: 62 },
  { rank: 6, locationName: '天津北辰区陆港枢纽站 05#', district: '北辰区多式联运枢纽', rfidRate: 98.4, videoRate: 97.8, avgRate: 98.10, status: 'normal', xPct: 50, yPct: 22 },
  { rank: 7, locationName: '天津东丽区航空物流园区 06#', district: '东丽区机场保税物流口', rfidRate: 98.2, videoRate: 97.5, avgRate: 97.85, status: 'normal', xPct: 62, yPct: 40 },
  { rank: 8, locationName: '天津静海区综合保税区 07#', district: '静海区保税仓查验闸口', rfidRate: 98.0, videoRate: 97.2, avgRate: 97.60, status: 'normal', xPct: 28, yPct: 75 },
  { rank: 9, locationName: '天津武清区京津冀枢纽站 08#', district: '武清区电商物流中心', rfidRate: 97.8, videoRate: 97.0, avgRate: 97.40, status: 'normal', xPct: 38, yPct: 15 },
  { rank: 10, locationName: '天津宝坻区工业园通道 09#', district: '宝坻区智能装备基地', rfidRate: 97.5, videoRate: 96.8, avgRate: 97.15, status: 'normal', xPct: 58, yPct: 12 },
];

export interface RfidTreeDeviceItem {
  id: string;
  name: string;
  category: 'fixed_reader' | 'controller' | 'rv_allinone';
  categoryLabel: string;
  ipAddress: string;
  deviceType: string;
  spec: string;
  status: 'online' | 'warning' | 'offline';
  uptimeStr: string;
  lastActiveTime: string;
  antennaVswr: {
    antenna1: { vswr: string; status: string; powerDbm: number };
    antenna2: { vswr: string; status: string; powerDbm: number };
    antenna3: { vswr: string; status: string; powerDbm: number };
    antenna4: { vswr: string; status: string; powerDbm: number };
  };
  noDataMonitoringMin: number;
  noDataCurrentMin: number;
  throughputPerSec: number;
}

export const DEFAULT_TREE_RFID_DEVICES: RfidTreeDeviceItem[] = [
  // 1. 固定式读写设备
  {
    id: 'rfid-fix-01',
    name: '固定读写设备1',
    category: 'fixed_reader',
    categoryLabel: '固定式读写设备',
    ipAddress: '192.168.10.101',
    deviceType: '固定式超高频 RFID 读写设备',
    spec: '4通道 / 33dBm / Gen2 V2 / PoE+',
    status: 'online',
    uptimeStr: '128天 14小时 20分',
    lastActiveTime: '2026-11-06 08:06:45',
    antennaVswr: {
      antenna1: { vswr: '1.15', status: '匹配极佳', powerDbm: 30 },
      antenna2: { vswr: '1.22', status: '匹配良好', powerDbm: 30 },
      antenna3: { vswr: '1.18', status: '匹配极佳', powerDbm: 28 },
      antenna4: { vswr: '1.25', status: '匹配良好', powerDbm: 28 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 450,
  },
  {
    id: 'rfid-fix-02',
    name: '固定读写设备2',
    category: 'fixed_reader',
    categoryLabel: '固定式读写设备',
    ipAddress: '192.168.10.102',
    deviceType: '固定式工业 RFID 读写设备',
    spec: '4通道 / 30dBm / IP67 防尘防水',
    status: 'online',
    uptimeStr: '95天 06小时 10分',
    lastActiveTime: '2026-11-06 08:06:40',
    antennaVswr: {
      antenna1: { vswr: '1.18', status: '匹配极佳', powerDbm: 30 },
      antenna2: { vswr: '1.20', status: '匹配良好', powerDbm: 30 },
      antenna3: { vswr: '1.24', status: '匹配良好', powerDbm: 26 },
      antenna4: { vswr: '1.19', status: '匹配极佳', powerDbm: 26 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 380,
  },
  {
    id: 'rfid-fix-03',
    name: '固定读写设备3',
    category: 'fixed_reader',
    categoryLabel: '固定式读写设备',
    ipAddress: '192.168.10.103',
    deviceType: '固定式 PROFINET 读写设备',
    spec: '4通道 / 30dBm / 双网口环网',
    status: 'online',
    uptimeStr: '210天 10小时 00分',
    lastActiveTime: '2026-11-06 08:06:30',
    antennaVswr: {
      antenna1: { vswr: '1.12', status: '匹配极佳', powerDbm: 32 },
      antenna2: { vswr: '1.16', status: '匹配极佳', powerDbm: 32 },
      antenna3: { vswr: '1.21', status: '匹配良好', powerDbm: 30 },
      antenna4: { vswr: '1.28', status: '匹配良好', powerDbm: 30 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 520,
  },

  // 2. 控制器
  {
    id: 'rfid-ctrl-01',
    name: '控制器123',
    category: 'controller',
    categoryLabel: '控制器',
    ipAddress: '192.168.10.201',
    deviceType: '工业标识边缘解析控制器',
    spec: '8口 RS485/CAN / Linux 6.6 / 双网口',
    status: 'online',
    uptimeStr: '160天 18小时 40分',
    lastActiveTime: '2026-11-06 08:06:50',
    antennaVswr: {
      antenna1: { vswr: '1.10', status: '匹配极佳', powerDbm: 28 },
      antenna2: { vswr: '1.14', status: '匹配极佳', powerDbm: 28 },
      antenna3: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
      antenna4: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 620,
  },
  {
    id: 'rfid-ctrl-02',
    name: '控制器1234',
    category: 'controller',
    categoryLabel: '控制器',
    ipAddress: '192.168.10.202',
    deviceType: 'PLC 智能协议转换控制器',
    spec: '双千兆网口 / Modbus-TCP / Profinet',
    status: 'online',
    uptimeStr: '180天 12小时 00分',
    lastActiveTime: '2026-11-06 08:06:20',
    antennaVswr: {
      antenna1: { vswr: '1.12', status: '匹配极佳', powerDbm: 26 },
      antenna2: { vswr: '1.15', status: '匹配极佳', powerDbm: 26 },
      antenna3: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
      antenna4: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 410,
  },
  {
    id: 'rfid-ctrl-03',
    name: '控制器1235',
    category: 'controller',
    categoryLabel: '控制器',
    ipAddress: '192.168.10.203',
    deviceType: 'AGV 搬运移动读写控制器',
    spec: '防震动 / 24V DC / 无线 5G 模组',
    status: 'online',
    uptimeStr: '110天 08小时 30分',
    lastActiveTime: '2026-11-06 08:06:55',
    antennaVswr: {
      antenna1: { vswr: '1.14', status: '匹配极佳', powerDbm: 30 },
      antenna2: { vswr: '1.18', status: '匹配极佳', powerDbm: 30 },
      antenna3: { vswr: '1.15', status: '匹配极佳', powerDbm: 28 },
      antenna4: { vswr: '1.20', status: '匹配良好', powerDbm: 28 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 310,
  },

  // 3. RV一体机
  {
    id: 'rfid-rv-01',
    name: 'RV一体机1',
    category: 'rv_allinone',
    categoryLabel: 'RV一体机',
    ipAddress: '192.168.10.301',
    deviceType: 'RV 激光赋码/视觉/校验一体机',
    spec: '30W 飞秒激光 / CCD 视觉校验 / RFID 写入',
    status: 'online',
    uptimeStr: '145天 09小时 15分',
    lastActiveTime: '2026-11-06 08:06:58',
    antennaVswr: {
      antenna1: { vswr: '1.16', status: '匹配极佳', powerDbm: 28 },
      antenna2: { vswr: '1.19', status: '匹配极佳', powerDbm: 28 },
      antenna3: { vswr: '1.21', status: '匹配良好', powerDbm: 26 },
      antenna4: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 280,
  },
  {
    id: 'rfid-rv-02',
    name: 'RV一体机2',
    category: 'rv_allinone',
    categoryLabel: 'RV一体机',
    ipAddress: '192.168.10.302',
    deviceType: 'RV 工业高精喷码一体机',
    spec: '600DPI 墨水喷码 / 自动化感应读头',
    status: 'online',
    uptimeStr: '88天 14小时 00分',
    lastActiveTime: '2026-11-06 08:06:12',
    antennaVswr: {
      antenna1: { vswr: '1.15', status: '匹配极佳', powerDbm: 26 },
      antenna2: { vswr: '1.18', status: '匹配极佳', powerDbm: 26 },
      antenna3: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
      antenna4: { vswr: '暂无', status: '端口备用', powerDbm: 0 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 240,
  },
  {
    id: 'rfid-rv-03',
    name: 'RV一体机3',
    category: 'rv_allinone',
    categoryLabel: 'RV一体机',
    ipAddress: '192.168.10.303',
    deviceType: 'RV 电子标签打印读写一体机',
    spec: '热敏打印 / RFID 芯片实时编码',
    status: 'online',
    uptimeStr: '200天 05小时 40分',
    lastActiveTime: '2026-11-06 08:06:42',
    antennaVswr: {
      antenna1: { vswr: '1.16', status: '匹配极佳', powerDbm: 30 },
      antenna2: { vswr: '1.19', status: '匹配极佳', powerDbm: 30 },
      antenna3: { vswr: '1.21', status: '匹配良好', powerDbm: 28 },
      antenna4: { vswr: '1.23', status: '匹配良好', powerDbm: 28 },
    },
    noDataMonitoringMin: 15,
    noDataCurrentMin: 0,
    throughputPerSec: 350,
  },
];
