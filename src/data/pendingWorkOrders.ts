// 待办工单页的数据模块：待办工单列表与汇总口径抽离自视图，
// 汇总卡由筛选后的列表实时计算，搜索与筛选变化时随之联动；
// 不在视图里写死统计值。
//
// 口径（按待办工单列表的 status 字段）：
// - 待办工单总数：筛选后的工单条数
// - 待分析 / 待审批：状态为「待分析」或「待审批」的工单条数
// - 待现场实施工单：状态为「待实施」的工单条数
// - 待验收验证工单：状态为「待验证」的工单条数

export interface PendingWorkOrderItem {
  id: string;              // e.g. WO-2026-209112382
  code: string;            // 编号 (e.g. 209112382)
  title: string;           // 工单名称 / 标题
  status: '待分析' | '待审批' | '待实施' | '待验证' | '已完成'; // 状态
  priority: '高' | '中' | '低';                       // 优先级
  assignee: string;        // 当前受理人
  applicant: string;       // 提单人
  dept: string;            // 提单部门
  createTime: string;      // 提单时间 (2026)
  lastUpdateTime: string;  // 最后修改时间 (2026)
  finishTime?: string;     // 完成时间
  description: string;     // 描述 (真实无xxx)
  // Fields for flow modals matching screenshots
  implementer?: string;    // 实施人
  verifier?: string;       // 验证人
  planStartTime?: string;  // 计划开始时间
  planEndTime?: string;    // 计划结束时间
  analysisText?: string;   // 分析描述
  approvalText?: string;   // 审批原因 / 变更影响描述
  actualStartTime?: string;// 实际开始时间
  actualEndTime?: string;  // 实际完成时间
  implResult?: string;     // 实施结果
  implText?: string;       // 实施说明
  verifyResult?: string;   // 验证结果
  verifyText?: string;     // 验证建议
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

export const PENDING_WORK_ORDERS: PendingWorkOrderItem[] = [
  {
    id: 'WO-2026-209112382',
    code: '209112382',
    title: '天津西区 04 号读写天线阻抗衰减现场分析单',
    status: '待分析',
    priority: '高',
    assignee: '张帆',
    applicant: '李建',
    dept: '全息基础设施运维部',
    createTime: '2026/11/06 09:12:34',
    lastUpdateTime: '2026/11/06 09:12:34',
    finishTime: '2026/11/06 18:00:00',
    description: '读写天线4号通道驻波比(VSWR)升至 2.15，请射频专家张帆深入分析阻抗失配根本原因。',
    implementer: '李建',
    verifier: '赵振华',
    planStartTime: '2026/11/06 10:00',
    planEndTime: '2026/11/06 12:00',
    analysisText: '初步测试示波器回波损耗达 -10dB，需对同轴馈线防潮插头进行接头解体检测。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '张帆', status: 'active' },
      { stage: '受理中', person: '李建', status: 'pending' },
      { stage: '处理完成', person: '李建', status: 'pending' },
      { stage: '确认完成', person: '赵振华', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '李建',
        role: '运维平台专员',
        time: '2026/11/06 09:12:34',
        receiver: '张帆',
        auditTime: '2026/11/06 09:12:34',
        auditStatus: '待分析/进入技术诊断',
        comment: '提交天线射频衰减排查请求',
      },
    ],
  },
  {
    id: 'WO-2026-209112383',
    code: '209112383',
    title: 'MySQL 高可用数据库主从复制延迟紧急调优单',
    status: '待审批',
    priority: '低',
    assignee: '赵振华',
    applicant: '王强',
    dept: '数据库管理专家组',
    createTime: '2026/11/06 08:50:12',
    lastUpdateTime: '2026/11/06 08:50:12',
    finishTime: '2026/11/06 17:30:00',
    description: '申请临时提升 Binlog I/O 并发复制线程数，需 DB 主管赵振华审查合规性。',
    implementer: '王强',
    verifier: '顾亚军',
    planStartTime: '2026/11/06 13:00',
    planEndTime: '2026/11/06 15:00',
    analysisText: 'Binlog 延迟主因系单线程 Apply 瓶颈，提高 slave_parallel_workers 至 8 线程可解决。',
    approvalText: '拟评估高峰期数据一致性风险，同意在业务低峰期执行变更。',
    timelineNodes: [
      { stage: '创建人', person: '王强', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'active' },
      { stage: '受理人', person: '王强', status: 'pending' },
      { stage: '受理中', person: '王强', status: 'pending' },
      { stage: '处理完成', person: '王强', status: 'pending' },
      { stage: '确认完成', person: '顾亚军', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '王强',
        role: 'DBA 运维工程师',
        time: '2026/11/06 08:50:12',
        receiver: '赵振华',
        auditTime: '2026/11/06 08:50:12',
        auditStatus: '待审批/等待复核',
        comment: '提交主从同步并发线程调整方案',
      },
    ],
  },
  {
    id: 'WO-2026-209112384',
    code: '209112384',
    title: '海河卡口边缘控制器千兆 PoE 模块现场替换单',
    status: '待实施',
    priority: '低',
    assignee: '赵勇',
    applicant: '李明远',
    dept: '智慧交通网络保障组',
    createTime: '2026/11/06 08:15:00',
    lastUpdateTime: '2026/11/06 08:15:00',
    finishTime: '2026/11/06 16:00:00',
    description: '审批已通过，备件千兆 PoE 模块已出库，安排网络工程师赵勇登高热插拔施工。',
    implementer: '赵勇',
    verifier: '杜小刚',
    planStartTime: '2026/11/06 09:30',
    planEndTime: '2026/11/06 11:30',
    analysisText: '卡口抓拍相机丢包率 0.8%，测得端口供电电压掉至 42V，符合硬件模组热备替换条件。',
    approvalText: '备件型号与原厂兼容，批准进行登高替换作业。',
    actualStartTime: '2026/11/06 09:30',
    actualEndTime: '2026/11/06 10:45',
    implResult: '实施成功',
    implText: '完成 PoE 供电模块全双工模块替换，网口指示灯持续常绿。',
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
        role: '网络硬件主管',
        time: '2026/11/06 08:15:00',
        receiver: '赵勇',
        auditTime: '2026/11/06 08:15:00',
        auditStatus: '待实施/现场施工准备',
        comment: '领取 PoE 硬件备件，安排派工实施',
      },
    ],
  },
  {
    id: 'WO-2026-209112385',
    code: '209112385',
    title: '双基识读 AI 算法 GPU 显存限制热更新终验单',
    status: '待验证',
    priority: '中',
    assignee: '严亮',
    applicant: '王海峰',
    dept: 'AI 视觉算法工程部',
    createTime: '2026/11/05 18:40:00',
    lastUpdateTime: '2026/11/05 18:40:00',
    finishTime: '2026/11/06 12:00:00',
    description: '显存分配限制更新已上线，请求质量验证官严亮对低照度场景算力置信度进行终验。',
    implementer: '姜文涛',
    verifier: '严亮',
    planStartTime: '2026/11/05 19:00',
    planEndTime: '2026/11/05 21:00',
    analysisText: 'TensorRT 显存预分配上限从 4GB 降至 2.5GB，压测显存未见泄露。',
    approvalText: '同意试运行测试。',
    actualStartTime: '2026/11/05 19:00',
    actualEndTime: '2026/11/05 20:30',
    implResult: '实施成功',
    implText: '完成算力集群配额热加载更新。',
    verifyResult: '验证通过',
    verifyText: '24 小时夜间低照度识别准确率达 99.94%，验证合格。',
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
        role: 'AI 算法组长',
        time: '2026/11/05 18:40:00',
        receiver: '严亮',
        auditTime: '2026/11/05 18:40:00',
        auditStatus: '待验证/请求验收',
        comment: '算法限制发布完成，申请终验闭环',
      },
    ],
  },
  {
    id: 'WO-2026-209112386',
    code: '209112386',
    title: 'SAN 光纤存储网络 SFP+ 接口清洁光功率排查单',
    status: '待分析',
    priority: '高',
    assignee: '陈晨',
    applicant: '周杰',
    dept: '存储网络运维组',
    createTime: '2026/11/05 14:10:00',
    lastUpdateTime: '2026/11/05 14:10:00',
    finishTime: '2026/11/06 18:00:00',
    description: '光端机接收光功率降至 -14.2dBm，请存储工程师陈晨分析光纤端面污染粉尘并测算。',
    implementer: '陈晨',
    verifier: '顾亚军',
    planStartTime: '2026/11/06 14:00',
    planEndTime: '2026/11/06 16:00',
    analysisText: '检测到 8Gbps FC 端口 Rx 光功率异常降低，建议使用无尘棉棒清理 SFP+ 端面。',
    timelineNodes: [
      { stage: '创建人', person: '周杰', status: 'completed' },
      { stage: '上级审批人', person: '顾亚军', status: 'completed' },
      { stage: '受理人', person: '陈晨', status: 'active' },
      { stage: '受理中', person: '陈晨', status: 'pending' },
      { stage: '处理完成', person: '陈晨', status: 'pending' },
      { stage: '确认完成', person: '顾亚军', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '周杰',
        role: '机房运维员',
        time: '2026/11/05 14:10:00',
        receiver: '陈晨',
        auditTime: '2026/11/05 14:10:00',
        auditStatus: '待分析/技术诊断',
        comment: '上报光纤衰减告警单',
      },
    ],
  },
  {
    id: 'WO-2026-209112387',
    code: '209112387',
    title: '防火墙僵尸 TCP 会话自动清理脚本部署审批单',
    status: '待审批',
    priority: '中',
    assignee: '刘芳',
    applicant: '孙伟',
    dept: '网络安全保障组',
    createTime: '2026/11/05 11:20:00',
    lastUpdateTime: '2026/11/05 11:20:00',
    finishTime: '2026/11/06 18:00:00',
    description: '编写定时脚本 clear 超期 inactive 链接，请安全负责人刘芳进行安全合规审查。',
    implementer: '孙伟',
    verifier: '程总工',
    planStartTime: '2026/11/06 15:00',
    planEndTime: '2026/11/06 16:30',
    analysisText: 'TCP 链接池使用率达 88%，清理超时连接可释放约 12000 个会话表项。',
    approvalText: '审查符合网络安全等级保护二层规范，批准部署。',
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
        auditTime: '2026/11/05 11:20:00',
        auditStatus: '待审批/安全评审',
        comment: '提交防火墙策略定时清理评估',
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
    implementer: '许峰',
    verifier: '彭雷',
    planStartTime: '2026/11/06 11:00',
    planEndTime: '2026/11/06 13:00',
    analysisText: '检测到写入坏块递增，需要执行 HDFS Block Node 挂起拉出并物理换盘。',
    approvalText: '批复执行物理更换。',
    actualStartTime: '2026/11/06 11:00',
    actualEndTime: '2026/11/06 12:15',
    implResult: '实施成功',
    implText: '更换企业级 3.84TB SSD，新盘挂载重建完成。',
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
    implementer: '徐洋',
    verifier: '钱国栋',
    planStartTime: '2026/11/05 14:00',
    planEndTime: '2026/11/05 16:00',
    analysisText: '误码率上升因光纤连接器插塞抖动，已校准夹紧锁扣。',
    approvalText: '批准上线测试。',
    actualStartTime: '2026/11/05 14:00',
    actualEndTime: '2026/11/05 15:30',
    implResult: '实施成功',
    implText: '完成光缆拔插紧固与波长测试。',
    verifyResult: '验证通过',
    verifyText: '40G 满载持续打流 1 小时 0 误码，测试合格。',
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
    implementer: '马天明',
    verifier: '何少华',
    planStartTime: '2026/11/06 16:00',
    planEndTime: '2026/11/06 17:30',
    analysisText: 'Cert-Manager 缺少集群级别的 Secret 写入权限，需扩充 ServiceAccount ClusterRole。',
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
    implementer: '郭宝成',
    verifier: '李明远',
    planStartTime: '2026/11/06 10:00',
    planEndTime: '2026/11/06 11:30',
    analysisText: '零地电压偏高导致高次谐波干扰采样，需要加装信号隔离变压器。',
    approvalText: '符合数据中心 PUE 校正标准，批准下发。',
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
    status: '待实施',
    priority: '低',
    assignee: '张帆',
    applicant: '严亮',
    dept: '中间件运维部',
    createTime: '2026/11/04 11:00:00',
    lastUpdateTime: '2026/11/04 11:00:00',
    finishTime: '2026/11/06 18:00:00',
    description: '死信队列积压超 50 万条，审批通过后使用 Shovel 插件重定向至持久化归档。',
    implementer: '张帆',
    verifier: '顾亚军',
    planStartTime: '2026/11/06 14:00',
    planEndTime: '2026/11/06 15:30',
    analysisText: '因下游消费服务防重机制死锁导致死信流转，已修复上游消费代码。',
    approvalText: '批复使用备份交换机转移清空。',
    actualStartTime: '2026/11/06 14:00',
    actualEndTime: '2026/11/06 14:45',
    implResult: '实施成功',
    implText: '死信队列全部搬迁至冷存储，集群内存使用下降 3.2GB。',
    timelineNodes: [
      { stage: '创建人', person: '严亮', status: 'completed' },
      { stage: '上级审批人', person: '顾亚军', status: 'completed' },
      { stage: '受理人', person: '张帆', status: 'completed' },
      { stage: '受理中', person: '张帆', status: 'active' },
      { stage: '处理完成', person: '张帆', status: 'pending' },
      { stage: '确认完成', person: '顾亚军', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '严亮',
        role: '中间件专家',
        time: '2026/11/04 11:00:00',
        receiver: '张帆',
        auditTime: '2026/11/04 11:00:00',
        auditStatus: '待实施/插件配置',
        comment: '准备使用 Shovel 插件流转清理',
      },
    ],
  },
  {
    id: 'WO-2026-209112393',
    code: '209112393',
    title: 'Prometheus 警报规则评估与抑制死锁解除单',
    status: '待验证',
    priority: '中',
    assignee: '赵勇',
    applicant: '李建',
    dept: '监控运维保障组',
    createTime: '2026/11/04 09:00:00',
    lastUpdateTime: '2026/11/04 09:00:00',
    finishTime: '2026/11/06 18:00:00',
    description: '报警风暴触发的抑制规则存在环形死锁，修改 Alertmanager yml 规则并提请验证。',
    implementer: '李建',
    verifier: '赵勇',
    planStartTime: '2026/11/04 10:00',
    planEndTime: '2026/11/04 11:30',
    analysisText: '抑制规则包含互斥条件，优化 equal 属性层级定义。',
    approvalText: '批准规则配置更新。',
    actualStartTime: '2026/11/04 10:00',
    actualEndTime: '2026/11/04 10:40',
    implResult: '实施成功',
    implText: 'Reload 警报规则，模拟告警触发通知恢复正常。',
    verifyResult: '验证通过',
    verifyText: '模拟 5 种并发告警场景，抑制与收敛逻辑完全符合期望。',
    timelineNodes: [
      { stage: '创建人', person: '李建', status: 'completed' },
      { stage: '上级审批人', person: '程总工', status: 'completed' },
      { stage: '受理人', person: '李建', status: 'completed' },
      { stage: '受理中', person: '李建', status: 'completed' },
      { stage: '处理完成', person: '李建', status: 'completed' },
      { stage: '确认完成', person: '赵勇', status: 'active' },
    ],
    formAudits: [
      {
        operator: '李建',
        role: '监控系统工程师',
        time: '2026/11/04 09:00:00',
        receiver: '赵勇',
        auditTime: '2026/11/04 09:00:00',
        auditStatus: '待验证/规则验证',
        comment: '请求进行报警抑制链路验证',
      },
    ],
  },
  {
    id: 'WO-2026-209112394',
    code: '209112394',
    title: 'Flink 实时流计算引擎 TaskManager 堆外内存调整',
    status: '待分析',
    priority: '高',
    assignee: '王强',
    applicant: '陈晨',
    dept: '实时计算技术部',
    createTime: '2026/11/03 16:10:00',
    lastUpdateTime: '2026/11/03 16:10:00',
    finishTime: '2026/11/06 18:00:00',
    description: 'Off-heap Direct Memory 溢出导致 Checkpoint 频繁失败，请大数据专家王强诊断。',
    implementer: '王强',
    verifier: '赵振华',
    planStartTime: '2026/11/06 16:30',
    planEndTime: '2026/11/06 18:00',
    analysisText: 'Netty 内存池未及时释放，需扩大 taskmanager.memory.framework.off-heap.size 参数。',
    timelineNodes: [
      { stage: '创建人', person: '陈晨', status: 'completed' },
      { stage: '上级审批人', person: '赵振华', status: 'completed' },
      { stage: '受理人', person: '王强', status: 'active' },
      { stage: '受理中', person: '王强', status: 'pending' },
      { stage: '处理完成', person: '王强', status: 'pending' },
      { stage: '确认完成', person: '赵振华', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '陈晨',
        role: '流计算工程师',
        time: '2026/11/03 16:10:00',
        receiver: '王强',
        auditTime: '2026/11/03 16:10:00',
        auditStatus: '待分析/堆外内存排查',
        comment: '提交 Flink 内存溢出分析单',
      },
    ],
  },
  {
    id: 'WO-2026-209112395',
    code: '209112395',
    title: '云机房冷通道机柜温湿度传感器频偏重校准单',
    status: '待审批',
    priority: '低',
    assignee: '许峰',
    applicant: '郭宝成',
    dept: '数据中心环境部',
    createTime: '2026/11/03 10:30:00',
    lastUpdateTime: '2026/11/03 10:30:00',
    finishTime: '2026/11/06 18:00:00',
    description: '环境温湿度漂移 1.5 度，申请对 Modbus 通信地址 0x0A 传感器清零校准。',
    implementer: '郭宝成',
    verifier: '许峰',
    planStartTime: '2026/11/06 11:00',
    planEndTime: '2026/11/06 12:00',
    analysisText: '测得采样电阻热敏性能老化，进行标定漂移补正。',
    approvalText: '同意校准。',
    timelineNodes: [
      { stage: '创建人', person: '郭宝成', status: 'completed' },
      { stage: '上级审批人', person: '许峰', status: 'active' },
      { stage: '受理人', person: '郭宝成', status: 'pending' },
      { stage: '受理中', person: '郭宝成', status: 'pending' },
      { stage: '处理完成', person: '郭宝成', status: 'pending' },
      { stage: '确认完成', person: '许峰', status: 'pending' },
    ],
    formAudits: [
      {
        operator: '郭宝成',
        role: '动环工程师',
        time: '2026/11/03 10:30:00',
        receiver: '许峰',
        auditTime: '2026/11/03 10:30:00',
        auditStatus: '待审批/标定复核',
        comment: '申请传感器标定授权',
      },
    ],
  },
];
export interface PendingWorkOrderSummary {
  total: number;
  pendingReview: number;
  pendingImplement: number;
  pendingVerify: number;
}

export function calcPendingWorkOrderSummary(
  orders: Pick<PendingWorkOrderItem, 'status'>[],
): PendingWorkOrderSummary {
  let pendingReview = 0;
  let pendingImplement = 0;
  let pendingVerify = 0;
  for (const item of orders) {
    if (item.status === '待分析' || item.status === '待审批') pendingReview += 1;
    else if (item.status === '待实施') pendingImplement += 1;
    else if (item.status === '待验证') pendingVerify += 1;
  }
  return { total: orders.length, pendingReview, pendingImplement, pendingVerify };
}
