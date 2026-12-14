import React, { useMemo, useState } from 'react';
import { Database, RefreshCw, CheckCircle2, ShieldCheck, Clock, Search } from 'lucide-react';
import type { BackupSchedule } from '../../types';
import {
  BACKUP_SCHEDULES,
  CATALOG_ASSETS,
  CATALOG_ENGINES,
  calcCatalogSummary,
} from '../../data/backupDict';

const SCHEDULE_ICONS: Record<BackupSchedule['accent'], React.ReactNode> = {
  cyan: <Database className="w-4 h-4 text-cyan-400" />,
  emerald: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  indigo: <Clock className="w-4 h-4 text-indigo-400" />,
};

const CADENCE_CLASS: Record<BackupSchedule['accent'], string> = {
  cyan: 'text-slate-100',
  emerald: 'text-emerald-400',
  indigo: 'text-slate-100',
};

export const BackupDictView: React.FC = () => {
  const [isSnapshotting, setIsSnapshotting] = useState(false);
  const [snapshotMsg, setSnapshotMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [engineFilter, setEngineFilter] = useState('all');

  const handleInstantSnapshot = () => {
    setIsSnapshotting(true);
    setSnapshotMsg('正在生成 HDFS fsimage 与 ZooKeeper 全域元数据快照...');
    setTimeout(() => {
      setIsSnapshotting(false);
      setSnapshotMsg('全域元数据快照打包完成 (Hash: sha256:7f8a9e...), 已加密归档至冷存 SAN 介质！');
    }, 1400);
  };

  const filteredAssets = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return CATALOG_ASSETS.filter((asset) => {
      const matchesEngine = engineFilter === 'all' || asset.engine === engineFilter;
      const matchesKeyword =
        keyword === '' ||
        asset.name.toLowerCase().includes(keyword) ||
        asset.desc.toLowerCase().includes(keyword);
      return matchesEngine && matchesKeyword;
    });
  }, [searchTerm, engineFilter]);

  const summary = useMemo(() => calcCatalogSummary(filteredAssets), [filteredAssets]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>数据字典编目与自动化备份容灾</span>
            <span className="text-xs font-normal text-slate-400">· 全域元数据血缘与快照策略</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            编目全域 14,280 张数仓逻辑表结构、Schema 演化记录及自动化元数据快照归档任务
          </p>
        </div>

        <button
          onClick={handleInstantSnapshot}
          disabled={isSnapshotting}
          className="px-3 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-cyan-900/30"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSnapshotting ? 'animate-spin' : ''}`} />
          {isSnapshotting ? '快照生成中...' : '立即执行元数据全局快照'}
        </button>
      </div>

      {snapshotMsg && (
        <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-300 font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{snapshotMsg}</span>
        </div>
      )}

      {/* Backup Schedules List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {BACKUP_SCHEDULES.map((schedule) => (
          <div
            key={schedule.id}
            className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-semibold text-slate-200">{schedule.title}</span>
              {SCHEDULE_ICONS[schedule.accent]}
            </div>
            <div className={`text-sm font-bold font-mono ${CADENCE_CLASS[schedule.accent]}`}>
              {schedule.cadence}
            </div>
            <div className="text-slate-400 font-mono text-[11px]">{schedule.detail}</div>
          </div>
        ))}
      </div>

      {/* Dictionary Catalog Preview */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-100">核心全息数据目录编目资产 (Sample Schemas)</h3>
          <div className="flex items-center gap-2 text-xs">
            <div className="relative w-56">
              <Search className="w-4 h-4 absolute left-3 top-2 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索表名或资产说明..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <select
              value={engineFilter}
              onChange={(e) => setEngineFilter(e.target.value)}
              className="px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">全部存储引擎</option>
              {CATALOG_ENGINES.map((engine) => (
                <option key={engine} value={engine}>
                  {engine}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary strip: 由筛选后资产列表实时计算 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400">编目资产</div>
            <div className="text-base font-bold text-slate-100 font-mono tabular-nums">
              {summary.assetCount} 张
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400">字段合计</div>
            <div className="text-base font-bold text-slate-100 font-mono tabular-nums">
              {summary.totalFields.toLocaleString('en-US')} 个
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400">数据行数合计</div>
            <div className="text-base font-bold text-slate-100 font-mono tabular-nums">
              {summary.totalRows.toLocaleString('en-US')} 行
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400">覆盖存储引擎</div>
            <div className="text-base font-bold text-slate-100 font-mono tabular-nums">
              {summary.engineCount} 类
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {filteredAssets.map((item) => (
            <div
              key={item.name}
              className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
            >
              <div>
                <span className="text-cyan-400 font-bold">{item.name}</span>
                <div className="text-slate-400 text-[11px] font-sans mt-0.5">{item.desc}</div>
              </div>
              <div className="flex items-center gap-4 text-slate-300">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400">{item.engine}</span>
                <span>{item.fields} 字段</span>
                <span className="text-slate-100 font-bold tabular-nums">
                  {item.rows.toLocaleString('en-US')} 行
                </span>
              </div>
            </div>
          ))}
          {filteredAssets.length === 0 && (
            <div className="p-6 rounded-lg bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
              未找到符合当前搜索与引擎筛选条件的编目资产
            </div>
          )}
        </div>

        <div className="pt-1 text-[11px] text-slate-500 font-mono">
          共 {summary.assetCount} 张编目资产 · 字段合计 {summary.totalFields.toLocaleString('en-US')} 个
          {summary.largestAsset && (
            <>
              {' '}· 最大资产 {summary.largestAsset.name} 占行数 {summary.largestSharePct}%
            </>
          )}
        </div>
      </div>
    </div>
  );
};
