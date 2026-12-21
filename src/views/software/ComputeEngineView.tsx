import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type {
  ComputeBackpressure,
  ComputeJob,
  ComputeJobStatus,
} from '../../types';
import {
  COMPUTE_BACKPRESSURE_FILTER_OPTIONS,
  COMPUTE_BACKPRESSURE_LABELS,
  COMPUTE_ENGINE_FILTER_OPTIONS,
  COMPUTE_JOB_STATUS_FILTER_OPTIONS,
  COMPUTE_JOB_STATUS_LABELS,
  COMPUTE_JOB_TYPE_FILTER_OPTIONS,
  COMPUTE_JOB_TYPE_LABELS,
  summarizeComputeJobs,
  type ComputeBackpressureFilter,
  type ComputeEngineFilter,
  type ComputeJobStatusFilter,
  type ComputeJobTypeFilter,
} from '../../data/computeEngine';

interface ComputeEngineViewProps {
  jobs: ComputeJob[];
  onTriggerJobAction?: (jobId: string, action: string) => void;
}

const STATUS_STYLES: Record<ComputeJobStatus, string> = {
  RUNNING: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  FINISHED: 'text-slate-300 bg-slate-500/10 border-slate-500/20',
  FAILED: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  RESTARTING: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
};

const BACKPRESSURE_STYLES: Record<ComputeBackpressure, string> = {
  NONE: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  LOW: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  HIGH: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

export const ComputeEngineView: React.FC<ComputeEngineViewProps> = ({
  jobs,
  onTriggerJobAction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [engineFilter, setEngineFilter] = useState<ComputeEngineFilter>('ALL');
  const [typeFilter, setTypeFilter] = useState<ComputeJobTypeFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<ComputeJobStatusFilter>('ALL');
  const [backpressureFilter, setBackpressureFilter] =
    useState<ComputeBackpressureFilter>('ALL');

  const filteredJobs = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesKeyword =
        keyword === '' ||
        job.name.toLowerCase().includes(keyword) ||
        job.id.toLowerCase().includes(keyword) ||
        job.engine.toLowerCase().includes(keyword);
      const matchesEngine = engineFilter === 'ALL' || job.engine === engineFilter;
      const matchesType = typeFilter === 'ALL' || job.type === typeFilter;
      const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
      const matchesBackpressure =
        backpressureFilter === 'ALL' || job.backpressure === backpressureFilter;
      return (
        matchesKeyword &&
        matchesEngine &&
        matchesType &&
        matchesStatus &&
        matchesBackpressure
      );
    });
  }, [jobs, searchTerm, engineFilter, typeFilter, statusFilter, backpressureFilter]);

  const summary = useMemo(() => summarizeComputeJobs(filteredJobs), [filteredJobs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>计算引擎与实时流批作业监控</span>
            <span className="text-xs font-normal text-slate-400">· Apache Flink 1.19 / Spark 3.5 / Ray 2.10</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            监控实时有状态计算流 (Streaming Pipeline)、分布式算力槽位分配、反压异常与 RocksDB 检查点
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300">
            运行中作业: <strong className="text-cyan-400">{summary.runningTotal} Jobs</strong>
          </span>
          <span className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300">
            处理速率合计: <strong className="text-emerald-400">{summary.totalRecordsPerSec.toLocaleString()} rec/s</strong>
          </span>
        </div>
      </div>

      {/* Filter Ribbon */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-3 text-xs">
        <div className="relative w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜索作业名称、标识或引擎..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">计算引擎:</span>
          <select
            value={engineFilter}
            onChange={(e) => setEngineFilter(e.target.value as ComputeEngineFilter)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {COMPUTE_ENGINE_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">作业形态:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ComputeJobTypeFilter)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {COMPUTE_JOB_TYPE_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">作业状态:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ComputeJobStatusFilter)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {COMPUTE_JOB_STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">反压状态:</span>
          <select
            value={backpressureFilter}
            onChange={(e) =>
              setBackpressureFilter(e.target.value as ComputeBackpressureFilter)
            }
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {COMPUTE_BACKPRESSURE_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400">
        <span>
          筛选后作业 <strong className="text-slate-100 font-mono">{summary.total}</strong> 个
          （全部 {jobs.length} 个）
        </span>
        <span>
          流计算 <strong className="text-cyan-400 font-mono">{summary.streamingTotal}</strong> 个
        </span>
        <span>
          算力合计{' '}
          <strong className="text-slate-100 font-mono">
            {summary.totalCores.toLocaleString()} Cores / {summary.totalMemoryGB.toLocaleString()}GB
          </strong>
        </span>
        <span>
          存在反压{' '}
          <strong className={`font-mono ${summary.backpressureTotal > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {summary.backpressureTotal}
          </strong>{' '}
          个
        </span>
        <span>
          检查点平均延迟{' '}
          <strong className="text-slate-100 font-mono">
            {summary.avgCheckpointLatencyMs === null
              ? '--'
              : `${summary.avgCheckpointLatencyMs} ms`}
          </strong>
        </span>
        <span className="font-mono text-[11px]">
          {summary.byEngine
            .filter((item) => item.count > 0)
            .map((item) => `${item.engine} ${item.count}`)
            .join(' · ') || '暂无引擎分布'}
        </span>
      </div>

      {/* Jobs Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">作业标识 / 名称</th>
                <th className="py-3 px-4">引擎架构</th>
                <th className="py-3 px-4">作业模式</th>
                <th className="py-3 px-4">并发算力配额</th>
                <th className="py-3 px-4">处理速率</th>
                <th className="py-3 px-4">检查点 (CP)</th>
                <th className="py-3 px-4">反压状态</th>
                <th className="py-3 px-4">持续运行时长</th>
                <th className="py-3 px-4">状态</th>
                <th className="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-200">{job.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{job.id}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px]">
                      {job.engine}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {COMPUTE_JOB_TYPE_LABELS[job.type]}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                    {job.parallelism} 并行度 · {job.allocatedCores} Cores / {job.allocatedMemoryGB}GB
                  </td>
                  <td className="py-3 px-4 font-mono text-cyan-400 tabular-nums font-bold">
                    {job.recordsPerSec > 0 ? `${job.recordsPerSec.toLocaleString()} 条/秒` : '离线批模式'}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                    {job.checkpointLatencyMs ? `${job.checkpointLatencyMs} ms` : '-'}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${BACKPRESSURE_STYLES[job.backpressure]}`}
                    >
                      {COMPUTE_BACKPRESSURE_LABELS[job.backpressure]} ({job.backpressure})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {job.duration}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${STATUS_STYLES[job.status]}`}
                    >
                      {COMPUTE_JOB_STATUS_LABELS[job.status]} ({job.status})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() =>
                        onTriggerJobAction && onTriggerJobAction(job.id, 'savepoint')
                      }
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
                    >
                      触发 Savepoint
                    </button>
                  </td>
                </tr>
              ))}
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-10 px-4 text-center text-slate-500">
                    没有符合当前搜索与筛选条件的计算作业，请调整筛选条件后重试
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            共 {summary.total} 个作业 · 运行中 {summary.runningTotal} 个 · 已完成{' '}
            {summary.byStatus.find((item) => item.status === 'FINISHED')?.count ?? 0} 个 ·
            已失败 {summary.byStatus.find((item) => item.status === 'FAILED')?.count ?? 0} 个
          </span>
          <span className="font-mono">
            处理速率合计 {summary.totalRecordsPerSec.toLocaleString()} 条/秒
          </span>
        </div>
      </div>
    </div>
  );
};
