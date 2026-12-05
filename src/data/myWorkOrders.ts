// 我的工单页的数据模块：工单列表与状态汇总全部由工单列表实时计算，
// 不在视图里写死统计值；搜索与筛选变化时汇总条随筛选后的列表联动变化。
//
// 口径（按工单列表的 status / priority 字段）：
// - 工单总数：筛选后的工单总数
// - 各状态工单数：待分析 / 待审批 / 待实施 / 待验证 / 已完成 各自的数量
// - 高优先级工单：优先级为「高」的工单数
// - 待处理工单：状态不为「已完成」的工单数

export interface ExtendedWorkOrderItem {
  id: string;              // e.g. WO-2026-209112382
  code: string;            // 编号 (e.g. 209112382)
  title: string;           // 工单标题 / 名称
  status: '待分析' | '待审批' | '待实施' | '待验证' | '已完成'; // 状态
  priority: '高' | '中' | '低';                       // 优先级
  assignee: string;        // 当前受理人 (不同人员)
  applicant: string;       // 提单人 (不同人员)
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

export const INITIAL_MY_WORK_ORDERS: ExtendedWorkOrderItem[] = [
  {
    id: 'WO-2026-209112382',
    code: '209112382',
    title: '天津西区 04 号读写天线阻抗衰减现场排错工单',
    status: '待分析',
    priority: '高',
    assignee: '张帆',
    applicant: '李建',
    dept: '全息基础设施运维部',
    createTime: '2026/11/06 09:12:34',
    lastUpdateTime: '2026/11/06 09:15:20',
    finishTime: '2026/11/06 18:00:00',
    description: '读写天线4号通道驻波比(VSWR)升至 2.15，需安排现场硬件工程师张帆排查同轴避雷缆线。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '张帆', status: 'active' },
      { stage: '受理中', person: '张帆', status: 'pending' },
      { stage: '处理完成', person: '张帆', status: 'pending' },
      { stage: '确认完成', person: '张建国', status: 'pending' },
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
        operator: '程总工',
        role: '全栈基础设施专家',
        time: '2026/11/06 09:14:00',
        receiver: '张帆',
        auditTime: '2026/11/06 09:15:20',
        auditStatus: '运维平台经理/审批通过',
        comment: '批准工单提派，安排今日上午现场踏勘',
      },
    ],
  },
  {
    id: 'WO-2026-209112383',
    code: '209112383',
    title: 'MySQL 高可用主从复制延迟紧急调优审批单',
    status: '待审批',
    priority: '低',
    assignee: '赵振华',
    applicant: '王强',
    dept: '数据库管理专家组',
    createTime: '2026/11/06 08:50:12',
    lastUpdateTime: '2026/11/06 09:05:00',
    finishTime: '2026/11/06 17:30:00',
    description: '主从数据库拉取 Binlog 延迟超 10s，申请临时提升 I/O 线程并行度并重启复制链路。',
    timelineNodes: [
      { stage: '创建人', person: '王强', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'active' },
      { stage: '受理人', person: '王强', status: 'pending' },
      { stage: '受理中', person: '王强', status: 'pending' },
      { stage: '处理完成', person: '王强', status: 'pending' },
      { stage: '确认完成', person: '赵振华', status: 'pending' },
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
    ],
  },
  {
    id: 'WO-2026-209112384',
    code: '209112384',
    title: '海河卡口边缘控制器千兆 PoE 模块更换实施单',
    status: '待实施',
    priority: '低',
    assignee: '赵勇',
    applicant: '李明远',
    dept: '智慧交通网络保障组',
    createTime: '2026/11/06 08:15:00',
    lastUpdateTime: '2026/11/06 08:30:22',
    finishTime: '2026/11/06 16:00:00',
    description: '网口丢包率达 0.8%，采购备品备件千兆 PoE 供电模块并安排现场热插拔更换。',
    timelineNodes: [
      { stage: '创建人', person: '李明远', status: 'completed' },
      { stage: '上级审批人', person: '杜小刚', status: 'completed' },
      { stage: '受理人', person: '赵勇', status: 'completed' },
      { stage: '受理中', person: '赵勇', status: 'active' },
      { stage: '处理完成', person: '赵勇', status: 'pending' },
      { stage: '确认完成', person: '杜小刚', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '李明远',
        role: '网络硬件工程师',
        time: '2026/11/06 08:15:00',
        receiver: '杜小刚',
        auditTime: '2026/11/06 08:20:00',
        auditStatus: '部门经理/批准领料',
        comment: '已领取 PoE 千兆模块备件，进入实施阶段',
      },
    ],
  },
  {
    id: 'WO-2026-209112385',
    code: '209112385',
    title: '双基识读 AI 算法 GPU 显存限制热更新验证工单',
    status: '待验证',
    priority: '中',
    assignee: '严亮',
    applicant: '王海峰',
    dept: 'AI 视觉算法工程部',
    createTime: '2026/11/05 18:40:00',
    lastUpdateTime: '2026/11/05 19:10:00',
    finishTime: '2026/11/06 12:00:00',
    description: 'TensorRT 显存分配策略调整完毕，需对夜间低照度识别准确率进行 24h 持续验证。',
    timelineNodes: [
      { stage: '创建人', person: '王海峰', status: 'completed' },
      { stage: '上级审批人', person: '罗国强', status: 'completed' },
      { stage: '受理人', person: '姜文涛', status: 'completed' },
      { stage: '受理中', person: '姜文涛', status: 'completed' },
      { stage: '处理完成', person: '姜文涛', status: 'completed' },
      { stage: '确认完成', person: '严亮', status: 'active' },
    ],
    formAudits: [
      {
        operator: '王海峰',
        role: 'AI 算法工程师',
        time: '2026/11/05 18:40:00',
        receiver: '严亮',
        auditTime: '2026/11/05 19:10:00',
        auditStatus: '算法组长/待终验',
        comment: '算法更新部署成功，请求终验关闭',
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
    title: '防火墙长连接会话清理脚本部署申请单',
    status: '待分析',
    priority: '中',
    assignee: '刘芳',
    applicant: '孙伟',
    dept: '网络安全保障组',
    createTime: '2026/11/05 11:20:00',
    lastUpdateTime: '2026/11/05 11:45:00',
    finishTime: '2026/11/06 18:00:00',
    description: '部署 Crontab 定时清理无用会话脚本，防止防火墙 TCP 连接池再次溢出。',
    timelineNodes: [
      { stage: '创建人', person: '孙伟', status: 'completed' },
      { stage: '上级审批人', person: '刘芳', status: 'active' },
      { stage: '受理人', person: '孙伟', status: 'pending' },
      { stage: '受理中', person: '孙伟', status: 'pending' },
      { stage: '处理完成', person: '孙伟', status: 'pending' },
      { stage: '确认完成', person: '程总工', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '孙伟',
        role: '安全工程师',
        time: '2026/11/05 11:20:00',
        receiver: '刘芳',
        auditTime: '2026/11/05 11:45:00',
        auditStatus: '安全总监/审核中',
        comment: '申请定时清理策略安全评审',
      },
    ],
  },
  {
    id: 'WO-2026-209112388',
    code: '209112388',
    title: 'HDFS 存储节点 DN-08 NVMe 缓存固态硬盘热更单',
    status: '待实施',
    priority: '高',
    assignee: '许峰',
    applicant: '宋佳欣',
    dept: '大数据底层架构组',
    createTime: '2026/11/05 10:00:00',
    lastUpdateTime: '2026/11/05 10:00:00',
    finishTime: '2026/11/06 18:00:00',
    description: 'SSD 盘健康度 SOH 降至 12%，备件盘已经就位，安排资深存储工程师许峰换盘。',
    timelineNodes: [
      { stage: '创建人', person: '宋佳欣', status: 'completed' },
      { stage: '上级审批人', person: '彭雷', status: 'completed' },
      { stage: '受理人', person: '许峰', status: 'completed' },
      { stage: '受理中', person: '许峰', status: 'active' },
      { stage: '处理完成', person: '许峰', status: 'pending' },
      { stage: '确认完成', person: '彭雷', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '宋佳欣',
        role: '大数据运维',
        time: '2026/11/05 10:00:00',
        receiver: '许峰',
        auditTime: '2026/11/05 10:00:00',
        auditStatus: '待实施/硬件提派',
        comment: '磁盘告警触发硬件更换单',
      },
    ],
  },
  {
    id: 'WO-2026-209112389',
    code: '209112389',
    title: 'Core-SW02 堆叠交换机光模块双路收发测试单',
    status: '待验证',
    priority: '中',
    assignee: '钱国栋',
    applicant: '潘智勇',
    dept: '网络工程专家组',
    createTime: '2026/11/05 09:15:00',
    lastUpdateTime: '2026/11/05 09:15:00',
    finishTime: '2026/11/06 18:00:00',
    description: '核心堆叠链路清洗完毕，请求网络验证官钱国栋做 40G 流量误码率复核。',
    timelineNodes: [
      { stage: '创建人', person: '潘智勇', status: 'completed' },
      { stage: '上级审批人', person: '钱国栋', status: 'completed' },
      { stage: '受理人', person: '徐洋', status: 'completed' },
      { stage: '受理中', person: '徐洋', status: 'completed' },
      { stage: '处理完成', person: '徐洋', status: 'completed' },
      { stage: '确认完成', person: '钱国栋', status: 'active' },
    ],
    formAudits: [
      {
        operator: '潘智勇',
        role: '网络架构师',
        time: '2026/11/05 09:15:00',
        receiver: '钱国栋',
        auditTime: '2026/11/05 09:15:00',
        auditStatus: '待验证/误码复核',
        comment: '请求进行链路误码率测试验收',
      },
    ],
  },
  {
    id: 'WO-2026-209112390',
    code: '209112390',
    title: 'Kubernetes Ingress 证书自动化续期 Cron 挂载单',
    status: '待分析',
    priority: '低',
    assignee: '马天明',
    applicant: '孙丽丽',
    dept: '云原生架构组',
    createTime: '2026/11/04 16:40:00',
    lastUpdateTime: '2026/11/04 16:40:00',
    finishTime: '2026/11/06 18:00:00',
    description: '针对 Let\'s Encrypt 证书申请自动化脚本进行定时任务接入并排查 RBAC 权限。',
    timelineNodes: [
      { stage: '创建人', person: '孙丽丽', status: 'completed' },
      { stage: '上级审批人', person: '何少华', status: 'completed' },
      { stage: '受理人', person: '马天明', status: 'active' },
      { stage: '受理中', person: '马天明', status: 'pending' },
      { stage: '处理完成', person: '马天明', status: 'pending' },
      { stage: '确认完成', person: '何少华', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '孙丽丽',
        role: 'DevOps 工程师',
        time: '2026/11/04 16:40:00',
        receiver: '马天明',
        auditTime: '2026/11/04 16:40:00',
        auditStatus: '待分析/权限梳理',
        comment: '自动化续期脚本排错申请',
      },
    ],
  },
  {
    id: 'WO-2026-209112391',
    code: '209112391',
    title: '数据中心 B2 区域电量计量表脉冲数据校准单',
    status: '待审批',
    priority: '中',
    assignee: '郭宝成',
    applicant: '周建国',
    dept: '机房基础设施组',
    createTime: '2026/11/04 14:20:00',
    lastUpdateTime: '2026/11/04 14:20:00',
    finishTime: '2026/11/06 18:00:00',
    description: '机柜 PDU 传感器采样偏差 3%，申请在配电柜停用短接重新对标测试。',
    timelineNodes: [
      { stage: '创建人', person: '周建国', status: 'completed' },
      { stage: '上级审批人', person: '郭宝成', status: 'active' },
      { stage: '受理人', person: '郭宝成', status: 'pending' },
      { stage: '受理中', person: '郭宝成', status: 'pending' },
      { stage: '处理完成', person: '郭宝成', status: 'pending' },
      { stage: '确认完成', person: '李明远', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '周建国',
        role: '电气工程师',
        time: '2026/11/04 14:20:00',
        receiver: '郭宝成',
        auditTime: '2026/11/04 14:20:00',
        auditStatus: '待审批/计量评审',
        comment: '申请电量传感器对标校准',
      },
    ],
  },
  {
    id: 'WO-2026-209112392',
    code: '209112392',
    title: 'RabbitMQ 交换机死信队列存量积压热清理单',
    status: '已完成',
    priority: '低',
    assignee: '徐洋',
    applicant: '严亮',
    dept: '中间件运维部',
    createTime: '2026/11/04 11:00:00',
    lastUpdateTime: '2026/11/04 14:45:00',
    finishTime: '2026/11/04 14:45:00',
    description: '死信队列积压超 50 万条，使用 Shovel 插件重定向至冷存储归档成功。',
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
        role: '中间件工程师',
        time: '2026/11/04 11:00:00',
        receiver: '顾亚军',
        auditTime: '2026/11/04 14:45:00',
        auditStatus: '归档完成',
        comment: '队列清理完毕，集群内存使用下降 3.2GB',
      },
    ],
  },
  {
    id: 'WO-2026-209112393',
    code: '209112393',
    title: 'Prometheus 警报规则评估与抑制死锁解除单',
    status: '已完成',
    priority: '中',
    assignee: '彭雷',
    applicant: '李建',
    dept: '监控运维保障组',
    createTime: '2026/11/04 09:00:00',
    lastUpdateTime: '2026/11/04 10:40:00',
    finishTime: '2026/11/04 10:40:00',
    description: '报警风暴触发的抑制规则环形死锁已解除，修改 Alertmanager 链路平滑上线。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '彭雷', status: 'completed' },
      { stage: '受理中', person: '彭雷', status: 'completed' },
      { stage: '处理完成', person: '彭雷', status: 'completed' },
      { stage: '确认完成', person: '程总工', status: 'completed' },
    ],
    formAudits: [
      {
        operator: '彭雷',
        role: '监控架构师',
        time: '2026/11/04 09:00:00',
        receiver: '程总工',
        auditTime: '2026/11/04 10:40:00',
        auditStatus: '归档闭环',
        comment: '告警收敛逻辑符合预期，予以完结',
      },
    ],
  },
  {
    id: 'WO-2026-209112394',
    code: '209112394',
    title: 'Flink 实时流计算 TaskManager 堆外内存扩容',
    status: '待实施',
    priority: '高',
    assignee: '周建国',
    applicant: '陈晨',
    dept: '实时计算技术部',
    createTime: '2026/11/03 16:10:00',
    lastUpdateTime: '2026/11/03 16:10:00',
    finishTime: '2026/11/06 18:00:00',
    description: 'Off-heap Direct Memory 溢出导致 Checkpoint 失败，批复扩大 4GB 参数。',
    timelineNodes: [
      { stage: '创建人', person: '陈晨', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'completed' },
      { stage: '受理人', person: '周建国', status: 'completed' },
      { stage: '受理中', person: '周建国', status: 'active' },
      { stage: '处理完成', person: '周建国', status: 'pending' },
      { stage: '确认完成', person: '赵振华', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '周建国',
        role: '大数据工程师',
        time: '2026/11/03 16:10:00',
        receiver: '赵振华',
        auditTime: '2026/11/03 16:10:00',
        auditStatus: '待实施/参数热加载',
        comment: '准备滚屏扩容内存参数',
      },
    ],
  },
  {
    id: 'WO-2026-209112395',
    code: '209112395',
    title: '数据中心冷通道机柜温湿度传感器漂移校准',
    status: '已完成',
    priority: '低',
    assignee: '何少华',
    applicant: '郭宝成',
    dept: '数据中心环境部',
    createTime: '2026/11/03 10:30:00',
    lastUpdateTime: '2026/11/03 12:00:00',
    finishTime: '2026/11/03 12:00:00',
    description: '环境温湿度漂移 1.5 度，对 Modbus 通信地址 0x0A 传感器校准完成。',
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
        role: '动环工程师',
        time: '2026/11/03 10:30:00',
        receiver: '许峰',
        auditTime: '2026/11/03 12:00:00',
        auditStatus: '校准完成',
        comment: '环境温湿度采样恢复精准，已归档',
      },
    ],
  },
];

export interface MyWorkOrderSummary {
  total: number;
  pendingAnalysis: number;
  pendingApproval: number;
  pendingImplement: number;
  pendingVerify: number;
  done: number;
  highPriority: number;
  pending: number;
}

export function calcMyWorkOrderSummary(
  orders: Pick<ExtendedWorkOrderItem, 'status' | 'priority'>[]
): MyWorkOrderSummary {
  const countByStatus = (status: ExtendedWorkOrderItem['status']) =>
    orders.filter((o) => o.status === status).length;
  const total = orders.length;
  return {
    total,
    pendingAnalysis: countByStatus('待分析'),
    pendingApproval: countByStatus('待审批'),
    pendingImplement: countByStatus('待实施'),
    pendingVerify: countByStatus('待验证'),
    done: countByStatus('已完成'),
    highPriority: orders.filter((o) => o.priority === '高').length,
    pending: orders.filter((o) => o.status !== '已完成').length,
  };
}
