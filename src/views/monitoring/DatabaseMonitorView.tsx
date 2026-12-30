import React, { useState, useEffect } from 'react';
import type { DatabaseEngineFilter, DatabaseInstance, DatabaseTreeItem } from '../../types';
import {
  Database, Search, Terminal, Activity, Flame,
  Folder, FolderOpen, FileText
} from 'lucide-react';
import { DatabaseMonitorStatsView } from './DatabaseMonitorStatsView';
import { DatabaseSummaryStrip } from '../../components/monitoring/DatabaseSummaryStrip';
import { DatabaseTelemetryPanel } from '../../components/monitoring/DatabaseTelemetryPanel';
import {
  DATABASE_ENGINE_FOLDERS,
  DATABASE_INSTANCES,
  DATABASE_STATUS_META,
  summarizeDatabases,
} from '../../data/databaseMonitor';

interface Props {
  databases: DatabaseInstance[];
  initialSubTab?: 'data' | 'stats';
  onOpenTerminal: (name: string, ip: string) => void;
  onRefresh: () => void;
}

export const DatabaseMonitorView: React.FC<Props> = ({
  initialSubTab = 'data',
  onOpenTerminal,
  onRefresh
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'data' | 'stats'>(initialSubTab);
  const [treeSearch, setTreeSearch] = useState('');
  const [engineFilter, setEngineFilter] = useState<DatabaseEngineFilter>('all');
  const [slowOnly, setSlowOnly] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    mysql: true,
    clickhouse: true,
    pg: true,
  });
  const [selectedDb, setSelectedDb] = useState<DatabaseTreeItem>(DATABASE_INSTANCES[0]);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const toggleFolder = (folderKey: string) => {
    setExpandedFolders(prev => ({ ...prev, [folderKey]: !prev[folderKey] }));
  };

  const filteredTreeDbs = DATABASE_INSTANCES.filter(d => {
    const keyword = treeSearch.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      d.name.toLowerCase().includes(keyword) ||
      d.engine.toLowerCase().includes(keyword) ||
      d.version.toLowerCase().includes(keyword);
    const matchesEngine = engineFilter === 'all' || d.type === engineFilter;
    const matchesSlow = !slowOnly || d.slowQueryCount > 0;
    return matchesSearch && matchesEngine && matchesSlow;
  });

  const summary = summarizeDatabases(filteredTreeDbs);
  const statusMeta = DATABASE_STATUS_META[selectedDb.status];

  return (
    <div className="space-y-5">
      {/* Top Banner with Sub-Navigation */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 shadow-sm backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Database className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  数据库监控
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    DATABASE CLUSTERS
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  集中监控 MySQL 8.0 核心业务库、ClickHouse 分析引擎、PostgreSQL 16 与数据库实时 SQL 吞吐统计
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-400">数据库实例:</span>
              <span className="text-emerald-400 font-bold">{summary.total} 个集群实例</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-400">活跃 SQL QPS:</span>
              <span className="text-blue-300 font-bold">{summary.totalQps.toLocaleString()} req/s</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400">慢查询:</span>
              <span className="text-amber-300 font-bold">{summary.slowQueryTotal} 条</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtab Content: Stats View */}
      {activeSubTab === 'stats' && (
        <DatabaseMonitorStatsView onRefresh={onRefresh} />
      )}

      {/* Subtab Content: Data View (Rebuilt based on image_3bc0f30b.png) */}
      {activeSubTab === 'data' && (
        <>
        <DatabaseSummaryStrip summary={summary} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Panel (lg:col-span-3): 数据库列表 Tree View */}
          <div className="lg:col-span-3 bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3 flex flex-col h-[740px]">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
                <Database className="w-4 h-4 text-emerald-400" />
                <span>数据库列表</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {filteredTreeDbs.length}/{DATABASE_INSTANCES.length}
              </span>
            </div>

            {/* Tree Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                placeholder="请输入名称"
                value={treeSearch}
                onChange={(e) => setTreeSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Engine & Slow Query Filters */}
            <div className="flex items-center gap-2 text-xs">
              <select
                value={engineFilter}
                onChange={(e) => setEngineFilter(e.target.value as DatabaseEngineFilter)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="all">全部引擎</option>
                {DATABASE_ENGINE_FOLDERS.map((folder) => (
                  <option key={folder.key} value={folder.key}>
                    {folder.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setSlowOnly((prev) => !prev)}
                className={`px-2 py-1 rounded-lg border font-mono transition-colors ${
                  slowOnly
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                仅慢查询
              </button>
            </div>

            {/* Tree Nodes List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
              {DATABASE_ENGINE_FOLDERS.map((folder) => {
                const folderList = filteredTreeDbs.filter((d) => d.type === folder.key);
                if (engineFilter !== 'all' && engineFilter !== folder.key) return null;
                const expanded = expandedFolders[folder.key];
                return (
                  <div key={folder.key}>
                    <button
                      onClick={() => toggleFolder(folder.key)}
                      className="w-full flex items-center gap-1.5 py-1 px-1.5 rounded hover:bg-slate-800/60 text-slate-300 font-bold text-left transition-colors"
                    >
                      {expanded ? (
                        <FolderOpen className={`w-4 h-4 ${folder.iconClass}`} />
                      ) : (
                        <Folder className={`w-4 h-4 ${folder.iconClass}`} />
                      )}
                      <span>{folder.label}</span>
                      <span className="ml-auto text-[10px] text-slate-500">{folderList.length}</span>
                    </button>
                    {expanded && (
                      <div className="pl-4 space-y-1 mt-0.5 border-l border-slate-800 ml-3">
                        {folderList.length === 0 ? (
                          <div className="py-1 px-2 text-slate-600">无匹配实例</div>
                        ) : (
                          folderList.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedDb(item)}
                              className={`w-full flex items-center gap-1.5 py-1 px-2 rounded text-left transition-colors ${
                                selectedDb.id === item.id
                                  ? folder.selectedClass
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                              }`}
                            >
                              <FileText className={`w-3.5 h-3.5 shrink-0 ${folder.iconClass}`} />
                              <span className="truncate">{item.name}</span>
                              {item.slowQueryCount > 0 && (
                                <span className="ml-auto shrink-0 text-[10px] text-amber-400">
                                  慢{item.slowQueryCount}
                                </span>
                              )}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredTreeDbs.length === 0 && (
                <div className="py-6 text-center text-slate-500">未找到匹配的数据库实例</div>
              )}
            </div>
          </div>

          {/* Right Main Content (lg:col-span-9): 基本信息 & 监控统计 */}
          <div className="lg:col-span-9 space-y-5">
            {/* 1. 基本信息 Card (e.g. MySQL基本信息) */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-100">
                    {selectedDb.engine}基本信息 ({selectedDb.name})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-0.5 rounded border font-mono ${statusMeta.badgeClass}`}>
                    运行状态: {statusMeta.label}
                  </span>
                  <button
                    onClick={() => onOpenTerminal(`sql-cli --host ${selectedDb.name}`, selectedDb.name)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono border border-slate-700 flex items-center gap-1 transition-colors"
                  >
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    <span>SQL 控制台</span>
                  </button>
                </div>
              </div>

              {/* 4 Exact Header Fields from Screenshot */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1 font-mono text-xs">
                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 block">版本信息 :</span>
                  <span className="text-slate-200 font-bold block truncate" title={selectedDb.version}>
                    {selectedDb.version}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 block">运行状态 :</span>
                  <span className={`${statusMeta.textClass} font-bold flex items-center gap-1.5`}>
                    <span className={`w-2 h-2 rounded-full animate-pulse ${statusMeta.dotClass}`} />
                    {statusMeta.label}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 block">运行时间 :</span>
                  <span className="text-cyan-300 font-bold block">
                    {selectedDb.uptime}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 block">端口状态 :</span>
                  <span className="text-indigo-300 font-bold block">
                    {selectedDb.portStatus}
                  </span>
                </div>
              </div>
            </div>

            <DatabaseTelemetryPanel selectedDb={selectedDb} />
          </div>
        </div>
        </>
      )}
    </div>
  );
};
