import React, { useState, useMemo } from 'react';
import { ShieldAlert, Search, Download, FileText, ChevronLeft, ChevronRight, Eye, RefreshCw, FolderOpen, Folder, Calendar } from 'lucide-react';
import type { LogEntryItem } from '../../types';
import {
  INITIAL_LOG_ITEMS,
  filterLogEntries,
  computeLogStats,
  ALL_SYSTEM_CATEGORIES,
  ALL_OPERATORS,
} from '../../data/logEntries';

export const LogManagementView: React.FC = () => {
  const [logsList, setLogsList] = useState<LogEntryItem[]>(INITIAL_LOG_ITEMS);
  const [selectedSystemCategory, setSelectedSystemCategory] = useState<string>(ALL_SYSTEM_CATEGORIES);
  const [treeExpanded, setTreeExpanded] = useState(true);
  const [treeSearchTerm, setTreeSearchTerm] = useState('');

  // Search & Filters matching screenshot: 模块名称, 操作人员, 时间范围
  const [moduleSearch, setModuleSearch] = useState('');
  const [operatorFilter, setOperatorFilter] = useState(ALL_OPERATORS);
  // 时间范围筛选：起止日期真正接入过滤（此前是自由文本输入，改了也不过滤）
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-06');

  const [currentPage, setCurrentPage] = useState(1);
  const [jumpPage, setJumpPage] = useState('');
  const pageSize = 10;

  // Detail Modal
  const [selectedLog, setSelectedLog] = useState<LogEntryItem | null>(null);

  const systemCategories = useMemo(() => {
    return Array.from(new Set(logsList.map((l) => l.systemCategory)));
  }, [logsList]);

  const operators = useMemo(() => {
    return Array.from(new Set(logsList.map((l) => l.operator)));
  }, [logsList]);

  // Tree category counts for 100% precision
  const treeCounts = useMemo(() => {
    const counts: Record<string, number> = { [ALL_SYSTEM_CATEGORIES]: logsList.length };
    systemCategories.forEach((cat) => {
      counts[cat] = logsList.filter((l) => l.systemCategory === cat).length;
    });
    return counts;
  }, [logsList, systemCategories]);

  // 筛选与汇总统计全部由数据模块按日志列表实时计算，时间范围筛选真正接入联动
  const filteredLogs = useMemo(() => {
    return filterLogEntries(logsList, {
      systemCategory: selectedSystemCategory,
      moduleSearch,
      operatorFilter,
      startDate,
      endDate,
    });
  }, [logsList, selectedSystemCategory, moduleSearch, operatorFilter, startDate, endDate]);

  const logStats = useMemo(() => computeLogStats(filteredLogs), [filteredLogs]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const currentData = filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleJumpToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseInt(jumpPage, 10);
    if (!isNaN(p) && p >= 1 && p <= totalPages) {
      setCurrentPage(p);
    }
    setJumpPage('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 w-full font-sans text-xs">
      {/* Left Column: System List Tree matching screenshot image_621ccbfb.png */}
      <div className="w-full lg:w-64 shrink-0 rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-3 shadow-lg flex flex-col">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-1.5 font-bold text-slate-100 text-xs">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            <span>系统列表</span>
          </div>
        </div>

        {/* Tree Search */}
        <div className="relative">
          <input
            type="text"
            value={treeSearchTerm}
            onChange={(e) => setTreeSearchTerm(e.target.value)}
            placeholder="请输入名称..."
            className="w-full pl-8 pr-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 text-[11px]"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
        </div>

        {/* Tree View */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1 max-h-[70vh]">
          {/* Root / Category nodes */}
          <div className="space-y-0.5">
            <button
              onClick={() => {
                setSelectedSystemCategory(ALL_SYSTEM_CATEGORIES);
                setCurrentPage(1);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                selectedSystemCategory === ALL_SYSTEM_CATEGORIES
                  ? 'bg-cyan-950/80 border border-cyan-700/60 text-cyan-300 font-bold'
                  : 'text-slate-300 hover:bg-slate-800/60 font-medium'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>全部系统分类</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-950 text-slate-400">
                {logsList.length}
              </span>
            </button>

            {/* System category subnodes matching user screenshot (容器, 系统1...) */}
            <div className="pl-4 space-y-1 border-l border-slate-800 ml-3 pt-1">
              {systemCategories
                .filter((cat) => !treeSearchTerm || cat.toLowerCase().includes(treeSearchTerm.toLowerCase()))
                .map((catName) => {
                  const isSelected = selectedSystemCategory === catName;
                  const count = treeCounts[catName] || 0;

                  return (
                    <button
                      key={catName}
                      onClick={() => {
                        setSelectedSystemCategory(catName);
                        setCurrentPage(1);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-950/80 border border-cyan-700/60 text-cyan-300 font-bold'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{catName}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-950 text-slate-500">
                        {count}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Search Toolbar & Table matching screenshot columns: 编号, 模块, 操作人员, 时间范围 */}
      <div className="flex-1 space-y-4 overflow-hidden">
        {/* Top Search Toolbar matching screenshot */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[320px]">
            {/* 请输入模块名称 */}
            <div className="relative w-52">
              <input
                type="text"
                value={moduleSearch}
                onChange={(e) => {
                  setModuleSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="请输入模块名称"
                className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            </div>

            {/* 全部操作人员 Select */}
            <select
              value={operatorFilter}
              onChange={(e) => {
                setOperatorFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value={ALL_OPERATORS}>全部操作人员</option>
              {operators.map((op) => (
                <option key={op} value={op}>{op}</option>
              ))}
            </select>

            {/* Date Range: 起止日期真正过滤日志，起止填反时自动交换 */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-slate-200 focus:outline-none font-mono text-[11px] [color-scheme:dark]"
              />
              <span className="text-slate-500">至</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-slate-200 focus:outline-none font-mono text-[11px] [color-scheme:dark]"
              />
            </div>

            {/* 搜索 Button */}
            <button
              onClick={() => setCurrentPage(1)}
              className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-sm shadow-cyan-900/30 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              搜索
            </button>
          </div>
        </div>

        {/* 汇总统计行：全部由筛选后的日志列表实时计算，筛选条件变化时同步联动 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-slate-400 text-[11px] block">筛选后日志条数</span>
              <span className="text-lg font-bold font-mono text-cyan-300">{logStats.total} <span className="text-[11px] font-normal text-slate-400">条</span></span>
            </div>
            <FileText className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-slate-400 text-[11px] block">涉及模块</span>
              <span className="text-lg font-bold font-mono text-slate-100">{logStats.moduleCount} <span className="text-[11px] font-normal text-slate-400">个</span></span>
            </div>
            <Folder className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-slate-400 text-[11px] block">涉及操作人员</span>
              <span className="text-lg font-bold font-mono text-slate-100">{logStats.operatorCount} <span className="text-[11px] font-normal text-slate-400">人</span></span>
            </div>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 text-[11px] block">时间跨度</span>
            <span className="text-[11px] font-mono text-slate-200 block mt-1 leading-relaxed">
              {logStats.earliest === '--' ? '--' : `${logStats.earliest.slice(0, 10)} 至 ${logStats.latest.slice(0, 10)}`}
            </span>
          </div>
        </div>

        {/* Data Table matching screenshot columns: 编号, 模块, 操作人员, 时间范围 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-300 font-semibold text-[11px] whitespace-nowrap">
                  <th className="py-3 px-4 w-20 text-center border-r border-slate-800/80 font-mono">编号</th>
                  <th className="py-3 px-4 min-w-[200px] border-r border-slate-800/80">模块</th>
                  <th className="py-3 px-4 min-w-[150px] border-r border-slate-800/80">操作人员</th>
                  <th className="py-3 px-4 min-w-[220px] border-r border-slate-800/80 font-mono">时间范围</th>
                  <th className="py-3 px-4 text-center min-w-[120px] bg-slate-950 border-l border-slate-800">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300 text-[11px]">
                {currentData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 font-medium">
                      当前筛选条件下暂无日志记录
                    </td>
                  </tr>
                ) : (
                  currentData.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-800/50 transition-colors group">
                      <td className="py-3 px-4 text-center font-mono text-cyan-400 font-semibold border-r border-slate-800/60">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-100 border-r border-slate-800/60 group-hover:text-cyan-300 transition-colors">
                        {item.moduleName}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-200 border-r border-slate-800/60">
                        {item.operator}
                      </td>
                      <td className="py-3 px-4 font-mono text-cyan-300 border-r border-slate-800/60">
                        {item.timestamp}
                      </td>
                      <td className="py-3 px-4 text-center bg-slate-900 group-hover:bg-slate-800/90 border-l border-slate-800 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedLog(item)}
                          className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors font-medium cursor-pointer"
                        >
                          查看详情
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Toolbar */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-3">
              <span>
                共 <strong className="text-cyan-400 font-bold">{filteredLogs.length}</strong> 条记录
              </span>
              <span className="text-slate-600">|</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300 font-semibold">
                每页 10 条
              </span>
              <span className="text-slate-600">|</span>
              <span>
                第 <strong className="text-slate-200">{currentPage}</strong> / {totalPages} 页
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 rounded font-mono font-semibold transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-900/50'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Jump to page */}
              <form onSubmit={handleJumpToPage} className="flex items-center gap-1.5">
                <span className="text-slate-500">跳至</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpPage}
                  onChange={(e) => setJumpPage(e.target.value)}
                  placeholder={String(currentPage)}
                  className="w-12 px-1.5 py-1 bg-slate-900 border border-slate-800 rounded text-center text-cyan-300 focus:outline-none focus:border-cyan-500"
                />
                <span className="text-slate-500">页</span>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#002b49] border border-cyan-700/80 rounded-lg shadow-2xl overflow-hidden flex flex-col text-xs text-slate-100">
            <div className="px-5 py-3 bg-[#001e36] border-b border-cyan-800/80 flex items-center justify-between">
              <h3 className="font-bold text-cyan-300 text-sm">系统操作日志详情 - {selectedLog.id}</h3>
              <button onClick={() => setSelectedLog(null)} className="text-cyan-400 hover:text-white font-bold p-1 cursor-pointer">
                X
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded bg-[#001d33] border border-cyan-900/80">
                <div><span className="text-slate-400 block">日志编号:</span><strong className="text-cyan-300 font-mono">{selectedLog.id}</strong></div>
                <div><span className="text-slate-400 block">系统分类:</span><strong className="text-slate-100">{selectedLog.systemCategory}</strong></div>
                <div><span className="text-slate-400 block">模块名称:</span><strong className="text-slate-200">{selectedLog.moduleName}</strong></div>
                <div><span className="text-slate-400 block">操作人员:</span><strong className="text-cyan-400">{selectedLog.operator}</strong></div>
                <div className="col-span-2"><span className="text-slate-400 block">时间范围 (时间戳):</span><strong className="text-slate-200 font-mono">{selectedLog.timestamp}</strong></div>
              </div>
              <div className="p-3.5 rounded bg-[#001d33] border border-cyan-900/80 space-y-1">
                <span className="text-slate-400 block font-semibold">详细操作行为摘要:</span>
                <p className="text-slate-200 leading-relaxed font-mono">{selectedLog.actionDetail || '--'}</p>
              </div>
            </div>

            <div className="px-5 py-3 bg-[#001e36] border-t border-cyan-900/60 flex justify-end">
              <button onClick={() => setSelectedLog(null)} className="px-5 py-1.5 rounded bg-[#0b385c] hover:bg-[#124874] text-slate-200 font-semibold border border-cyan-800/80 cursor-pointer">
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
