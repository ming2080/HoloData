import React, { useMemo, useState } from 'react';
import { Sliders, RefreshCw, CheckCircle2, RotateCcw, Edit2, AlertCircle, Search } from 'lucide-react';
import { ClusterConfigApplyFilter, ClusterConfigParam } from '../../types';
import {
  CLUSTER_CONFIG_APPLY_FILTER_OPTIONS,
  clusterConfigApplyLabel,
  clusterConfigComponents,
  isClusterConfigModified,
  summarizeClusterConfig,
} from '../../data/clusterConfig';

interface ClusterConfigViewProps {
  params: ClusterConfigParam[];
  onUpdateParam: (id: string, newVal: string) => void;
}

export const ClusterConfigView: React.FC<ClusterConfigViewProps> = ({
  params,
  onUpdateParam,
}) => {
  const [editingParam, setEditingParam] = useState<ClusterConfigParam | null>(null);
  const [editValue, setEditValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [componentFilter, setComponentFilter] = useState('ALL');
  const [applyFilter, setApplyFilter] = useState<ClusterConfigApplyFilter>('ALL');
  const [modifiedOnly, setModifiedOnly] = useState(false);

  const components = useMemo(() => clusterConfigComponents(params), [params]);

  const filteredParams = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return params.filter((param) => {
      if (componentFilter !== 'ALL' && param.component !== componentFilter) return false;
      if (applyFilter === 'DYNAMIC' && !param.dynamicApply) return false;
      if (applyFilter === 'RESTART' && param.dynamicApply) return false;
      if (modifiedOnly && !isClusterConfigModified(param)) return false;
      if (!keyword) return true;
      return [param.component, param.paramKey, param.description, param.lastModifiedBy]
        .some((field) => field.toLowerCase().includes(keyword));
    });
  }, [params, searchTerm, componentFilter, applyFilter, modifiedOnly]);

  const summary = useMemo(() => summarizeClusterConfig(filteredParams), [filteredParams]);

  const handleStartEdit = (param: ClusterConfigParam) => {
    setEditingParam(param);
    setEditValue(param.currentValue);
  };

  const handleSave = () => {
    if (!editingParam) return;
    onUpdateParam(editingParam.id, editValue);
    setEditingParam(null);
  };

  const handleRollback = (param: ClusterConfigParam) => {
    onUpdateParam(param.id, param.defaultValue);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>集群全局参数与内核热调优</span>
            <span className="text-xs font-normal text-slate-400">· 动态下发与版本回滚</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            统一维护 HDFS 副本策略、YARN 资源配比、Flink 状态托管与 ClickHouse 并发池，支持秒级热生效
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-medium">
          配置中心动态同步服务: 在线监听中 (Consul / ZK)
        </span>
      </div>

      {/* Filters & Summary */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 text-xs">
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索参数键名、组件、说明或修改人..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <select
            value={componentFilter}
            onChange={(e) => setComponentFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">全部组件</option>
            {components.map((component) => (
              <option key={component} value={component}>{component}</option>
            ))}
          </select>
          <select
            value={applyFilter}
            onChange={(e) => setApplyFilter(e.target.value as ClusterConfigApplyFilter)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {CLUSTER_CONFIG_APPLY_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={modifiedOnly}
              onChange={(e) => setModifiedOnly(e.target.checked)}
              className="accent-cyan-500"
            />
            仅看已调优（偏离默认值）
          </label>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
          <span>筛选后参数 <span className="text-slate-100 font-semibold tabular-nums">{summary.total}</span> 项</span>
          <span>已调优 <span className="text-amber-400 font-semibold tabular-nums">{summary.modifiedTotal}</span> 项</span>
          <span>动态热生效 <span className="text-emerald-400 font-semibold tabular-nums">{summary.dynamicTotal}</span> 项</span>
          <span>涉及组件 <span className="text-slate-100 font-semibold tabular-nums">{summary.componentTotal}</span> 个</span>
          <span>最近修改 <span className="text-slate-100 font-mono tabular-nums">{summary.latestModifiedAt}</span></span>
        </div>
      </div>

      {/* Params Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">组件归属</th>
                <th className="py-3 px-4">配置参数键名 (Key)</th>
                <th className="py-3 px-4">当前生效实测值</th>
                <th className="py-3 px-4">系统默认出厂值</th>
                <th className="py-3 px-4">生效机制</th>
                <th className="py-3 px-4">最近修改人</th>
                <th className="py-3 px-4">参数功能语义说明</th>
                <th className="py-3 px-4 text-right">调优操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredParams.map((param) => {
                const isModified = isClusterConfigModified(param);
                return (
                  <tr key={param.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-300">
                      {param.component}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-cyan-300">
                      {param.paramKey}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-100 font-bold tabular-nums">
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                        {param.currentValue} {param.unit || ''}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">
                      {param.defaultValue} {param.unit || ''}
                    </td>
                    <td className="py-3 px-4">
                      {param.dynamicApply ? (
                        <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {clusterConfigApplyLabel(param.dynamicApply)}
                        </span>
                      ) : (
                        <span className="text-amber-400 font-mono text-[11px]">
                          {clusterConfigApplyLabel(param.dynamicApply)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      <div>{param.lastModifiedBy}</div>
                      <div className="text-slate-500">{param.lastModifiedTime.slice(0, 10)}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs">
                      {param.description}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleStartEdit(param)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-slate-200 font-medium transition-colors flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          修改
                        </button>
                        {isModified && (
                          <button
                            onClick={() => handleRollback(param)}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition-colors"
                            title="恢复出厂默认值"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredParams.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center text-slate-500">
                    没有符合当前筛选条件的配置参数，可放宽搜索或筛选条件后重试
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
          <span>共 {params.length} 项全局参数，当前显示 {filteredParams.length} 项</span>
          <span>已调优 {summary.modifiedTotal} 项 · 动态热生效 {summary.dynamicTotal} 项</span>
        </div>
      </div>

      {/* Edit Modal */}
      {editingParam && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100">修改配置参数</h3>
              <button
                onClick={() => setEditingParam(null)}
                className="text-slate-400 hover:text-slate-100"
              >
                取消
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div>
                <span className="text-slate-500 block text-[11px]">参数键名 (Key)</span>
                <span className="text-cyan-400 font-bold block">{editingParam.paramKey}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">说明</span>
                <span className="text-slate-300 font-sans block">{editingParam.description}</span>
              </div>
              <div>
                <label className="text-slate-400 block text-[11px] mb-1 font-sans font-semibold">
                  输入新数值:
                </label>
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEditingParam(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold shadow-sm"
              >
                保存并热生效
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
