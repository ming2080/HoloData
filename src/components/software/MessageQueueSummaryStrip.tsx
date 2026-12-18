import React from 'react';
import type { MessageQueueSummary } from '../../types';

interface MessageQueueSummaryStripProps {
  summary: MessageQueueSummary;
}

// 消息中间件筛选汇总条：Partition / Leader 合计、吞吐合计、最大滞后与
// Partition 在线率，全部由筛选后集群列表实时计算
export const MessageQueueSummaryStrip: React.FC<MessageQueueSummaryStripProps> = ({ summary }) => {
  return (
    <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 shadow-md font-mono text-xs text-slate-300">
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">筛选后集群</span>
        <strong className="text-cyan-400 text-sm">{summary.total}</strong>
        <span className="text-slate-500">个</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">Partition 合计</span>
        <strong className="text-cyan-300 text-sm">
          {summary.partitionCount.toLocaleString('en-US')}
        </strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">Leader 副本</span>
        <strong className="text-cyan-300 text-sm">
          {summary.leaderReplicas.toLocaleString('en-US')}
        </strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">下线 / 同步失效</span>
        <strong className={summary.offlinePartitions + summary.syncFailedReplicas > 0 ? 'text-rose-400 text-sm' : 'text-emerald-400 text-sm'}>
          {summary.offlinePartitions} / {summary.syncFailedReplicas}
        </strong>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">入站合计</span>
        <strong className="text-cyan-300 text-sm">
          {summary.topicMsgInPerSec.toLocaleString('en-US')}
        </strong>
        <span className="text-slate-500">条/秒 · {summary.topicBytesInPerSec.toLocaleString('en-US')} Bytes/s</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">出站合计</span>
        <strong className="text-cyan-300 text-sm">
          {summary.topicBytesOutPerSec.toLocaleString('en-US')}
        </strong>
        <span className="text-slate-500">Bytes/s</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">最大滞后</span>
        <strong className="text-amber-300 text-sm">
          {summary.maxLag.toLocaleString('en-US')}
        </strong>
        <span className="text-slate-500">条</span>
      </span>
      <span className="text-slate-700">|</span>
      <span className="flex items-center gap-1.5">
        <span className="text-slate-500">Partition 在线率</span>
        <strong className="text-emerald-300 text-sm">
          {summary.partitionOnlineRate.toFixed(3)}%
        </strong>
      </span>
    </div>
  );
};
