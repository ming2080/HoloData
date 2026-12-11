import React, { useState } from 'react';
import { 
  History, Search, Filter, BookOpen, Clock, Eye, 
  CheckCircle2, AlertTriangle, ShieldCheck, X, ChevronLeft, ChevronRight, PlayCircle, GitCommit
} from 'lucide-react';
import {
  REVIEW_EVENTS,
  REVIEW_EVENT_TYPES,
  calcReviewSummary,
  type EventReviewItem,
} from '../../data/eventReviews';



export const EventReviewView: React.FC = () => {
  const eventsList = REVIEW_EVENTS;

  // Search & Filter state variables matching screenshot image_acb853ea.png:
  // 请输入告警内容, 所有事件, 全部事件级别, 全部状态, 搜索
  const [titleSearch, setTitleSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination states (Per user prompt: 每页显示10条数据)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [jumpPageInput, setJumpPageInput] = useState<string>('1');

  // Interactive Modal State for Retrospective Timeline Replay Modal (查看详情 / 复盘回顾)
  const [viewingReviewEvent, setViewingReviewEvent] = useState<EventReviewItem | null>(null);

  // Filter Logic
  const filteredEvents = eventsList.filter((item) => {
    const matchesTitle = item.title.toLowerCase().includes(titleSearch.toLowerCase()) || 
                         item.id.toLowerCase().includes(titleSearch.toLowerCase()) ||
                         item.systemName.toLowerCase().includes(titleSearch.toLowerCase());
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesSeverity = severityFilter === 'all' || item.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesTitle && matchesType && matchesSeverity && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const currentPageItems = filteredEvents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(validPage);
    setJumpPageInput(String(validPage));
  };

  const getSeverityBadgeClass = (sev: EventReviewItem['severity']) => {
    switch (sev) {
      case '重大':
        return 'text-rose-400 bg-rose-500/15 border-rose-500/30 font-bold';
      case '严重':
        return 'text-rose-400 bg-rose-500/15 border-rose-500/30 font-bold';
      case '一般':
        return 'text-amber-400 bg-amber-500/15 border-amber-500/30';
      case '轻微':
        return 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30';
      case '消息':
        return 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30';
    }
  };

  const getStatusBadgeClass = (st: EventReviewItem['status']) => {
    switch (st) {
      case '已复盘':
        return 'text-cyan-400 font-bold';
      case '已生成SOP':
        return 'text-emerald-400 font-bold';
      case '专家复盘':
        return 'text-purple-400 font-bold';
      case '待追责':
        return 'text-rose-400 font-bold';
    }
  };

  // 顶部汇总卡由筛选后列表实时计算，搜索与筛选联动
  const reviewSummary = calcReviewSummary(filteredEvents);

  return (
    <div className="space-y-6">
      {/* Top Redesigned DataOps Retrospective Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">已完成复盘事件</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">
              {reviewSummary.total} <span className="text-xs font-normal text-slate-400">件</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <History className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">沉淀运维 SOP 规范</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {reviewSummary.sopCount} <span className="text-xs font-normal text-slate-400">篇</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">根因分析 SLA 达标率</span>
            <div className="text-2xl font-black text-purple-300 mt-1">
              {reviewSummary.slaRate.toFixed(1)}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">同类故障再次复发率</span>
            <div className={`text-2xl font-black mt-1 ${reviewSummary.recurrenceRate >= 20 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {reviewSummary.recurrenceRate.toFixed(2)}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Container Card: 事件中心 · 事件回顾 */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-4.5 h-4.5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100 font-sans">事件复盘回顾档案库</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
              事件中心 · 每页 10 条数据
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            复盘归因审计标准: IEEE 730
          </span>
        </div>

        {/* Filter Toolbar matching exact inputs from image_acb853ea.png:
            请输入告警内容, 所有事件, 全部事件级别, 全部状态, 搜索 */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center gap-3 text-xs font-mono">
          {/* Input 1: 请输入告警内容 */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="请输入告警内容 / 标题 / ID"
              value={titleSearch}
              onChange={(e) => {
                setTitleSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-52 font-sans"
            />
          </div>

          {/* Dropdown 1: 所有事件 (事件类型) */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
          >
            <option value="all">所有事件 (类型)</option>
            {REVIEW_EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Dropdown 2: 全部事件级别 */}
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
          >
            <option value="all">全部事件级别</option>
            <option value="重大">重大</option>
            <option value="严重">严重</option>
            <option value="一般">一般</option>
            <option value="轻微">轻微</option>
            <option value="消息">消息</option>
          </select>

          {/* Dropdown 3: 全部状态 */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
          >
            <option value="all">全部状态</option>
            <option value="已复盘">已复盘</option>
            <option value="已生成SOP">已生成SOP</option>
            <option value="专家复盘">专家复盘</option>
            <option value="待追责">待追责</option>
          </select>

          {/* Search Button */}
          <button
            onClick={() => setCurrentPage(1)}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-sans transition-colors"
          >
            搜索
          </button>
        </div>

        {/* Data Table matching exact columns & layout from image_acb853ea.png:
            编号, ID, 标题, 事件类型, 发生时间, 级别, 状态, 所属系统, 来源IP, 负责人, 处理人, 发生次数, 操作 (查看详情) */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="py-3 px-3 text-center w-12">编号</th>
                <th className="py-3 px-3">ID</th>
                <th className="py-3 px-3">标题</th>
                <th className="py-3 px-3">事件类型</th>
                <th className="py-3 px-3">发生时间</th>
                <th className="py-3 px-3 text-center">级别</th>
                <th className="py-3 px-3 text-center">状态</th>
                <th className="py-3 px-3">所属系统</th>
                <th className="py-3 px-3">来源IP</th>
                <th className="py-3 px-3 font-sans">负责人</th>
                <th className="py-3 px-3 font-sans">处理人</th>
                <th className="py-3 px-3 text-center">发生次数</th>
                <th className="py-3 px-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {currentPageItems.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-8 text-center text-slate-500 font-sans">
                    暂无符合条件的事件回顾记录
                  </td>
                </tr>
              ) : (
                currentPageItems.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-950/80 transition-colors group cursor-pointer"
                      onClick={() => setViewingReviewEvent(item)}
                    >
                      {/* 1. 编号 */}
                      <td className="py-3 px-3 text-center text-slate-500 font-mono">
                        {globalIdx}
                      </td>

                      {/* 2. ID */}
                      <td className="py-3 px-3 text-cyan-400 font-mono font-bold">
                        {item.id}
                      </td>

                      {/* 3. 标题 */}
                      <td className="py-3 px-3 font-semibold text-slate-200 font-sans max-w-[200px]">
                        <div className="truncate" title={item.title}>
                          {item.title}
                        </div>
                      </td>

                      {/* 4. 事件类型 */}
                      <td className="py-3 px-3 text-slate-300 font-sans">
                        {item.type}
                      </td>

                      {/* 5. 发生时间 */}
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {item.occurTime}
                      </td>

                      {/* 6. 级别 */}
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-sans border inline-block ${getSeverityBadgeClass(item.severity)}`}>
                          {item.severity}
                        </span>
                      </td>

                      {/* 7. 状态 */}
                      <td className="py-3 px-3 text-center font-sans">
                        <span className={`text-[11px] inline-block ${getStatusBadgeClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>

                      {/* 8. 所属系统 */}
                      <td className="py-3 px-3 text-slate-300 font-sans max-w-[150px]">
                        <div className="truncate" title={item.systemName}>
                          {item.systemName}
                        </div>
                      </td>

                      {/* 9. 来源IP */}
                      <td className="py-3 px-3 text-slate-400 font-mono">
                        {item.sourceIp}
                      </td>

                      {/* 10. 负责人 */}
                      <td className="py-3 px-3 text-slate-200 font-sans font-medium">
                        {item.assignee}
                      </td>

                      {/* 11. 处理人 */}
                      <td className="py-3 px-3 text-slate-300 font-sans">
                        {item.handler}
                      </td>

                      {/* 12. 发生次数 */}
                      <td className="py-3 px-3 text-center font-bold text-cyan-300">
                        {item.count}
                      </td>

                      {/* 13. 操作: 查看详情 (Matching screenshot image_acb853ea.png) */}
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingReviewEvent(item);
                          }}
                          className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium font-sans hover:underline"
                        >
                          查看详情
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar (Matching prompt discipline: 每页显示10条数据) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400">
          <span>
            显示第 {(currentPage - 1) * pageSize + 1} 至 {Math.min(currentPage * pageSize, filteredEvents.length)} 条，共 {filteredEvents.length} 条回顾档案
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {/* Page buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-2 py-1 rounded bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 disabled:opacity-40"
              >
                &lt;
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => handlePageChange(p)}
                  className={`px-2.5 py-1 rounded font-bold ${
                    currentPage === p
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-2 py-1 rounded bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 disabled:opacity-40"
              >
                &gt;
              </button>
            </div>

            {/* Page Size Select */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 focus:outline-none font-sans"
            >
              <option value="10">10条/页</option>
              <option value="20">20条/页</option>
              <option value="50">50条/页</option>
            </select>

            {/* Jump Page */}
            <div className="flex items-center gap-1.5 font-sans">
              <span>跳至</span>
              <input
                type="text"
                value={jumpPageInput}
                onChange={(e) => setJumpPageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const parsed = parseInt(jumpPageInput, 10);
                    if (!isNaN(parsed)) handlePageChange(parsed);
                  }
                }}
                className="w-10 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center text-slate-200 font-mono"
              />
              <span>页</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modal: Retrospective Timeline Replay Modal (查看详情 / 事件回顾) */}
      {viewingReviewEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100 font-sans">
                  事件全生命周期复盘重放档案 ({viewingReviewEvent.id})
                </h3>
              </div>
              <button
                onClick={() => setViewingReviewEvent(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              {/* Event Header info */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div>
                  <span className="text-slate-400 block font-sans">事件标题:</span>
                  <span className="text-slate-100 font-bold font-sans text-sm block">{viewingReviewEvent.title}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-slate-400 block font-sans">所属系统:</span>
                    <span className="text-cyan-300 font-bold font-sans">{viewingReviewEvent.systemName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans">事故责任人/处理人:</span>
                    <span className="text-emerald-400 font-bold font-sans">{viewingReviewEvent.assignee} / {viewingReviewEvent.handler}</span>
                  </div>
                </div>
              </div>

              {/* Root Cause & Takeaways */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1">
                  <span className="text-rose-400 font-bold text-xs flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> 事故根本原因 (Root Cause)
                  </span>
                  <p className="text-slate-300 text-xs leading-relaxed">{viewingReviewEvent.rootCause}</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                  <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> 复盘建议与 SOP 规范沉淀
                  </span>
                  <p className="text-slate-300 text-xs leading-relaxed">{viewingReviewEvent.takeaway}</p>
                </div>
              </div>

              {/* Retrospective Timeline Replay Trace */}
              <div className="space-y-2 pt-2">
                <span className="text-slate-300 font-bold font-sans flex items-center gap-2 text-xs">
                  <PlayCircle className="w-4 h-4 text-cyan-400" />
                  时间轴诊断轨迹复盘重放 (Timeline Replay Trace)
                </span>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                  {viewingReviewEvent.timelineTrace.map((step, sIdx) => (
                    <div key={sIdx} className="flex gap-3 relative">
                      {sIdx < viewingReviewEvent.timelineTrace.length - 1 && (
                        <div className="absolute left-2.5 top-5 bottom-0 w-0.5 bg-slate-800" />
                      )}
                      <div className="w-5 h-5 rounded-full bg-slate-900 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0 z-10 text-[10px]">
                        <GitCommit className="w-3 h-3" />
                      </div>
                      <div className="flex-1 space-y-0.5">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-cyan-400 font-bold">{step.stage}</span>
                          <span className="text-slate-500">{step.time}</span>
                        </div>
                        <div className="text-slate-300 font-sans text-xs">{step.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setViewingReviewEvent(null)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-sans transition-colors"
              >
                关闭档案
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
