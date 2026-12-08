import React, { useState, useRef } from 'react';
import { 
  Search, Calendar, Download, Eye, BookOpen, 
  CheckCircle2, X, ChevronLeft, ChevronRight, Check,
  Clock, Cpu, FileCheck, Layers, Share2, Printer, Sparkles
} from 'lucide-react';
import { CHANGE_REVIEWS, calcChangeReviewSummary, type ChangeReviewItem } from '../../data/changeReviews';
import { ChangeReviewSummaryCards } from '../../components/workorder/ChangeReviewSummaryCards';

export type { ChangeReviewItem } from '../../data/changeReviews';

export const ChangeReviewManagerView: React.FC = () => {
  const [changeList, setChangeList] = useState<ChangeReviewItem[]>(CHANGE_REVIEWS);

  // Filter toolbar states matching image_65154712.png
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-09');
  const [searchKeyword, setSearchKeyword] = useState('');

  const startInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);

  const triggerDatePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    if (!ref.current) return;
    try {
      if (typeof ref.current.showPicker === 'function') {
        ref.current.showPicker();
      } else {
        ref.current.focus();
      }
    } catch {
      // Cross-origin iframe fallback
      ref.current.focus();
      ref.current.click();
    }
  };

  // Pagination states (Per user prompt discipline: 每页显示10条数据)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [jumpPageInput, setJumpPageInput] = useState<string>('1');

  // Modal States
  // 1. 查看详情 Modal
  const [selectedDetail, setSelectedDetail] = useState<ChangeReviewItem | null>(null);
  const [detailActiveTab, setDetailActiveTab] = useState<'process' | 'form'>('process');

  // 2. 专属「文档预览与下载」Modal Page
  const [previewingDocItem, setPreviewingDocItem] = useState<ChangeReviewItem | null>(null);

  // 3. 专属「加入知识库编辑」Modal Page
  const [kbAddingItem, setKbAddingItem] = useState<ChangeReviewItem | null>(null);
  const [kbTitle, setKbTitle] = useState('');
  const [kbCategory, setKbCategory] = useState('故障排障手册');
  const [kbTags, setKbTags] = useState('');
  const [kbSummary, setKbSummary] = useState('');
  const [kbAccessLevel, setKbAccessLevel] = useState('全员公开');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Open Handlers
  const handleOpenDocPreview = (item: ChangeReviewItem) => {
    setPreviewingDocItem(item);
  };

  const handleOpenAddToKb = (item: ChangeReviewItem) => {
    setKbAddingItem(item);
    setKbTitle(`[变更复盘] ${item.system} ${item.content}变更经验总结与防范指南`);
    setKbCategory('标准作业程序 (SOP)');
    setKbTags(`变更复盘, ${item.type}, ${item.system}`);
    setKbSummary(`针对变更单编号 ${item.code}（${item.description}）的复盘踩坑防范总结：涉及业务中断评估为【${item.interruptBusiness}】，由${item.team}在低峰期实施。`);
    setKbAccessLevel('全员公开');
  };

  // Confirm Actions
  const confirmAddToKb = () => {
    if (kbAddingItem) {
      setChangeList((prev) =>
        prev.map((c) => (c.id === kbAddingItem.id ? { ...c, addedToKb: true } : c))
      );
      showToast(`已成功将《${kbTitle}》导入沉淀至知识库 [${kbCategory}]！`);
      setKbAddingItem(null);
    }
  };

  // Filter Logic: 关键词 + 期望时间范围（按期望开始时间落在区间内）联动过滤
  const filteredItems = changeList.filter((item) => {
    const matchesKeyword = searchKeyword === '' || 
      item.system.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.description.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.code.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      item.analyst.toLowerCase().includes(searchKeyword.toLowerCase());
    const itemDate = item.planStartTime.slice(0, 10).replace(/\//g, '-');
    const matchesStart = startDate === '' || itemDate >= startDate;
    const matchesEnd = endDate === '' || itemDate <= endDate;
    return matchesKeyword && matchesStart && matchesEnd;
  });

  const reviewSummary = calcChangeReviewSummary(filteredItems);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPageItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(validPage);
    setJumpPageInput(String(validPage));
  };

  const getPriorityBadge = (p: ChangeReviewItem['priority']) => {
    switch (p) {
      case 'P1':
        return <span className="text-rose-400 font-bold font-mono">1 (紧急)</span>;
      case 'P2':
        return <span className="text-amber-400 font-bold font-mono">2 (高)</span>;
      case 'P3':
        return <span className="text-amber-300 font-bold font-mono">3 (中)</span>;
      case 'P4':
        return <span className="text-emerald-400 font-bold font-mono">4 (低)</span>;
      case 'P5':
        return <span className="text-emerald-500 font-bold font-mono">5 (低)</span>;
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification Notification Box */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-emerald-950 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-sans font-bold">{toastMessage}</span>
        </div>
      )}

      <ChangeReviewSummaryCards summary={reviewSummary} />

      {/* Top Section Card: 变更单回顾管理 */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Cpu className="w-4.5 h-4.5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100 font-sans">变更单回顾管理</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
              重大系统割接复盘 · 支持专属文档下载与知识库沉淀 · 每页 10 条数据
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            重大变更与风险事件回顾履约合规审查
          </span>
        </div>

        {/* Filter Toolbar matching screenshot image_65154712.png */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-sans">期望时间范围:</span>
            <div className="relative flex items-center">
              <input
                ref={startInputRef}
                type="date"
                value={startDate}
                onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-3 pr-8 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono [color-scheme:dark] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => triggerDatePicker(startInputRef)}
                className="absolute right-2.5 text-slate-400 hover:text-cyan-400 p-0.5 rounded transition-colors"
                title="点击选择日期"
              >
                <Calendar className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-slate-500 font-mono">至</span>
            <div className="relative flex items-center">
              <input
                ref={endInputRef}
                type="date"
                value={endDate}
                onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-3 pr-8 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono [color-scheme:dark] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => triggerDatePicker(endInputRef)}
                className="absolute right-2.5 text-slate-400 hover:text-cyan-400 p-0.5 rounded transition-colors"
                title="点击选择日期"
              >
                <Calendar className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => {
                  setStartDate('2026-11-03');
                  setEndDate('2026-11-09');
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-cyan-400 font-sans transition-colors"
              >
                近7天
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartDate('2026-10-10');
                  setEndDate('2026-11-09');
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-cyan-400 font-sans transition-colors"
              >
                近30天
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartDate('2026-11-01');
                  setEndDate('2026-11-30');
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-cyan-400 font-sans transition-colors"
              >
                本月
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="请输入系统/描述/分析人/编号"
              value={searchKeyword}
              onChange={(e) => {
                setSearchKeyword(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-56 font-sans"
            />
          </div>

          <button
            onClick={() => setCurrentPage(1)}
            className="px-5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-sans transition-colors"
          >
            搜索
          </button>
        </div>

        {/* Data Table matching exact columns from screenshot image_65154712.png */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="py-3 px-2 text-center w-10">编号</th>
                <th className="py-3 px-2 font-sans">变更单类型</th>
                <th className="py-3 px-2 font-sans">变更单内容</th>
                <th className="py-3 px-2 text-center font-sans">业务是否中断</th>
                <th className="py-3 px-2 text-center font-sans">优先级</th>
                <th className="py-3 px-2 font-sans">业务系统</th>
                <th className="py-3 px-2 font-sans">处理团队</th>
                <th className="py-3 px-2 font-sans">描述</th>
                <th className="py-3 px-2">期望开始时间</th>
                <th className="py-3 px-2">期望完成时间</th>
                <th className="py-3 px-2 font-sans">分析人</th>
                <th className="py-3 px-2 text-center font-sans">是否需要审批</th>
                <th className="py-3 px-2 text-right font-sans min-w-[210px]">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {currentPageItems.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-8 text-center text-slate-500 font-sans">
                    暂无符合条件的变更单回顾记录
                  </td>
                </tr>
              ) : (
                currentPageItems.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-950/80 transition-colors group cursor-pointer"
                      onClick={() => setSelectedDetail(item)}
                    >
                      {/* 1. 序号 */}
                      <td className="py-3 px-2 text-center text-slate-500 font-mono">
                        {globalIdx}
                      </td>

                      {/* 2. 变更单类型 */}
                      <td className="py-3 px-2 font-sans">
                        <span className={`text-[11px] px-2 py-0.5 rounded ${
                          item.type === '紧急变更' 
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold'
                            : item.type === '重大变更'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold'
                            : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        }`}>
                          {item.type}
                        </span>
                      </td>

                      {/* 3. 变更单内容 */}
                      <td className="py-3 px-2 text-slate-200 font-sans font-medium">
                        {item.content}
                      </td>

                      {/* 4. 业务是否中断 */}
                      <td className="py-3 px-2 text-center font-sans">
                        <span className={`text-[11px] font-bold ${
                          item.interruptBusiness === '是' ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          {item.interruptBusiness}
                        </span>
                      </td>

                      {/* 5. 优先级 */}
                      <td className="py-3 px-2 text-center font-sans">
                        {getPriorityBadge(item.priority)}
                      </td>

                      {/* 6. 业务系统 */}
                      <td className="py-3 px-2 text-slate-200 font-sans font-medium">
                        {item.system}
                      </td>

                      {/* 7. 处理团队 */}
                      <td className="py-3 px-2 text-slate-300 font-sans text-[11px]">
                        {item.team}
                      </td>

                      {/* 8. 描述 */}
                      <td className="py-3 px-2 text-slate-300 font-sans max-w-xs">
                        <div className="truncate" title={item.description}>
                          {item.description}
                        </div>
                      </td>

                      {/* 9. 期望开始时间 */}
                      <td className="py-3 px-2 text-slate-400 font-mono text-[11px]">
                        {item.planStartTime}
                      </td>

                      {/* 10. 期望完成时间 */}
                      <td className="py-3 px-2 text-slate-400 font-mono text-[11px]">
                        {item.planEndTime}
                      </td>

                      {/* 11. 分析人 */}
                      <td className="py-3 px-2 text-slate-100 font-sans font-medium">
                        {item.analyst}
                      </td>

                      {/* 12. 是否需要审批 */}
                      <td className="py-3 px-2 text-center font-sans">
                        <span className={`text-[11px] font-bold ${
                          item.needApproval === '是' ? 'text-cyan-400' : 'text-slate-400'
                        }`}>
                          {item.needApproval}
                        </span>
                      </td>

                      {/* 13. 操作: 文档下载, 查看详情, 加入知识库 */}
                      <td className="py-3 px-2 text-right font-sans">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDocPreview(item);
                            }}
                            className={`text-[11px] font-medium hover:underline flex items-center gap-0.5 ${
                              item.hasDoc 
                                ? 'text-cyan-400 hover:text-cyan-300' 
                                : 'text-slate-500 hover:text-slate-400'
                            }`}
                            title={item.hasDoc ? item.docName : '无挂载文档，点击可预览补全'}
                          >
                            <Download className="w-3 h-3" />
                            <span>{item.hasDoc ? '文档下载' : '文档下载(无文档)'}</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDetail(item);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium hover:underline"
                          >
                            查看详情
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAddToKb(item);
                            }}
                            className={`text-[11px] font-medium hover:underline flex items-center gap-0.5 ${
                              item.addedToKb ? 'text-emerald-400 font-bold' : 'text-cyan-400 hover:text-emerald-300'
                            }`}
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>{item.addedToKb ? '已入知识库' : '加入知识库'}</span>
                          </button>
                        </div>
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
            显示第 {(currentPage - 1) * pageSize + 1} 至 {Math.min(currentPage * pageSize, filteredItems.length)} 条，共 {filteredItems.length} 条变更回顾单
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

      {/* ------------------------------------------------------------------- */}
      {/* 专属 Page 1 Modal: 「文档预览与下载」 (Document Preview & Download Modal) */}
      {/* ------------------------------------------------------------------- */}
      {previewingDocItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-base font-bold text-slate-100 font-sans">
                    变更单复盘归档文档预览下载 ({previewingDocItem.code})
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {previewingDocItem.docName || `《${previewingDocItem.system}变更总结白皮书.pdf》`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreviewingDocItem(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document Badging & Metadata Bar */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                  绝密文件 (L3密级)
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  PDF (2.4 MB)
                </span>
              </div>

              <div className="flex items-center gap-4 text-slate-400 text-[11px] font-sans">
                <span>分析人: <strong className="text-slate-200">{previewingDocItem.analyst}</strong></span>
                <span>团队: <strong className="text-slate-200">{previewingDocItem.team}</strong></span>
                <span>归档时间: <strong className="text-slate-200 font-mono">{previewingDocItem.planEndTime}</strong></span>
              </div>
            </div>

            {/* Simulated High-Fidelity PDF Preview Container */}
            <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-4 font-sans text-xs leading-relaxed text-slate-300">
              <div className="text-center border-b border-slate-800/80 pb-4 space-y-1">
                <div className="text-cyan-400 font-mono text-[11px] uppercase tracking-wider font-bold">
                  DataOps 基础设施变更复盘全息归档报告
                </div>
                <h4 className="text-base font-bold text-slate-100">
                  {previewingDocItem.system} - {previewingDocItem.content}技术复盘与 SLA 指标测算报告
                </h4>
                <div className="text-slate-500 text-[11px] font-mono">
                  变更类型: {previewingDocItem.type} · 优先级: {previewingDocItem.priority} · 业务中断: {previewingDocItem.interruptBusiness}
                </div>
              </div>

              {/* Section 1: 变更背景 */}
              <div className="space-y-1">
                <div className="font-bold text-slate-100 text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  1. 变更背景与风险评估
                </div>
                <p className="text-slate-300 text-[11px] pl-3 border-l border-slate-800">
                  本次变更主要解决【{previewingDocItem.system}】在生产高并发运行期间发生的【{previewingDocItem.description}】隐患。
                  在变更前，技术团队对中断风险进行了评估（评估为：{previewingDocItem.interruptBusiness}），并在低峰期下发执行。
                </p>
              </div>

              {/* Section 2: 实施步骤与关键 SLA 数据 */}
              <div className="space-y-1">
                <div className="font-bold text-slate-100 text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  2. 实施步骤与关键 SLA 数据比对
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1 font-mono text-[11px]">
                  <div className="grid grid-cols-3 text-slate-400 border-b border-slate-800 pb-1 font-sans">
                    <span>评估指标项</span>
                    <span>变更实施前</span>
                    <span className="text-emerald-400">变更割接后</span>
                  </div>
                  <div className="grid grid-cols-3 text-slate-200 pt-1">
                    <span>系统 CPU 负荷</span>
                    <span>78.4%</span>
                    <span className="text-emerald-400 font-bold">24.1%</span>
                  </div>
                  <div className="grid grid-cols-3 text-slate-200">
                    <span>QPS/TPS 处理吞吐</span>
                    <span>42,000 /s</span>
                    <span className="text-emerald-400 font-bold">125,000 /s</span>
                  </div>
                  <div className="grid grid-cols-3 text-slate-200">
                    <span>平均响应时延</span>
                    <span>18.4 ms</span>
                    <span className="text-emerald-400 font-bold">0.8 ms</span>
                  </div>
                </div>
              </div>

              {/* Section 3: 回滚预案与最终结论 */}
              <div className="space-y-1">
                <div className="font-bold text-slate-100 text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  3. 专家复核结论
                </div>
                <p className="text-slate-300 text-[11px] pl-3 border-l border-slate-800">
                  经由分析人【{previewingDocItem.analyst}】及复核专家二次抽检，所有监控指标均与白皮书期望预想一致，未产生非预期级联告警，予以准予归档结案。
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>电子签署水印编号: SIG-20261106-712</span>
              </div>

              <div className="flex items-center gap-3 font-sans">
                <button
                  onClick={() => setPreviewingDocItem(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
                >
                  关闭预览
                </button>
                <button
                  onClick={() => {
                    showToast(`《${previewingDocItem.docName || '变更复盘总结白皮书.pdf'}》开始后台打包下载！`);
                    setPreviewingDocItem(null);
                  }}
                  className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-cyan-950/40"
                >
                  <Download className="w-4 h-4" />
                  <span>下载 PDF 格式原文</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 专属 Page 2 Modal: 「加入知识库」编辑提交弹窗 (Add to KB Modal) */}
      {/* ------------------------------------------------------------------- */}
      {kbAddingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto font-sans">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    将变更复盘转存沉淀至企业知识库 ({kbAddingItem.code})
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    关联业务系统: {kbAddingItem.system} · 技术分析人: {kbAddingItem.analyst}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setKbAddingItem(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Inputs Area */}
            <div className="space-y-4 text-xs">
              {/* Row 1: 文章标题 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  <span className="text-rose-500 mr-1">*</span>知识库文章标题:
                </label>
                <input
                  type="text"
                  value={kbTitle}
                  onChange={(e) => setKbTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans font-medium"
                />
              </div>

              {/* Row 2: 知识库分类 & 公开密级 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>目标知识库分类:
                  </label>
                  <select
                    value={kbCategory}
                    onChange={(e) => setKbCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="故障排障手册">故障排障手册 (Troubleshooting)</option>
                    <option value="标准作业程序 (SOP)">标准作业程序 (SOP)</option>
                    <option value="应急预案与演练">应急预案与演练 (Emergency Drill)</option>
                    <option value="技术架构白皮书">技术架构白皮书 (Whitepaper)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    公开访问密级:
                  </label>
                  <select
                    value={kbAccessLevel}
                    onChange={(e) => setKbAccessLevel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="全员公开">全员公开 (团队可无缝研读)</option>
                    <option value="仅运维专家团队可见">仅运维专家团队可见</option>
                    <option value="高管与架构师专享">高管与架构师专享</option>
                  </select>
                </div>
              </div>

              {/* Row 3: 归档技术标签 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  归档标签 (逗号分隔):
                </label>
                <input
                  type="text"
                  value={kbTags}
                  onChange={(e) => setKbTags(e.target.value)}
                  placeholder="例如: 变更复盘, 核心运维, 踩坑指南"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              {/* Row 4: 知识提炼与避坑指南 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  <span className="text-rose-500 mr-1">*</span>复盘经验提炼与避坑指南 (Markdown 格式):
                </label>
                <textarea
                  rows={5}
                  value={kbSummary}
                  onChange={(e) => setKbSummary(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs leading-relaxed"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setKbAddingItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                取消
              </button>
              <button
                onClick={confirmAddToKb}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-950/40"
              >
                <BookOpen className="w-4 h-4" />
                <span>确认沉淀至知识库</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* Modal 3: 「查看详情」全息卡片 Modal */}
      {/* ------------------------------------------------------------------- */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100 font-sans">
                  变更单全息明细与复盘卡片 ({selectedDetail.code})
                </h3>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 变更基础信息 */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-sans text-xs">
              <div className="text-xs font-bold text-cyan-400 tracking-wide uppercase font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                变更单基础档案
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">变更类型:</span>
                  <span className="font-bold text-cyan-400 font-sans">{selectedDetail.type}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">变更内容:</span>
                  <span className="text-slate-200 font-sans">{selectedDetail.content}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">业务系统:</span>
                  <span className="text-slate-200 font-sans">{selectedDetail.system}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">处理团队:</span>
                  <span className="text-slate-200 font-sans">{selectedDetail.team}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">技术分析人:</span>
                  <span className="font-bold text-emerald-400 font-sans">{selectedDetail.analyst}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">业务中断:</span>
                  <span className={`font-bold font-sans ${selectedDetail.interruptBusiness === '是' ? 'text-rose-400' : 'text-slate-300'}`}>
                    {selectedDetail.interruptBusiness}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-500 block font-sans text-[11px]">变更描述:</span>
                <p className="text-slate-200 font-sans text-xs mt-0.5 leading-relaxed font-medium">
                  {selectedDetail.description}
                </p>
              </div>
            </div>

            {/* Detail Tabs: 变更流程信息 (Tab 1) | 流程表单 (Tab 2) */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 border-b border-slate-800">
                <button
                  onClick={() => setDetailActiveTab('process')}
                  className={`pb-2.5 text-xs font-bold font-sans transition-all relative ${
                    detailActiveTab === 'process'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  变更流程履约图
                </button>
                <button
                  onClick={() => setDetailActiveTab('form')}
                  className={`pb-2.5 text-xs font-bold font-sans transition-all relative ${
                    detailActiveTab === 'form'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  复盘审计日志
                </button>
              </div>

              {/* Tab 1 Content: Flowchart */}
              {detailActiveTab === 'process' && (
                <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-6">
                  <div className="text-xs text-slate-400 font-sans">
                    变更单全周期履约轨迹
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-6 py-6 font-sans">
                    {selectedDetail.timelineNodes.map((node, nIdx) => (
                      <div key={nIdx} className="flex items-center gap-4">
                        <div className="w-24 h-24 rotate-45 flex flex-col items-center justify-center transition-all shadow-lg border-2 bg-gradient-to-br from-cyan-600 to-cyan-800 border-cyan-400 text-white shadow-cyan-500/20">
                          <div className="-rotate-45 text-center space-y-0.5 font-bold text-xs">
                            <div className="text-slate-100 text-[11px]">{node.stage}</div>
                            <div className="text-cyan-200 text-[10px] font-mono border-t border-cyan-400/40 pt-0.5">
                              {node.person}
                            </div>
                          </div>
                        </div>

                        {nIdx < selectedDetail.timelineNodes.length - 1 && (
                          <div className="text-cyan-500/60 text-lg font-mono font-bold px-1">
                            ➔
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2 Content: Audit Log */}
              {detailActiveTab === 'form' && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-sans text-xs">
                  <div className="divide-y divide-slate-800">
                    {selectedDetail.formAudits.map((audit, aIdx) => (
                      <div key={aIdx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold shrink-0">
                            {audit.operator.slice(0, 1)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-100 text-xs">{audit.operator}</span>
                              <span className="text-[11px] px-2 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                                {audit.role}
                              </span>
                            </div>
                            <div className="text-slate-400 text-[11px] mt-0.5">
                              接收人: <span className="text-cyan-300 font-mono">{audit.receiver}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-left sm:text-right font-mono">
                          <div className="text-slate-300 font-bold text-xs">{audit.auditStatus}</div>
                          <div className="text-slate-500 text-[11px] mt-0.5">{audit.auditTime}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  const curr = selectedDetail;
                  setSelectedDetail(null);
                  handleOpenDocPreview(curr);
                }}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold font-sans transition-colors flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>预览与下载变更文档</span>
              </button>

              <button
                onClick={() => {
                  const curr = selectedDetail;
                  setSelectedDetail(null);
                  handleOpenAddToKb(curr);
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-sans transition-colors flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>加入知识库</span>
              </button>

              <button
                onClick={() => setSelectedDetail(null)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-sans transition-colors"
              >
                关闭卡片
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
