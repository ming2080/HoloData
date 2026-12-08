// 变更单回顾页的数据模块：变更单列表与汇总口径抽离自视图，
// 汇总卡由筛选后的列表实时计算，期望时间范围与关键词筛选变化时随之联动；
// 不在视图里写死统计值。
//
// 口径（按筛选后的变更单列表）：
// - 变更单总数：筛选后的变更单条数
// - 紧急与重大变更：类型为「紧急变更」或「重大变更」的变更单条数
// - 业务中断变更：业务是否中断为「是」的变更单条数
// - 已沉淀知识库：已加入知识库的变更单条数

export interface ChangeReviewItem {
  id: string;              // e.g. CR-2026-001
  code: string;            // 编号 (e.g. 209112382)
  type: '紧急变更' | '重大变更' | '标准变更' | '例行变更'; // 变更单类型
  content: '版本升级' | '更换配件' | '架构扩容' | '软件热加载' | '配置调优'; // 变更单内容
  interruptBusiness: '是' | '否'; // 业务是否中断
  priority: 'P1' | 'P2' | 'P3' | 'P4' | 'P5'; // 优先级
  system: string;          // 业务系统
  team: string;            // 处理团队
  description: string;     // 描述
  planStartTime: string;   // 期望开始时间
  planEndTime: string;     // 期望完成时间
  analyst: string;         // 分析人
  needApproval: '是' | '否'; // 是否需要审批
  hasDoc: boolean;         // 是否有文档
  docName?: string;        // 文档名称
  addedToKb?: boolean;     // 是否已加知识库
  timelineNodes: {
    stage: string;
    person: string;
    status: 'completed' | 'active' | 'pending';
  }[];
  formAudits: {
    operator: string;
    role: string;
    time: string;
    receiver: string;
    auditTime: string;
    auditStatus: string;
    comment?: string;
  }[];
}

export const CHANGE_REVIEWS: ChangeReviewItem[] = [
  {
    id: 'CR-2026-001',
    code: '209112382',
    type: '紧急变更',
    content: '版本升级',
    interruptBusiness: '是',
    priority: 'P1',
    system: '工业标识解析核心集群',
    team: '全息基础设施运维团队',
    description: '标识解析引擎 v3.2.1 补丁热加载，针对并发吞吐卡顿平滑升级。',
    planStartTime: '2026/11/06 12:23:23',
    planEndTime: '2026/11/06 13:30:00',
    analyst: '张帆',
    needApproval: '是',
    hasDoc: true,
    docName: '标识解析引擎v3.2.1升级复盘与回滚SOP.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '李建', status: 'completed' },
      { stage: '技术分析人', person: '张帆', status: 'completed' },
      { stage: '复核审批', person: '程总工', status: 'completed' },
      { stage: '现场实施', person: '张帆', status: 'completed' },
      { stage: '效果终验', person: '张建国', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '张帆',
        role: '基础设施架构师',
        time: '2026/11/06 12:23:23',
        receiver: '程总工',
        auditTime: '2026/11/06 13:30:00',
        auditStatus: '变更成功归档',
        comment: '核心集群 TPS 升至 125,000，业务完全平滑过度。',
      },
    ],
  },
  {
    id: 'CR-2026-002',
    code: '209112383',
    type: '紧急变更',
    content: '更换配件',
    interruptBusiness: '是',
    priority: 'P3',
    system: '天津西区 04 号天线系统',
    team: '硬件保障专家团队',
    description: '读写天线4号通道驻波比(VSWR)失配，现场热插拔更换同轴避雷缆线接头。',
    planStartTime: '2026/11/06 10:15:00',
    planEndTime: '2026/11/06 11:30:00',
    analyst: '李建',
    needApproval: '是',
    hasDoc: true,
    docName: 'RFID射频天线同轴线接头抢修总结.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '李建', status: 'completed' },
      { stage: '技术分析人', person: '李建', status: 'completed' },
      { stage: '复核审批', person: '李明远', status: 'completed' },
      { stage: '现场实施', person: '李建', status: 'completed' },
      { stage: '效果终验', person: '张建国', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '李建',
        role: '硬件工程师',
        time: '2026/11/06 10:15:00',
        receiver: '张建国',
        auditTime: '2026/11/06 11:30:00',
        auditStatus: '测试达标归档',
        comment: '衰减由 2.15VSWR 回落至 1.08，配件更换符合规范。',
      },
    ],
  },
  {
    id: 'CR-2026-003',
    code: '209112384',
    type: '重大变更',
    content: '更换配件',
    interruptBusiness: '是',
    priority: 'P4',
    system: '卡口边缘控制器',
    team: '智慧交通保障组',
    description: '卡口边缘控制器千兆 PoE 供电模块故障，停机清空并更换模块。',
    planStartTime: '2026/11/06 09:00:00',
    planEndTime: '2026/11/06 10:30:00',
    analyst: '赵勇',
    needApproval: '是',
    hasDoc: true,
    docName: '边缘控制器PoE电源冗余更换方案.pdf',
    addedToKb: true,
    timelineNodes: [
      { stage: '提单人', person: '李明远', status: 'completed' },
      { stage: '技术分析人', person: '赵勇', status: 'completed' },
      { stage: '复核审批', person: '杜小刚', status: 'completed' },
      { stage: '现场实施', person: '赵勇', status: 'completed' },
      { stage: '效果终验', person: '杜小刚', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '赵勇',
        role: '网络工程师',
        time: '2026/11/06 09:00:00',
        receiver: '杜小刚',
        auditTime: '2026/11/06 10:30:00',
        auditStatus: '验收合格',
        comment: '卡口相机捕获率恢复 100%，无丢包记录。',
      },
    ],
  },
  {
    id: 'CR-2026-004',
    code: '209112385',
    type: '重大变更',
    content: '更换配件',
    interruptBusiness: '是',
    priority: 'P5',
    system: '核心数据库集群',
    team: 'DBA 数据库团队',
    description: 'MySQL 高可用集群从库节点 NVMe 缓存盘寿命耗尽热替换。',
    planStartTime: '2026/11/05 18:00:00',
    planEndTime: '2026/11/05 20:00:00',
    analyst: '王强',
    needApproval: '是',
    hasDoc: false,
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '王强', status: 'completed' },
      { stage: '技术分析人', person: '王强', status: 'completed' },
      { stage: '复核审批', person: '赵振华', status: 'completed' },
      { stage: '现场实施', person: '王强', status: 'completed' },
      { stage: '效果终验', person: '赵振华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '王强',
        role: 'DBA 专家',
        time: '2026/11/05 18:00:00',
        receiver: '赵振华',
        auditTime: '2026/11/05 20:00:00',
        auditStatus: '副本重建完成',
        comment: '从库 Binlog 并发复制正常，延迟 0 毫秒。',
      },
    ],
  },
  {
    id: 'CR-2026-005',
    code: '209112386',
    type: '重大变更',
    content: '架构扩容',
    interruptBusiness: '否',
    priority: 'P2',
    system: 'Redis 7.2 缓存集群',
    team: '高速缓存架构团队',
    description: 'Redis 集群 Hash BigKey 渐进分片拆解与 Cluster 节点扩容。',
    planStartTime: '2026/11/05 14:00:00',
    planEndTime: '2026/11/05 16:00:00',
    analyst: '严亮',
    needApproval: '是',
    hasDoc: true,
    docName: 'Redis集群BigKey热拆解与槽位重平衡报告.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '顾亚军', status: 'completed' },
      { stage: '技术分析人', person: '严亮', status: 'completed' },
      { stage: '复核审批', person: '程总工', status: 'completed' },
      { stage: '现场实施', person: '严亮', status: 'completed' },
      { stage: '效果终验', person: '顾亚军', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '严亮',
        role: '缓存专家',
        time: '2026/11/05 14:00:00',
        receiver: '顾亚军',
        auditTime: '2026/11/05 16:00:00',
        auditStatus: '扩容合规',
        comment: '分片集群读写耗时降至 0.8ms，达到目标。',
      },
    ],
  },
  {
    id: 'CR-2026-006',
    code: '209112387',
    type: '紧急变更',
    content: '软件热加载',
    interruptBusiness: '否',
    priority: 'P1',
    system: 'Core-R01 骨干路由器',
    team: '网络安全团队',
    description: '核心路由器安全内核漏洞 CVE-2026-9812 紧急补丁缝补。',
    planStartTime: '2026/11/05 11:00:00',
    planEndTime: '2026/11/05 13:00:00',
    analyst: '刘芳',
    needApproval: '是',
    hasDoc: true,
    docName: 'Core-R01高危内核补丁热缝补记录.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '孙伟', status: 'completed' },
      { stage: '技术分析人', person: '刘芳', status: 'completed' },
      { stage: '复核审批', person: '程总工', status: 'completed' },
      { stage: '现场实施', person: '刘芳', status: 'completed' },
      { stage: '效果终验', person: '孙伟', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '刘芳',
        role: '网络安全专员',
        time: '2026/11/05 11:00:00',
        receiver: '孙伟',
        auditTime: '2026/11/05 13:00:00',
        auditStatus: '缝补成功',
        comment: '网络 BGP 协议无震荡，安全合规审查通过。',
      },
    ],
  },
  {
    id: 'CR-2026-007',
    code: '209112388',
    type: '标准变更',
    content: '配置调优',
    interruptBusiness: '否',
    priority: 'P4',
    system: 'Kubernetes 容器云平台',
    team: '云原生架构团队',
    description: '容器集群 Kubelet API 审计日志动态过滤配置上线。',
    planStartTime: '2026/11/04 15:00:00',
    planEndTime: '2026/11/04 16:30:00',
    analyst: '马天明',
    needApproval: '否',
    hasDoc: true,
    docName: 'K8s审计日志动态过滤策略白皮书.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '孙丽丽', status: 'completed' },
      { stage: '技术分析人', person: '马天明', status: 'completed' },
      { stage: '复核审批', person: '何少华', status: 'completed' },
      { stage: '现场实施', person: '马天明', status: 'completed' },
      { stage: '效果终验', person: '何少华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '马天明',
        role: '云原生工程师',
        time: '2026/11/04 15:00:00',
        receiver: '何少华',
        auditTime: '2026/11/04 16:30:00',
        auditStatus: '标准变更归档',
        comment: '磁盘日志 IOPS 降低 40%，生效正常。',
      },
    ],
  },
  {
    id: 'CR-2026-008',
    code: '209112389',
    type: '重大变更',
    content: '架构扩容',
    interruptBusiness: '是',
    priority: 'P2',
    system: 'HDFS 大数据存储',
    team: '大数据运维团队',
    description: '数据节点 DN-102 损坏 NVMe 企业级盘替换与副本自动修复。',
    planStartTime: '2026/11/04 10:00:00',
    planEndTime: '2026/11/04 12:30:00',
    analyst: '许峰',
    needApproval: '是',
    hasDoc: true,
    docName: 'HDFS坏盘热拔插与集群副本自我修复记录.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '宋佳欣', status: 'completed' },
      { stage: '技术分析人', person: '许峰', status: 'completed' },
      { stage: '复核审批', person: '彭雷', status: 'completed' },
      { stage: '现场实施', person: '许峰', status: 'completed' },
      { stage: '效果终验', person: '彭雷', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '许峰',
        role: '存储专家',
        time: '2026/11/04 10:00:00',
        receiver: '彭雷',
        auditTime: '2026/11/04 12:30:00',
        auditStatus: '块校验合格',
        comment: '数据副本百份百对齐，更换成功。',
      },
    ],
  },
  {
    id: 'CR-2026-009',
    code: '209112390',
    type: '例行变更',
    content: '版本升级',
    interruptBusiness: '否',
    priority: 'P5',
    system: 'Nginx 边缘网关',
    team: '网络安全团队',
    description: '边缘网关 ECC 4096 位国密 SSL/TLS 证书升级。',
    planStartTime: '2026/11/03 14:00:00',
    planEndTime: '2026/11/03 15:00:00',
    analyst: '钱国栋',
    needApproval: '否',
    hasDoc: true,
    docName: '网关国密SSL证书热替换手册.pdf',
    addedToKb: true,
    timelineNodes: [
      { stage: '提单人', person: '潘智勇', status: 'completed' },
      { stage: '技术分析人', person: '钱国栋', status: 'completed' },
      { stage: '复核审批', person: '潘智勇', status: 'completed' },
      { stage: '现场实施', person: '钱国栋', status: 'completed' },
      { stage: '效果终验', person: '潘智勇', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '钱国栋',
        role: '安全工程师',
        time: '2026/11/03 14:00:00',
        receiver: '潘智勇',
        auditTime: '2026/11/03 15:00:00',
        auditStatus: '证书换发闭环',
        comment: '新证书校验通过，有效期延长至 2028 年。',
      },
    ],
  },
  {
    id: 'CR-2026-010',
    code: '209112391',
    type: '紧急变更',
    content: '配置调优',
    interruptBusiness: '否',
    priority: 'P3',
    system: 'Kafka 消息中间件',
    team: '中间件运维团队',
    description: '车联网 Topic 倾斜 Partition 数据快速重平衡。',
    planStartTime: '2026/11/03 09:30:00',
    planEndTime: '2026/11/03 11:00:00',
    analyst: '徐洋',
    needApproval: '是',
    hasDoc: true,
    docName: 'Kafka倾斜分区重分配实践总结.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '严亮', status: 'completed' },
      { stage: '技术分析人', person: '徐洋', status: 'completed' },
      { stage: '复核审批', person: '顾亚军', status: 'completed' },
      { stage: '现场实施', person: '徐洋', status: 'completed' },
      { stage: '效果终验', person: '顾亚军', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '徐洋',
        role: '中间件架构师',
        time: '2026/11/03 09:30:00',
        receiver: '顾亚军',
        auditTime: '2026/11/03 11:00:00',
        auditStatus: '重平衡完成',
        comment: 'Broker 流量分布方差缩小 80%。',
      },
    ],
  },
  {
    id: 'CR-2026-011',
    code: '209112392',
    type: '例行变更',
    content: '更换配件',
    interruptBusiness: '否',
    priority: 'P5',
    system: '机房动力环境系统',
    team: '机房保障团队',
    description: 'UPS B2 机房蓄电池组 30 分钟例行放电与电池内阻测试。',
    planStartTime: '2026/11/02 15:00:00',
    planEndTime: '2026/11/02 17:00:00',
    analyst: '郭宝成',
    needApproval: '否',
    hasDoc: true,
    docName: 'UPS电池放电容量对标测试报告.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '周建国', status: 'completed' },
      { stage: '技术分析人', person: '郭宝成', status: 'completed' },
      { stage: '复核审批', person: '李明远', status: 'completed' },
      { stage: '现场实施', person: '郭宝成', status: 'completed' },
      { stage: '效果终验', person: '李明远', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '郭宝成',
        role: '动环工程师',
        time: '2026/11/02 15:00:00',
        receiver: '李明远',
        auditTime: '2026/11/02 17:00:00',
        auditStatus: '例行放电合格',
        comment: '电池健康度 98.5%，性能完好。',
      },
    ],
  },
  {
    id: 'CR-2026-012',
    code: '209112393',
    type: '紧急变更',
    content: '配置调优',
    interruptBusiness: '否',
    priority: 'P2',
    system: 'Prometheus 告警平台',
    team: '监控保障团队',
    description: 'Alertmanager 抑制规则死锁解除与报警环路优化。',
    planStartTime: '2026/11/02 09:00:00',
    planEndTime: '2026/11/02 10:30:00',
    analyst: '何少华',
    needApproval: '是',
    hasDoc: false,
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '郭宝成', status: 'completed' },
      { stage: '技术分析人', person: '何少华', status: 'completed' },
      { stage: '复核审批', person: '许峰', status: 'completed' },
      { stage: '现场实施', person: '何少华', status: 'completed' },
      { stage: '效果终验', person: '许峰', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '何少华',
        role: '监控专员',
        time: '2026/11/02 09:00:00',
        receiver: '许峰',
        auditTime: '2026/11/02 10:30:00',
        auditStatus: '解死锁归档',
        comment: '通知链路畅通，告警降噪效果显著。',
      },
    ],
  },
  {
    id: 'CR-2026-013',
    code: '209112394',
    type: '重大变更',
    content: '架构扩容',
    interruptBusiness: '否',
    priority: 'P2',
    system: 'Flink 实时计算平台',
    team: '实时计算团队',
    description: 'TaskManager 堆外内存扩容与 Netty 堆外内存泄漏修复。',
    planStartTime: '2026/11/01 16:00:00',
    planEndTime: '2026/11/01 18:00:00',
    analyst: '周建国',
    needApproval: '是',
    hasDoc: true,
    docName: 'Flink堆外内存溢出根因排查与参数调整SOP.pdf',
    addedToKb: true,
    timelineNodes: [
      { stage: '提单人', person: '陈晨', status: 'completed' },
      { stage: '技术分析人', person: '周建国', status: 'completed' },
      { stage: '复核审批', person: '赵振华', status: 'completed' },
      { stage: '现场实施', person: '周建国', status: 'completed' },
      { stage: '效果终验', person: '赵振华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '周建国',
        role: '大数据工程师',
        time: '2026/11/01 16:00:00',
        receiver: '赵振华',
        auditTime: '2026/11/01 18:00:00',
        auditStatus: '扩容闭环',
        comment: 'Checkpoint 成功率恢复至 100%。',
      },
    ],
  },
  {
    id: 'CR-2026-014',
    code: '209112395',
    type: '例行变更',
    content: '配置调优',
    interruptBusiness: '否',
    priority: 'P5',
    system: '温湿度传感器网络',
    team: '动环工程师团队',
    description: '温湿度传感器通信地址 0x0A 采样数据校准。',
    planStartTime: '2026/11/01 10:00:00',
    planEndTime: '2026/11/01 11:30:00',
    analyst: '彭雷',
    needApproval: '否',
    hasDoc: true,
    docName: ' Modbus温湿度传感器微标定记录.pdf',
    addedToKb: false,
    timelineNodes: [
      { stage: '提单人', person: '陈晨', status: 'completed' },
      { stage: '技术分析人', person: '彭雷', status: 'completed' },
      { stage: '复核审批', person: '赵振华', status: 'completed' },
      { stage: '现场实施', person: '彭雷', status: 'completed' },
      { stage: '效果终验', person: '赵振华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '彭雷',
        role: '环境工程师',
        time: '2026/11/01 10:00:00',
        receiver: '赵振华',
        auditTime: '2026/11/01 11:30:00',
        auditStatus: '标定合格',
        comment: '精度满足数据中心 A 级机房要求。',
      },
    ],
  },
];
export interface ChangeReviewSummary {
  total: number;
  majorChanges: number;
  interrupted: number;
  addedToKb: number;
}

export function calcChangeReviewSummary(
  items: Pick<ChangeReviewItem, 'type' | 'interruptBusiness' | 'addedToKb'>[],
): ChangeReviewSummary {
  let majorChanges = 0;
  let interrupted = 0;
  let addedToKb = 0;
  for (const item of items) {
    if (item.type === '紧急变更' || item.type === '重大变更') majorChanges += 1;
    if (item.interruptBusiness === '是') interrupted += 1;
    if (item.addedToKb) addedToKb += 1;
  }
  return { total: items.length, majorChanges, interrupted, addedToKb };
}
