// 事件复盘回顾数据模块：复盘档案清单、类型清单与汇总统计均由本模块提供，
// 视图只做展示与筛选联动，不再内联写死数据。

export interface EventReviewItem {
  id: string;              // e.g. REV-2026-99101
  title: string;           // 标题
  type: string;            // 事件类型
  occurTime: string;       // 发生时间
  severity: '重大' | '严重' | '一般' | '轻微' | '消息'; // 级别
  status: '已复盘' | '已生成SOP' | '专家复盘' | '待追责'; // 状态
  systemName: string;      // 所属系统
  sourceIp: string;        // 来源IP
  assignee: string;        // 负责人
  handler: string;         // 处理人
  count: number;           // 发生次数
  rootCause: string;       // 根因分析
  takeaway: string;        // 改进建议与复盘沉淀
  timelineTrace: { time: string; stage: string; note: string }[];
}

export const REVIEW_EVENTS: EventReviewItem[] = [
  {
    id: 'REV-2026-99101',
    title: '天津西区 04 号读写天线驻波比损耗复盘',
    type: '硬件故障',
    occurTime: '2026/11/05 16:20:00',
    severity: '严重',
    status: '已复盘',
    systemName: '电子标识感知集中监控系统',
    sourceIp: '10.120.45.21',
    assignee: '张建国',
    handler: '李明远',
    count: 2,
    rootCause: '户外同轴射频缆线接口密封防潮胶带老化渗水，导致馈线阻抗增加，引发驻波比(VSWR)升至 2.15。',
    takeaway: '全面排查西区 24 处卡口天线接头，升级为 IP68 军工级双层防防潮防水热缩套管。',
    timelineTrace: [
      { time: '2026/11/05 16:20:00', stage: '告警触发', note: 'VSWR 指标突破阈值 1.5，系统自动生成严重告警' },
      { time: '2026/11/05 16:22:15', stage: '响应派单', note: '值班员响应并把工单指派给硬件工程师李明远' },
      { time: '2026/11/05 16:35:00', stage: '现场定位', note: '现场示波器检测发现 4 号通道馈线反射功率偏大' },
      { time: '2026/11/05 16:50:00', stage: '故障排除', note: '更换新封装同轴缆线及避雷适配器，驻波比恢复至 1.12' },
      { time: '2026/11/05 17:10:00', stage: '复盘归档', note: '完成复盘报告并更新户外天线防潮保养规范文档' },
    ],
  },
  {
    id: 'REV-2026-99102',
    title: 'MySQL 高可用数据库主从复制心跳超时复盘',
    type: '软件异常',
    occurTime: '2026/11/05 11:10:00',
    severity: '重大',
    status: '已生成SOP',
    systemName: '全息资产高可用数据库集群',
    sourceIp: '10.120.12.04',
    assignee: '赵振华',
    handler: '赵振华',
    count: 1,
    rootCause: '全量快照备份任务在高峰期执行，触发磁盘 IO 吞吐满载，致使 Binlog dump 线程微延迟。',
    takeaway: '将全量物理备份任务调整至凌晨 03:00~05:00 业务低峰期，并启用 cgroups 限制备份进程 IO 限速。',
    timelineTrace: [
      { time: '2026/11/05 11:10:00', stage: '告警触发', note: 'Slave 延迟超过 10s 判定阈值' },
      { time: '2026/11/05 11:11:30', stage: 'DBA 接入', note: '赵振华介入定位到与 xtrabackup 进程抢占 IO 资源' },
      { time: '2026/11/05 11:15:00', stage: '应急处置', note: '临时暂停全量备份进程，优先保障主从同步' },
      { time: '2026/11/05 11:18:00', stage: '恢复确认', note: '复制延迟降低至 0ms，主从数据全量一致' },
    ],
  },
  {
    id: 'REV-2026-99103',
    title: '高新区双基识读车道 03 号 AI 视觉响应超时复盘',
    type: '接口超时',
    occurTime: '2026/11/04 19:45:00',
    severity: '一般',
    status: '已复盘',
    systemName: '双基识读融合推断分析系统',
    sourceIp: '10.120.34.60',
    assignee: '王海峰',
    handler: '王海峰',
    count: 3,
    rootCause: '夜间雨雪天气导致车牌反射杂光，AI 模型置信度较低触发昂贵的多次反向修正计算。',
    takeaway: '引入前端补光灯亮度自动适应策略，优化 TensorRT 模型的算子批处理大小（Batch Size=8）。',
    timelineTrace: [
      { time: '2026/11/04 19:45:00', stage: '告警触发', note: 'Restful 接口耗时达到 3,250ms' },
      { time: '2026/11/04 19:48:00', stage: '降级生效', note: '系统自动开启快速过滤降级，优先保证 RFID 识读数据' },
      { time: '2026/11/04 20:05:00', stage: '参数热更新', note: '调整显存池大小与推理线程数，响应降至 120ms' },
    ],
  },
  {
    id: 'REV-2026-99104',
    title: '海河卡口边缘控制器 PoE 网口丢包复盘分析',
    type: '网络抖动',
    occurTime: '2026/11/04 14:15:00',
    severity: '轻微',
    status: '已生成SOP',
    systemName: '智慧交通RFID数据采集网关系统',
    sourceIp: '10.120.99.15',
    assignee: '李明远',
    handler: '李明远',
    count: 4,
    rootCause: 'PoE 交换机芯片温度升高引发以太网物理层自协商双工模式误切换。',
    takeaway: '在网关控制器上固化 1000Mbps Full-Duplex 强制全双工参数，禁止自动重协商降级。',
    timelineTrace: [
      { time: '2026/11/04 14:15:00', stage: '告警触发', note: '物理丢包率突破 0.5% 指标线' },
      { time: '2026/11/04 14:22:00', stage: '远程调优', note: '下发命令锁定网口双工速率，丢包率瞬间归零' },
    ],
  },
  {
    id: 'REV-2026-99105',
    title: 'Redis 缓存集群大 Key 穿透打爆后端存储复盘',
    type: '软件异常',
    occurTime: '2026/11/03 22:30:00',
    severity: '严重',
    status: '专家复盘',
    systemName: '高速缓存调度与分布式锁中心',
    sourceIp: '10.120.88.04',
    assignee: '顾亚军',
    handler: '顾亚军',
    count: 2,
    rootCause: '热门全息标签配置全局 Hash Key 未设置随机过期时间，多节点集中在整点失效。',
    takeaway: '引入 Cache Expire Jitter（随机打散 300s~600s 过期窗口）与布隆过滤器（BloomFilter）。',
    timelineTrace: [
      { time: '2026/11/03 22:30:00', stage: '告警触发', note: 'Redis 命中率降至 72%，DB 查询并发骤增' },
      { time: '2026/11/03 22:33:00', stage: '热加载', note: '手动热刷新分布式二级缓存，隔离数据库穿透流量' },
    ],
  },
  {
    id: 'REV-2026-99106',
    title: '核心网关防火墙长连接会话表容量爆表事件回顾',
    type: '网络抖动',
    occurTime: '2026/11/03 15:10:00',
    severity: '重大',
    status: '待追责',
    systemName: '边界网络安全防护防火墙',
    sourceIp: '10.120.01.01',
    assignee: '程总工',
    handler: '程总工',
    count: 5,
    rootCause: '第三方外部压力测试工具未正常发送 FIN/RST 报文，导致数百万长连接僵死保持。',
    takeaway: '对压测网段实施独立沙箱隔离，防火墙上线 Keep-Alive 超时强制释放规则（120s）。',
    timelineTrace: [
      { time: '2026/11/03 15:10:00', stage: '告警触发', note: '防火墙并发 TCP 会话突破 170 万' },
      { time: '2026/11/03 15:18:00', stage: '命令清理', note: '执行 CLI 命令 `clear session all inactive` 释放连接' },
    ],
  },
  {
    id: 'REV-2026-99107',
    title: '机房防爆电磁波瞬态噪声引起传感抖动复盘',
    type: '传感器失效',
    occurTime: '2026/11/02 10:20:00',
    severity: '轻微',
    status: '已复盘',
    systemName: '动环物联网硬件检测系统',
    sourceIp: '10.120.78.12',
    assignee: '孙立伟',
    handler: '孙立伟',
    count: 1,
    rootCause: '机房新装大功率空调配电箱启动瞬间产生脉冲尖峰干扰。',
    takeaway: '为传感采集总线加装屏蔽磁环与防浪涌压敏电阻。',
    timelineTrace: [
      { time: '2026/11/02 10:20:00', stage: '告警触发', note: '温湿度离群尖峰抖动' },
      { time: '2026/11/02 10:35:00', stage: '加装屏蔽', note: '现场硬件加固后恢复正常' },
    ],
  },
];

// 全部事件类型：由档案数据去重推导，新增类型自动进入类型下拉
export const REVIEW_EVENT_TYPES: string[] = [
  ...new Set(REVIEW_EVENTS.map((item) => item.type)),
];

// 历史沉淀 SOP 篇数：往期已归档复盘沉淀的规范篇数（不含本清单内新生成的 SOP）
export const HISTORICAL_SOP_COUNT = 5;

export interface ReviewSummary {
  total: number;
  sopCount: number;
  slaRate: number;
  recurrenceRate: number;
}

// 由筛选后列表实时计算：复盘事件总数、沉淀 SOP 总篇数、
// 根因分析 SLA 达标率（已完成复盘、非待追责占比）与同类故障再次复发率（发生次数大于 1 的事件占比）
export function calcReviewSummary(items: EventReviewItem[]): ReviewSummary {
  const total = items.length;
  const sopCount =
    HISTORICAL_SOP_COUNT + items.filter((e) => e.status === '已生成SOP').length;
  const slaRate =
    total > 0
      ? (items.filter((e) => e.status !== '待追责').length / total) * 100
      : 0;
  const recurrenceRate =
    total > 0 ? (items.filter((e) => e.count > 1).length / total) * 100 : 0;
  return { total, sopCount, slaRate, recurrenceRate };
}
