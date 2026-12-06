// 电子标签监控页：巡查记录、设备预警与离线故障数据
// 数据与视图分离，视图仅负责筛选与展示。

export interface InspectionRecord {
  id: string;
  deviceName: string;
  location: string;
  inspector: string;
  checkItems: string;
  result: 'normal' | 'warning' | 'calibrated';
  vswrValue: string;
  inspectionTime: string;
}

const INSPECTION_LOGS: InspectionRecord[] = [
  {
    id: 'INS-2026-089',
    deviceName: '固定式读写设备_Impinj_R700_01',
    location: '制造车间 A 跨区通道 01#',
    inspector: '张伟 (边缘标识组)',
    checkItems: '天线 1-4# 驻波比测试、防爆外壳密封、供电电压 24V',
    result: 'normal',
    vswrValue: 'VSWR 1.15',
    inspectionTime: '2026-11-06 08:15:00',
  },
  {
    id: 'INS-2026-088',
    deviceName: '控制器_Edge_IoT_Master_123',
    location: '智能仓储 B 区控制柜 01',
    inspector: '李娜 (硬件巡检组)',
    checkItems: '8口 RS485 链路校验、PoE 网口物理链路',
    result: 'calibrated',
    vswrValue: 'VSWR 1.22 (已校准)',
    inspectionTime: '2026-11-05 18:40:00',
  },
  {
    id: 'INS-2026-087',
    deviceName: 'RV一体机_Laser_Coder_01',
    location: '总装产线 3 号线头工位',
    inspector: '王强 (标识自动化组)',
    checkItems: '激光赋码镜头防尘擦拭、QR/ Handle 码在线校验读头',
    result: 'normal',
    vswrValue: 'N/A (光学识别)',
    inspectionTime: '2026-11-05 14:10:00',
  },
];

export interface DeviceWarningMonitorItem {
  id: string;
  model: string;          // 设备型号 (e.g. GTR12332322)
  pointName: string;      // 点位名称 (e.g. 新市区红光山)
  warningName: string;    // 预警名称 (e.g. 设备网络中断,功率异常)
  warningTypes: ('network' | 'power' | 'vswr' | 'cpu' | 'temp')[];
  alarmTime: string;      // 报警时间 (e.g. 2026/11/06 08:35:12)
  installTime: string;    // 安装时间 (e.g. 2025/06/15 12:12:20)
  devicePower: string;    // 设备功率 (e.g. 90)
  temperature: string;    // 温度 (e.g. 23°C)
  severity: 'critical' | 'warning' | 'info';
  status: 'active' | 'processing' | 'resolved';
  ipAddress: string;
  firmwareVersion: string;
}

export const DEVICE_WARNING_MONITOR_LIST: DeviceWarningMonitorItem[] = [
  {
    id: 'WRN-2026-101',
    model: 'GTR12332322',
    pointName: '天津港智能物联网卡口 01#',
    warningName: '设备网络中断,功率异常',
    warningTypes: ['network', 'power'],
    alarmTime: '2026/11/06 08:35:12',
    installTime: '2026/01/15 10:00:00',
    devicePower: '90',
    temperature: '23°C',
    severity: 'critical',
    status: 'active',
    ipAddress: '192.168.10.105',
    firmwareVersion: 'v4.2.8-industrial',
  },
  {
    id: 'WRN-2026-102',
    model: 'GTR12332322',
    pointName: '河西区湘江道电子标识卡口 02#',
    warningName: '设备网络中断,功率异常',
    warningTypes: ['network', 'power'],
    alarmTime: '2026/11/06 08:12:45',
    installTime: '2026/02/20 09:30:00',
    devicePower: '90',
    temperature: '25°C',
    severity: 'critical',
    status: 'processing',
    ipAddress: '192.168.10.106',
    firmwareVersion: 'v4.2.8-industrial',
  },
  {
    id: 'WRN-2026-103',
    model: 'FX9600-RFID-02',
    pointName: '滨海新区物流自贸区卡口 03#',
    warningName: '天线驻波异常',
    warningTypes: ['vswr'],
    alarmTime: '2026/11/06 07:50:30',
    installTime: '2026/03/12 14:15:00',
    devicePower: '33',
    temperature: '38°C',
    severity: 'warning',
    status: 'active',
    ipAddress: '192.168.10.107',
    firmwareVersion: 'v5.1.0-ultra',
  },
  {
    id: 'WRN-2026-104',
    model: 'R700-EDGE-04',
    pointName: '西青工业园区智能闸口 04#',
    warningName: 'CPU利用率高项,温度异常',
    warningTypes: ['cpu', 'temp'],
    alarmTime: '2026/11/06 06:15:08',
    installTime: '2026/04/18 10:45:00',
    devicePower: '30',
    temperature: '48°C',
    severity: 'warning',
    status: 'processing',
    ipAddress: '192.168.10.108',
    firmwareVersion: 'v6.0.2-edge',
  },
  {
    id: 'WRN-2026-105',
    model: 'GTR12332322',
    pointName: '南开区智慧交通综合卡口 05#',
    warningName: '设备网络中断,功率异常',
    warningTypes: ['network', 'power'],
    alarmTime: '2026/11/05 23:40:19',
    installTime: '2026/05/25 12:10:00',
    devicePower: '90',
    temperature: '23°C',
    severity: 'critical',
    status: 'active',
    ipAddress: '192.168.10.109',
    firmwareVersion: 'v4.2.8-industrial',
  },
  {
    id: 'WRN-2026-106',
    model: 'Edge-IoT-Master-01',
    pointName: '津南海河教育园物流通道 06#',
    warningName: '温度异常',
    warningTypes: ['temp'],
    alarmTime: '2026/11/05 21:05:00',
    installTime: '2026/06/10 16:20:00',
    devicePower: '28',
    temperature: '51°C',
    severity: 'warning',
    status: 'active',
    ipAddress: '192.168.10.110',
    firmwareVersion: 'v3.8.1-plc',
  },
  {
    id: 'WRN-2026-107',
    model: 'Laser-Coder-RV-03',
    pointName: '北辰区陆港多式联运枢纽 07#',
    warningName: '天线驻波异常,功率异常',
    warningTypes: ['vswr', 'power'],
    alarmTime: '2026/11/05 18:22:34',
    installTime: '2026/07/22 11:10:00',
    devicePower: '85',
    temperature: '29°C',
    severity: 'warning',
    status: 'resolved',
    ipAddress: '192.168.10.111',
    firmwareVersion: 'v2.9.4-optics',
  },
  {
    id: 'WRN-2026-108',
    model: 'GTR12332322',
    pointName: '东丽区航空保税查验卡口 08#',
    warningName: '设备网络中断,功率异常',
    warningTypes: ['network', 'power'],
    alarmTime: '2026/11/05 15:10:00',
    installTime: '2026/08/15 08:30:00',
    devicePower: '90',
    temperature: '23°C',
    severity: 'critical',
    status: 'resolved',
    ipAddress: '192.168.10.112',
    firmwareVersion: 'v4.2.8-industrial',
  },
];

export interface OfflineDeviceItem {
  id: number;
  code: string;
  faultContent: string;
  faultProduct: string;
  offlineCount: number;
  severity: '消息' | '轻微' | '一般' | '严重' | '重大';
  startTime: string;
  recoveryTime: string;
  productCategory: 'fixed_reader' | 'controller' | 'rv_allinone';
}

export const OFFLINE_DEVICE_LIST: OfflineDeviceItem[] = [
  {
    id: 1,
    code: 'OFF-2026-001',
    faultContent: '服务器内存溢出告警',
    faultProduct: '固定式超高频读写设备_Impinj_R700',
    offlineCount: 2,
    severity: '消息',
    startTime: '2026/11/06 08:20:15',
    recoveryTime: '2026/11/06 08:35:10',
    productCategory: 'fixed_reader',
  },
  {
    id: 2,
    code: 'OFF-2026-002',
    faultContent: '设备告警',
    faultProduct: '工业标识控制器_Edge_IoT_Master',
    offlineCount: 3,
    severity: '轻微',
    startTime: '2026/11/06 07:45:00',
    recoveryTime: '2026/11/06 08:00:20',
    productCategory: 'controller',
  },
  {
    id: 3,
    code: 'OFF-2026-003',
    faultContent: '服务器内存溢出告警',
    faultProduct: 'RV激光赋码喷码一体机_Coder_01',
    offlineCount: 6,
    severity: '严重',
    startTime: '2026/11/06 06:12:30',
    recoveryTime: '2026/11/06 06:40:00',
    productCategory: 'rv_allinone',
  },
  {
    id: 4,
    code: 'OFF-2026-004',
    faultContent: '设备告警',
    faultProduct: '固定式工业 RFID 读写设备_UHF_02',
    offlineCount: 7,
    severity: '消息',
    startTime: '2026/11/05 23:10:45',
    recoveryTime: '2026/11/05 23:50:12',
    productCategory: 'fixed_reader',
  },
  {
    id: 5,
    code: 'OFF-2026-005',
    faultContent: 'RFID过车数据心跳断联告警',
    faultProduct: 'PLC 智能协议转换控制器_PLC_Master',
    offlineCount: 4,
    severity: '重大',
    startTime: '2026/11/05 19:30:00',
    recoveryTime: '2026/11/05 20:15:22',
    productCategory: 'controller',
  },
  {
    id: 6,
    code: 'OFF-2026-006',
    faultContent: '天线驻波比阻抗匹配异常',
    faultProduct: 'RV 电子标签打印读写一体机_RV_03',
    offlineCount: 2,
    severity: '一般',
    startTime: '2026/11/05 14:05:10',
    recoveryTime: '2026/11/05 14:28:40',
    productCategory: 'rv_allinone',
  },
];
