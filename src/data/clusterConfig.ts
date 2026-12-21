// 集群配置数据模块：全局参数清单、生效机制筛选口径与汇总计算统一由此提供，
// 视图只做展示与筛选联动。组件清单与汇总条均由参数列表实时推导，
// 参数被修改或回滚后随之更新，不再在视图与 mock 数据里分散维护。

import type {
  ClusterConfigApplyFilter,
  ClusterConfigParam,
  ClusterConfigSummary,
} from '../types';

/** 生效机制筛选选项：全部 / 动态热生效 / 需滚动重启 */
export const CLUSTER_CONFIG_APPLY_FILTER_OPTIONS: {
  value: ClusterConfigApplyFilter;
  label: string;
}[] = [
  { value: 'ALL', label: '全部生效机制' },
  { value: 'DYNAMIC', label: '动态热生效' },
  { value: 'RESTART', label: '需滚动重启' },
];

/** 生效机制文案：表格徽标与筛选口径共用 */
export const clusterConfigApplyLabel = (dynamicApply: boolean): string =>
  dynamicApply ? '动态热生效 (无需重启)' : '需平滑滚动重启生效';

/** 参数是否已偏离出厂默认值（决定是否展示回滚操作与已调优计数） */
export const isClusterConfigModified = (param: ClusterConfigParam): boolean =>
  param.currentValue !== param.defaultValue;

/** 组件清单：由参数列表去重推导，供组件筛选下拉使用 */
export const clusterConfigComponents = (params: ClusterConfigParam[]): string[] =>
  Array.from(new Set(params.map((param) => param.component)));

/** 汇总条口径：全部由筛选后参数列表实时计算 */
export const summarizeClusterConfig = (
  params: ClusterConfigParam[],
): ClusterConfigSummary => ({
  total: params.length,
  modifiedTotal: params.filter(isClusterConfigModified).length,
  dynamicTotal: params.filter((param) => param.dynamicApply).length,
  componentTotal: clusterConfigComponents(params).length,
  latestModifiedAt:
    params.length > 0
      ? params.map((param) => param.lastModifiedTime).sort().at(-1)!.slice(0, 10)
      : '--',
});

export const INITIAL_CONFIG_PARAMS: ClusterConfigParam[] = [
  {
    id: 'CFG-01',
    component: 'HDFS Distributed File System',
    paramKey: 'dfs.replication',
    currentValue: '3',
    defaultValue: '3',
    dynamicApply: true,
    lastModifiedBy: 'admin',
    lastModifiedTime: '2026-10-12 11:20:00',
    description: 'HDFS 基础数据块默认冗余副本数，保证任意节点容灾能力。',
  },
  {
    id: 'CFG-02',
    component: 'HDFS Distributed File System',
    paramKey: 'dfs.namenode.handler.count',
    currentValue: '128',
    defaultValue: '64',
    dynamicApply: false,
    lastModifiedBy: 'admin',
    lastModifiedTime: '2026-10-15 14:00:00',
    description: 'NameNode 处理客户端 RPC 请求的并发工作线程数量。',
  },
  {
    id: 'CFG-03',
    component: 'YARN Resource Manager',
    paramKey: 'yarn.scheduler.capacity.maximum-am-resource-percent',
    currentValue: '0.4',
    defaultValue: '0.2',
    dynamicApply: true,
    lastModifiedBy: 'wang_arch',
    lastModifiedTime: '2026-10-20 09:30:00',
    description: '集群用于运行 ApplicationMaster 的最大总体资源百分比。',
  },
  {
    id: 'CFG-04',
    component: 'Apache Flink Stream Engine',
    paramKey: 'state.backend.rocksdb.memory.managed',
    currentValue: 'true',
    defaultValue: 'true',
    dynamicApply: true,
    lastModifiedBy: 'wang_arch',
    lastModifiedTime: '2026-11-01 16:45:00',
    description: '启用 Flink 托管内存来限制 RocksDB 状态后端的内部内存消耗，避免 OOM 崩溃。',
  },
  {
    id: 'CFG-05',
    component: 'Apache Kafka 3.7',
    paramKey: 'num.partitions',
    currentValue: '32',
    defaultValue: '16',
    dynamicApply: false,
    lastModifiedBy: 'zhang_lihua',
    lastModifiedTime: '2026-09-18 20:10:00',
    description: '新创建的主题如果没有显式声明分区，则默认分配的分区数。',
  },
  {
    id: 'CFG-06',
    component: 'ClickHouse OLAP Database',
    paramKey: 'max_concurrent_queries_for_user',
    currentValue: '64',
    defaultValue: '32',
    dynamicApply: true,
    lastModifiedBy: '孙敏',
    lastModifiedTime: '2026-11-03 23:05:00',
    description: '单个用户可同时执行的最大并发查询数，防止分析报表压垮计算集群。',
  },
];
