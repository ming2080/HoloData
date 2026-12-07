// 已办工单页的数据模块：已办工单列表与汇总口径抽离自视图，
// 汇总条由筛选后的列表实时计算，搜索与筛选变化时随之联动；
// 不在视图里写死统计值。
//
// 口径（按已办工单列表的 status / priority 字段）：
// - 工单总数：筛选后的工单条数
// - 各状态工单数：状态为对应值的工单条数
// - 各优先级工单数：优先级为对应值的工单条数

export interface StandardWorkOrderItem {
  id: string;              // e.g. WO-2026-209112382
  code: string;            // 编号 (e.g. 209112382)
  title: string;           // 工单标题 / 名称
  status: '待分析' | '待审批' | '待实施' | '待验证' | '已完成'; // 状态
  priority: '高' | '中' | '低';                       // 优先级
  assignee: string;        // 当前受理人 (不同人员)
  applicant: string;       // 申领人 / 提单人 (不同人员)
  dept: string;            // 提单部门
  createTime: string;      // 提单时间 (2026)
  lastUpdateTime: string;  // 最后修改时间 (2026)
  finishTime?: string;     // 完成时间
  description: string;     // 描述 (真实无xxx)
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

export const DONE_WORK_ORDERS: StandardWorkOrderItem[] = [
  {
    id: 'WO-2026-209112382',
    code: '209112382',
    title: '天津西区 04 号读写天线阻抗衰减现场排错工单',
    status: '已完成',
    priority: '高',
    assignee: '张帆',
    applicant: '李建',
    dept: '全息基础设施运维部',
    createTime: '2026/11/06 09:12:34',
    lastUpdateTime: '2026/11/06 11:30:15',
    finishTime: '2026/11/06 11:30:15',
    description: '读写天线4号通道驻波比(VSWR)升至 2.15，经现场更换低损同轴避雷缆线后复测指标恢复至 1.08 正常水平。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '张帆', status: 'completed' },
      { stage: '受理中', person: '张帆', status: 'completed' },
      { stage: '处理完成', person: '张帆', status: 'completed' },
      { stage: '确认完成', person: '张建国', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '李建',
        role: '运维平台专员',
        time: '2026/11/06 09:12:34',
        receiver: '程总工',
        auditTime: '2026/11/06 09:14:00',
        auditStatus: '运维平台经理/提交提单',
        comment: '提交硬件故障现场紧急排错工单需求',
      },
      {
        operator: '张帆',
        role: '射频硬件工程师',
        time: '2026/11/06 09:14:00',
        receiver: '张建国',
        auditTime: '2026/11/06 11:30:15',
        auditStatus: '终验通过/已闭环',
        comment: '天线射频指标测试达标，同意关闭工单',
      },
    ],
  },
  {
    id: 'WO-2026-209112383',
    code: '209112383',
    title: 'MySQL 高可用数据库主从复制延迟紧急调优单',
    status: '已完成',
    priority: '低',
    assignee: '赵振华',
    applicant: '王强',
    dept: '数据库管理专家组',
    createTime: '2026/11/06 08:50:12',
    lastUpdateTime: '2026/11/06 10:15:00',
    finishTime: '2026/11/06 10:15:00',
    description: '主从数据库拉取 Binlog 延迟超 10s，通过调整 slave_parallel_workers 提升并发复制线程，延时已降至零毫秒。',
    timelineNodes: [
      { stage: '创建人', person: '王强', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'completed' },
      { stage: '受理人', person: '王强', status: 'completed' },
      { stage: '受理中', person: '王强', status: 'completed' },
      { stage: '处理完成', person: '王强', status: 'completed' },
      { stage: '确认完成', person: '赵振华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '王强',
        role: 'DBA 运维工程师',
        time: '2026/11/06 08:50:12',
        receiver: '赵振华',
        auditTime: '2026/11/06 09:05:00',
        auditStatus: 'DBA主管/待复核',
        comment: '申请在低峰期进行并发复制线程调优',
      },
      {
        operator: '赵振华',
        role: '数据库专家',
        time: '2026/11/06 10:00:00',
        receiver: '王强',
        auditTime: '2026/11/06 10:15:00',
        auditStatus: 'DBA主管/验收合规',
        comment: '从库主从延迟完全平抑，调优方案生效。',
      },
    ],
  },
  {
    id: 'WO-2026-209112384',
    code: '209112384',
    title: '海河卡口边缘控制器千兆 PoE 模块更换实施单',
    status: '已完成',
    priority: '低',
    assignee: '赵勇',
    applicant: '李明远',
    dept: '智慧交通网络保障组',
    createTime: '2026/11/06 08:15:00',
    lastUpdateTime: '2026/11/06 09:40:22',
    finishTime: '2026/11/06 09:40:22',
    description: '网口丢包率达 0.8%，采购备品备件千兆 PoE 供电模块并已完成现场热插拔更换与全双工协商。',
    timelineNodes: [
      { stage: '创建人', person: '李明远', status: 'completed' },
      { stage: '上级审批人', person: '杜小刚', status: 'completed' },
      { stage: '受理人', person: '赵勇', status: 'completed' },
      { stage: '受理中', person: '赵勇', status: 'completed' },
      { stage: '处理完成', person: '赵勇', status: 'completed' },
      { stage: '确认完成', person: '杜小刚', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '杜小刚',
        role: '硬件主管',
        time: '2026/11/06 08:20:00',
        receiver: '赵勇',
        auditTime: '2026/11/06 09:40:22',
        auditStatus: '实施完成/确认正常',
        comment: '千兆网口全双工协商正常，无丢包现象。',
      },
    ],
  },
  {
    id: 'WO-2026-209112385',
    code: '209112385',
    title: '双基识读 AI 算法 GPU 显存限制热更新验证工单',
    status: '已完成',
    priority: '中',
    assignee: '严亮',
    applicant: '王海峰',
    dept: 'AI 视觉算法工程部',
    createTime: '2026/11/05 18:40:00',
    lastUpdateTime: '2026/11/06 08:00:00',
    finishTime: '2026/11/06 08:00:00',
    description: 'TensorRT 显存分配策略调整完毕，经过 24 小时夜间低照度识别率测试，识别率维持在 99.92%。',
    timelineNodes: [
      { stage: '创建人', person: '王海峰', status: 'completed' },
      { stage: '上级审批人', person: '罗国强', status: 'completed' },
      { stage: '受理人', person: '姜文涛', status: 'completed' },
      { stage: '受理中', person: '姜文涛', status: 'completed' },
      { stage: '处理完成', person: '姜文涛', status: 'completed' },
      { stage: '确认完成', person: '严亮', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '严亮',
        role: 'AI 质量总监',
        time: '2026/11/05 18:40:00',
        receiver: '王海峰',
        auditTime: '2026/11/06 08:00:00',
        auditStatus: '算法组长/验收归档',
        comment: '算法更新部署成功，Night-Vision 识别准确率达标',
      },
    ],
  },
  {
    id: 'WO-2026-209112386',
    code: '209112386',
    title: 'Redis 7.2 缓存集群 BigKey 分片清理完毕确认单',
    status: '已完成',
    priority: '高',
    assignee: '陈晨',
    applicant: '顾亚军',
    dept: '高速缓存架构组',
    createTime: '2026/11/05 14:10:00',
    lastUpdateTime: '2026/11/05 15:30:00',
    finishTime: '2026/11/05 15:30:00',
    description: '对大 Hash Key 成功执行渐进式 Scan 拆解，集群响应耗时由 18ms 降至 0.8ms。',
    timelineNodes: [
      { stage: '创建人', person: '顾亚军', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '陈晨', status: 'completed' },
      { stage: '受理中', person: '陈晨', status: 'completed' },
      { stage: '处理完成', person: '陈晨', status: 'completed' },
      { stage: '确认完成', person: '程总工', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '陈晨',
        role: 'SRE 运维工程师',
        time: '2026/11/05 14:10:00',
        receiver: '程总工',
        auditTime: '2026/11/05 15:30:00',
        auditStatus: 'SRE 负责人/已归档',
        comment: '性能测试指标符合要求，予以完结归档',
      },
    ],
  },
  {
    id: 'WO-2026-209112387',
    code: '209112387',
    title: '核心路由 Core-R01 OS 版本安全补丁缝补工单',
    status: '已完成',
    priority: '高',
    assignee: '刘芳',
    applicant: '孙伟',
    dept: '网络工程专家组',
    createTime: '2026/11/05 11:20:00',
    lastUpdateTime: '2026/11/05 14:00:00',
    finishTime: '2026/11/05 14:00:00',
    description: '完成网络主干 Core-R01 路由内核 CVE-2026-9812 高危漏洞补丁无缝热加载升级。',
    timelineNodes: [
      { stage: '创建人', person: '孙伟', status: 'completed' },
      { stage: '上级审批人', person: '刘芳', status: 'completed' },
      { stage: '受理人', person: '刘芳', status: 'completed' },
      { stage: '受理中', person: '刘芳', status: 'completed' },
      { stage: '处理完成', person: '刘芳', status: 'completed' },
      { stage: '确认完成', person: '孙伟', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '刘芳',
        role: '安全分析师',
        time: '2026/11/05 11:20:00',
        receiver: '孙伟',
        auditTime: '2026/11/05 14:00:00',
        auditStatus: '安全组/缝补完成闭环',
        comment: '完成补丁热加载，BGP 路由表平滑收敛。',
      },
    ],
  },
  {
    id: 'WO-2026-209112388',
    code: '209112388',
    title: 'HDFS 数据节点 DN-102 固态硬盘故障更换变更单',
    status: '已完成',
    priority: '中',
    assignee: '许峰',
    applicant: '宋佳欣',
    dept: '大数据平台保障部',
    createTime: '2026/11/04 16:30:00',
    lastUpdateTime: '2026/11/04 19:15:00',
    finishTime: '2026/11/04 19:15:00',
    description: 'DN-102 节点 NVMe SSD 盘寿命耗尽报警，更换 3.84TB 企业级盘并完成数据块自动副本修复。',
    timelineNodes: [
      { stage: '创建人', person: '宋佳欣', status: 'completed' },
      { stage: '上级审批人', person: '彭雷', status: 'completed' },
      { stage: '受理人', person: '许峰', status: 'completed' },
      { stage: '受理中', person: '许峰', status: 'completed' },
      { stage: '处理完成', person: '许峰', status: 'completed' },
      { stage: '确认完成', person: '彭雷', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '许峰',
        role: '存储工程师',
        time: '2026/11/04 16:30:00',
        receiver: '彭雷',
        auditTime: '2026/11/04 19:15:00',
        auditStatus: '大数据主管/验收归档',
        comment: 'HDFS 副本一致性检查百分之百通过。',
      },
    ],
  },
  {
    id: 'WO-2026-209112389',
    code: '209112389',
    title: 'Nginx 边缘网关 TLS 1.3 证书升级与算法替换',
    status: '已完成',
    priority: '低',
    assignee: '钱国栋',
    applicant: '潘智勇',
    dept: '网络安全保障组',
    createTime: '2026/11/04 10:00:00',
    lastUpdateTime: '2026/11/04 11:30:00',
    finishTime: '2026/11/04 11:30:00',
    description: '替换边缘网关 4096 位 ECC SSL/TLS 国密算法证书，防范旧证书到期隐患。',
    timelineNodes: [
      { stage: '创建人', person: '潘智勇', status: 'completed' },
      { stage: '上级审批人', person: '钱国栋', status: 'completed' },
      { stage: '受理人', person: '钱国栋', status: 'completed' },
      { stage: '受理中', person: '钱国栋', status: 'completed' },
      { stage: '处理完成', person: '钱国栋', status: 'completed' },
      { stage: '确认完成', person: '潘智勇', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '钱国栋',
        role: '安全运维',
        time: '2026/11/04 10:00:00',
        receiver: '潘智勇',
        auditTime: '2026/11/04 11:30:00',
        auditStatus: '安全组/证书全息验证',
        comment: '新证书套件部署完毕，HTTPS 握手耗时降低 12ms。',
      },
    ],
  },
  {
    id: 'WO-2026-209112390',
    code: '209112390',
    title: 'Kafka 消息中间件 Topic 倾斜分区自动重平衡',
    status: '已完成',
    priority: '中',
    assignee: '马天明',
    applicant: '孙丽丽',
    dept: '中间件运维部',
    createTime: '2026/11/03 14:20:00',
    lastUpdateTime: '2026/11/03 16:50:00',
    finishTime: '2026/11/03 16:50:00',
    description: '通过 reassign-partitions 工具打散实时车联网数据倾斜 Partition，负载完全均衡。',
    timelineNodes: [
      { stage: '创建人', person: '孙丽丽', status: 'completed' },
      { stage: '上级审批人', person: '何少华', status: 'completed' },
      { stage: '受理人', person: '马天明', status: 'completed' },
      { stage: '受理中', person: '马天明', status: 'completed' },
      { stage: '处理完成', person: '马天明', status: 'completed' },
      { stage: '确认完成', person: '何少华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '马天明',
        role: '中间件专家',
        time: '2026/11/03 14:20:00',
        receiver: '何少华',
        auditTime: '2026/11/03 16:50:00',
        auditStatus: '中间件组/重平衡归档',
        comment: 'Broker 节点 I/O 读写率降至 35% 安全线。',
      },
    ],
  },
  {
    id: 'WO-2026-209112391',
    code: '209112391',
    title: 'Kubernetes Pod 资源 Limits 动态限额微调工单',
    status: '已完成',
    priority: '低',
    assignee: '郭宝成',
    applicant: '周建国',
    dept: '容器云平台组',
    createTime: '2026/11/03 09:10:00',
    lastUpdateTime: '2026/11/03 10:20:00',
    finishTime: '2026/11/03 10:20:00',
    description: '微调业务网关 Pod CPU Request/Limits 参数，杜绝 OOMKilled 异常容器重启。',
    timelineNodes: [
      { stage: '创建人', person: '周建国', status: 'completed' },
      { stage: '上级审批人', person: '郭宝成', status: 'completed' },
      { stage: '受理人', person: '郭宝成', status: 'completed' },
      { stage: '受理中', person: '郭宝成', status: 'completed' },
      { stage: '处理完成', person: '郭宝成', status: 'completed' },
      { stage: '确认完成', person: '周建国', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '郭宝成',
        role: '云原生架构师',
        time: '2026/11/03 09:10:00',
        receiver: '周建国',
        auditTime: '2026/11/03 10:20:00',
        auditStatus: '云原生组/更新归档',
        comment: 'Kubelet 指标观测正常，成功归档。',
      },
    ],
  },
  {
    id: 'WO-2026-209112392',
    code: '209112392',
    title: 'UPS 无中断电源蓄电池组例行放电测试评估单',
    status: '已完成',
    priority: '低',
    assignee: '徐洋',
    applicant: '严亮',
    dept: '机房动力环境组',
    createTime: '2026/11/02 15:00:00',
    lastUpdateTime: '2026/11/02 17:30:00',
    finishTime: '2026/11/02 17:30:00',
    description: '对 B2 数据中心 32 节蓄电池组完成 30 分钟满载模拟放电，内阻测试全部合格。',
    timelineNodes: [
      { stage: '创建人', person: '严亮', status: 'completed' },
      { stage: '上级审批人', person: '顾亚军', status: 'completed' },
      { stage: '受理人', person: '徐洋', status: 'completed' },
      { stage: '受理中', person: '徐洋', status: 'completed' },
      { stage: '处理完成', person: '徐洋', status: 'completed' },
      { stage: '确认完成', person: '顾亚军', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '徐洋',
        role: '动环工程师',
        time: '2026/11/02 15:00:00',
        receiver: '顾亚军',
        auditTime: '2026/11/02 17:30:00',
        auditStatus: '动环主管/放电测试归档',
        comment: '电池组健康度(SOH)98.5%，符合机房交付标准。',
      },
    ],
  },
  {
    id: 'WO-2026-209112393',
    code: '209112393',
    title: 'RabbitMQ 交换机死信队列存量积压热清理单',
    status: '已完成',
    priority: '低',
    assignee: '周建国',
    applicant: '李建',
    dept: '中间件运维部',
    createTime: '2026/11/02 11:00:00',
    lastUpdateTime: '2026/11/02 14:45:00',
    finishTime: '2026/11/02 14:45:00',
    description: '死信队列积压超 50 万条，使用 Shovel 插件重定向至冷存储归档成功。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '周建国', status: 'completed' },
      { stage: '受理中', person: '周建国', status: 'completed' },
      { stage: '处理完成', person: '周建国', status: 'completed' },
      { stage: '确认完成', person: '程总工', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '周建国',
        role: '中间件工程师',
        time: '2026/11/02 11:00:00',
        receiver: '程总工',
        auditTime: '2026/11/02 14:45:00',
        auditStatus: '归档完成',
        comment: '队列清理完毕，集群内存使用下降 3.2GB',
      },
    ],
  },
  {
    id: 'WO-2026-209112394',
    code: '209112394',
    title: 'Prometheus 警报规则评估与抑制死锁解除单',
    status: '已完成',
    priority: '中',
    assignee: '何少华',
    applicant: '郭宝成',
    dept: '监控运维保障组',
    createTime: '2026/11/02 09:00:00',
    lastUpdateTime: '2026/11/02 10:40:00',
    finishTime: '2026/11/02 10:40:00',
    description: '报警风暴触发的抑制规则环形死锁已解除，修改 Alertmanager 链路平滑上线。',
    timelineNodes: [
      { stage: '创建人', person: '郭宝成', status: 'completed' },
      { stage: '上级审批人', person: '许峰', status: 'completed' },
      { stage: '受理人', person: '何少华', status: 'completed' },
      { stage: '受理中', person: '何少华', status: 'completed' },
      { stage: '处理完成', person: '何少华', status: 'completed' },
      { stage: '确认完成', person: '许峰', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '何少华',
        role: '监控架构师',
        time: '2026/11/02 09:00:00',
        receiver: '许峰',
        auditTime: '2026/11/02 10:40:00',
        auditStatus: '归档闭环',
        comment: '告警收敛逻辑符合预期，予以完结',
      },
    ],
  },
  {
    id: 'WO-2026-209112395',
    code: '209112395',
    title: '数据中心冷通道机柜温湿度传感器漂移校准',
    status: '已完成',
    priority: '低',
    assignee: '彭雷',
    applicant: '陈晨',
    dept: '数据中心环境部',
    createTime: '2026/11/01 10:30:00',
    lastUpdateTime: '2026/11/01 12:00:00',
    finishTime: '2026/11/01 12:00:00',
    description: '环境温湿度漂移 1.5 度，对 Modbus 通信地址 0x0A 传感器校准完成。',
    timelineNodes: [
      { stage: '创建人', person: '陈晨', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'completed' },
      { stage: '受理人', person: '彭雷', status: 'completed' },
      { stage: '受理中', person: '彭雷', status: 'completed' },
      { stage: '处理完成', person: '彭雷', status: 'completed' },
      { stage: '确认完成', person: '赵振华', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '彭雷',
        role: '动环工程师',
        time: '2026/11/01 10:30:00',
        receiver: '赵振华',
        auditTime: '2026/11/01 12:00:00',
        auditStatus: '校准完成',
        comment: '环境温湿度采样恢复精准，已归档',
      },
    ],
  },
];
export interface DoneWorkOrderSummary {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

export function calcDoneWorkOrderSummary(
  orders: Pick<StandardWorkOrderItem, 'status' | 'priority'>[],
): DoneWorkOrderSummary {
  const byStatus: Record<string, number> = {};
  const byPriority: Record<string, number> = {};
  for (const item of orders) {
    byStatus[item.status] = (byStatus[item.status] ?? 0) + 1;
    byPriority[item.priority] = (byPriority[item.priority] ?? 0) + 1;
  }
  return { total: orders.length, byStatus, byPriority };
}
