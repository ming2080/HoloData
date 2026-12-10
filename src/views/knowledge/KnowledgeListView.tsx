import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  Eye,
  Calendar,
  FileText,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Building,
  Clock,
  Layers,
  Sparkles,
  FileCode2,
  Lock,
} from 'lucide-react';

import { KNOWLEDGE_LIST, KNOWLEDGE_TYPES, calcKnowledgeSummary, type KBListItem } from '../../data/knowledgeList';
import { KnowledgeSummaryStrip } from '../../components/knowledge/KnowledgeSummaryStrip';

export const KnowledgeListView: React.FC = () => {
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedRisk, setSelectedRisk] = useState('ALL');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-06');

  // Pagination state (Strict 10 items per page limit)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [jumpPage, setJumpPage] = useState('');

  // Modals state
  const [selectedDetailItem, setSelectedDetailItem] = useState<KBListItem | null>(null);
  const [selectedDocItem, setSelectedDocItem] = useState<KBListItem | null>(null);
  const [usefulnessChoice, setUsefulnessChoice] = useState('');
  const [feedbackText, setFeedbackText] = useState('');

  // Filter items
  const filteredItems = useMemo(() => {
    return KNOWLEDGE_LIST.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.applicant.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === 'ALL' || item.type === selectedType;

      const matchesRisk = selectedRisk === 'ALL' || item.riskLevel === selectedRisk;

      let matchesDate = true;
      if (startDate && endDate) {
        const itemDateStr = item.createdAt.slice(0, 10).replace(/\//g, '-');
        matchesDate = itemDateStr >= startDate && itemDateStr <= endDate;
      }

      return matchesSearch && matchesType && matchesRisk && matchesDate;
    });
  }, [searchTerm, selectedType, selectedRisk, startDate, endDate]);

  // Total pages
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;

  // Current page items
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage]);

  // 汇总统计：由筛选后列表实时计算，筛选变化即联动
  const knowledgeSummary = useMemo(
    () => calcKnowledgeSummary(filteredItems),
    [filteredItems],
  );

  const handleReset = () => {
    setSearchTerm('');
    setSelectedType('ALL');
    setSelectedRisk('ALL');
    setStartDate('2026-11-01');
    setEndDate('2026-11-06');
    setCurrentPage(1);
  };

  const handleJumpToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseInt(jumpPage, 10);
    if (!isNaN(p) && p >= 1 && p <= totalPages) {
      setCurrentPage(p);
    }
    setJumpPage('');
  };

  const handleDownloadDoc = (item: KBListItem) => {
    alert(`正在为您安全解密并下载知识库文档: ${item.docName}\n密级: ${item.docSecurity} | 文件大小: ${item.docSize}`);
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-700/50 text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>知识库列表</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-mono font-medium">
                  全效技术沉淀与变更台账
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                收录全域重大变更复盘、技术风险评估、实施验证意见与标准文档下载 · <span className="text-cyan-400 font-semibold">每页严格显示 10 条数据</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 text-slate-300 font-mono">
            <span className="text-slate-500">知识条目总数:</span>
            <span className="text-cyan-400 font-bold text-sm">{filteredItems.length}</span>
            <span className="text-slate-500">条</span>
          </div>
        </div>
      </div>

      {/* 筛选汇总条：风险分布与类型构成由筛选后列表实时计算 */}
      <KnowledgeSummaryStrip summary={knowledgeSummary} />

      {/* Filter and Search Ribbon matching screenshot layout & requirements */}
      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          {/* Keyword Search Input */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="请输入名称 / 描述 / 编号"
              className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Type Select Dropdown */}
          <div className="w-36">
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
            >
              <option value="ALL">请选择类型 (全部)</option>
              {KNOWLEDGE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Risk Level Select Dropdown */}
          <div className="w-32">
            <select
              value={selectedRisk}
              onChange={(e) => {
                setSelectedRisk(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
            >
              <option value="ALL">风险等级 (全部)</option>
              <option value="高">高风险</option>
              <option value="中">中风险</option>
              <option value="低">低风险</option>
            </select>
          </div>

          {/* Recent Date Range Picker (2026/11/01 - 2026/11/06) */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-300 font-mono text-xs">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            />
            <span className="text-slate-500 font-bold">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            />
          </div>

          {/* Search Button */}
          <button
            onClick={() => setCurrentPage(1)}
            className="px-4 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-cyan-900/30 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            搜索
          </button>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            重置
          </button>
        </div>
      </div>

      {/* Modernized 12-Column High-Fidelity Data Table matching screenshot image_34aadd40.png */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1450px]">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-300 font-semibold text-[11px] whitespace-nowrap">
                <th className="py-3 px-3 text-center w-12 border-r border-slate-800/80">序号</th>
                <th className="py-3 px-4 min-w-[190px] border-r border-slate-800/80">内容</th>
                <th className="py-3 px-4 min-w-[180px] border-r border-slate-800/80">描述</th>
                <th className="py-3 px-3 min-w-[140px] border-r border-slate-800/80">变更影响</th>
                <th className="py-3 px-3 min-w-[150px] border-r border-slate-800/80">变更技术风险评估</th>
                <th className="py-3 px-3 min-w-[140px] border-r border-slate-800/80">所需调配资源</th>
                <th className="py-3 px-3 min-w-[150px] border-r border-slate-800/80">实施情况</th>
                <th className="py-3 px-3 min-w-[100px] border-r border-slate-800/80 text-center">实施结果</th>
                <th className="py-3 px-3 min-w-[140px] border-r border-slate-800/80">验证结果</th>
                <th className="py-3 px-4 min-w-[160px] border-r border-slate-800/80">验证意见信息</th>
                <th className="py-3 px-3 min-w-[130px] border-r border-slate-800/80 font-mono">创建时间</th>
                <th className="py-3 px-4 text-center min-w-[140px] sticky right-0 bg-slate-950 border-l border-slate-800 shadow-l">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300 text-[11px]">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-slate-500 font-medium">
                    未查找到符合筛选条件的知识库变更记录
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item, index) => {
                  const globalIdx = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-800/50 transition-colors group"
                    >
                      {/* 1. 序号 */}
                      <td className="py-3 px-3 text-center font-mono text-slate-400 border-r border-slate-800/60 font-semibold">
                        {globalIdx}
                      </td>

                      {/* 2. 内容 */}
                      <td className="py-3 px-4 border-r border-slate-800/60 font-medium">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold border ${
                                item.type === '紧急变更'
                                  ? 'bg-rose-950/80 text-rose-400 border-rose-800'
                                  : item.type === '重大变更'
                                  ? 'bg-amber-950/80 text-amber-400 border-amber-800'
                                  : item.type === '架构升级'
                                  ? 'bg-purple-950/80 text-purple-300 border-purple-800'
                                  : 'bg-cyan-950/80 text-cyan-400 border-cyan-800'
                              }`}
                            >
                              {item.type}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">{item.code}</span>
                          </div>
                          <div className="font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-2">
                            {item.title}
                          </div>
                        </div>
                      </td>

                      {/* 3. 描述 */}
                      <td className="py-3 px-4 border-r border-slate-800/60 text-slate-300 line-clamp-3 leading-relaxed">
                        {item.description}
                      </td>

                      {/* 4. 变更影响 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 text-slate-300">
                        {item.impact}
                      </td>

                      {/* 5. 变更技术风险评估 */}
                      <td className="py-3 px-3 border-r border-slate-800/60">
                        <div className="flex items-start gap-1.5">
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 mt-0.5 ${
                              item.riskLevel === '高'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                : item.riskLevel === '中'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            }`}
                          >
                            {item.riskLevel}风险
                          </span>
                          <span className="text-slate-300 leading-snug">{item.riskAssessment}</span>
                        </div>
                      </td>

                      {/* 6. 所需调配资源 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 text-slate-300 font-mono text-[10px]">
                        {item.resources}
                      </td>

                      {/* 7. 实施情况 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 text-slate-300">
                        {item.implementationStatus}
                      </td>

                      {/* 8. 实施结果 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-400 font-semibold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" />
                          {item.implementationResult}
                        </span>
                      </td>

                      {/* 9. 验证结果 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 text-emerald-400 font-mono text-[10px]">
                        {item.verificationResult}
                      </td>

                      {/* 10. 验证意见信息 */}
                      <td className="py-3 px-4 border-r border-slate-800/60 text-slate-300">
                        {item.verificationOpinion}
                      </td>

                      {/* 11. 创建时间 */}
                      <td className="py-3 px-3 border-r border-slate-800/60 font-mono text-slate-400 whitespace-nowrap">
                        {item.createdAt}
                      </td>

                      {/* 12. 操作 */}
                      <td className="py-3 px-4 text-center sticky right-0 bg-slate-900 group-hover:bg-slate-800/90 border-l border-slate-800 shadow-l whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          {/* 文档下载 / 文档下载(无文档) */}
                          {item.hasDocument ? (
                            <button
                              onClick={() => setSelectedDocItem(item)}
                              className="px-2 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 hover:text-cyan-200 transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                              title="查看并下载附件文档"
                            >
                              <Download className="w-3 h-3" />
                              文档下载
                            </button>
                          ) : (
                            <span className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-600 font-mono cursor-not-allowed">
                              文档下载(无文档)
                            </span>
                          )}

                          {/* 查看详情 */}
                          <button
                            onClick={() => {
                              setSelectedDetailItem(item);
                            }}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                          >
                            <Eye className="w-3 h-3 text-cyan-400" />
                            查看详情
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

        {/* High-Precision Pagination Toolbar strictly adhering to 10 items/page */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span>
              共 <strong className="text-cyan-400 font-bold">{filteredItems.length}</strong> 条记录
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
            {/* Page Buttons */}
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="上一页"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 rounded font-mono font-semibold transition-colors ${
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
                className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="下一页"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Jump to Page */}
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

      {/* Modal 1: Document Download & Preview Modal */}
      {selectedDocItem && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded bg-cyan-950 border border-cyan-800 text-cyan-400">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">知识库技术文档预览与下载</h3>
                  <p className="text-[11px] text-slate-400 font-mono">{selectedDocItem.code}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDocItem(null)}
                className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                    <FileCode2 className="w-4 h-4 text-cyan-400" />
                    {selectedDocItem.docName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-800 text-purple-300 font-mono text-[10px]">
                    {selectedDocItem.docSecurity || 'L3-内部保密'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-400 text-[11px] font-mono pt-1">
                  <div>文件大小: <strong className="text-slate-200">{selectedDocItem.docSize}</strong></div>
                  <div>提单部门: <strong className="text-slate-200">{selectedDocItem.applicantDept}</strong></div>
                  <div>提单工程师: <strong className="text-slate-200">{selectedDocItem.applicant}</strong></div>
                  <div>创建日期: <strong className="text-slate-200">{selectedDocItem.createdAt}</strong></div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-slate-200 block">文档目录与摘要说明</span>
                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-slate-300 leading-relaxed font-sans">
                  {selectedDocItem.description}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/60 text-cyan-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  <span>已完成安全水纹与 DLP 签名解密校验</span>
                </div>
                <span className="font-mono text-[10px]">下载计数: 48 次</span>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-2">
              <button
                onClick={() => setSelectedDocItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                关闭预览
              </button>
              <button
                onClick={() => handleDownloadDoc(selectedDocItem)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-cyan-900/50"
              >
                <Download className="w-4 h-4" />
                立即安全下载 PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Knowledge Base 查看详情 Modal matching screenshot image_254d30b3.png */}
      {selectedDetailItem && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>查看详情</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-300">
                  {selectedDetailItem.code}
                </span>
              </h2>
              <button
                onClick={() => setSelectedDetailItem(null)}
                className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Grid matching image_254d30b3.png */}
            <div className="p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {/* Row 1: 内容, 变更影响, 所需调配资源, 验证结果 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">内容:</span>
                  <span className="text-slate-100 font-medium leading-relaxed">{selectedDetailItem.title}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">变更影响:</span>
                  <span className="text-slate-200 leading-relaxed">{selectedDetailItem.impact}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">所需调配资源:</span>
                  <span className="text-slate-200 font-mono text-[11px]">{selectedDetailItem.resources}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">验证结果:</span>
                  <span className="text-emerald-400 font-mono text-[11px] font-semibold">{selectedDetailItem.verificationResult}</span>
                </div>
              </div>

              {/* Row 2: 实施情况, 实施结果, 创建时间 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">实施情况:</span>
                  <span className="text-slate-200 leading-relaxed">{selectedDetailItem.implementationStatus}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">实施结果:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold text-[11px]">
                    {selectedDetailItem.implementationResult}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold shrink-0">创建时间:</span>
                  <span className="text-slate-300 font-mono">{selectedDetailItem.createdAt}</span>
                </div>
              </div>

              {/* Row 3: 验证意见信息 */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2">
                <span className="text-cyan-400 font-bold shrink-0">验证意见信息:</span>
                <span className="text-slate-200 leading-relaxed">{selectedDetailItem.verificationOpinion}</span>
              </div>

              {/* Row 4: 是否有用 (Dropdown) */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <label className="text-cyan-400 font-bold block">是否有用:</label>
                <select
                  value={usefulnessChoice}
                  onChange={(e) => setUsefulnessChoice(e.target.value)}
                  className="w-full sm:w-72 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="">请选择验证结果</option>
                  <option value="是有用">是有用</option>
                  <option value="非常有帮助">非常有帮助</option>
                  <option value="基本符合需求">基本符合需求</option>
                  <option value="需要补充优化">需要补充优化</option>
                  <option value="否">否</option>
                </select>
              </div>

              {/* Row 5: 知识反馈 (Textarea) */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <label className="text-cyan-400 font-bold block">知识反馈:</label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="请输入知识反馈..."
                  rows={3}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 resize-none font-sans"
                />
              </div>
            </div>

            {/* Modal Footer matching screenshot: 取消 / 确认 */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-2.5">
              <button
                onClick={() => {
                  setSelectedDetailItem(null);
                  setUsefulnessChoice('');
                  setFeedbackText('');
                }}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={() => {
                  alert(`知识反馈提交成功！\n评估条目: ${selectedDetailItem.title}\n验证结论: ${usefulnessChoice || '未选择'}\n反馈意见: ${feedbackText || '无'}`);
                  setSelectedDetailItem(null);
                  setUsefulnessChoice('');
                  setFeedbackText('');
                }}
                className="px-5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm shadow-cyan-900/50 transition-colors cursor-pointer"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
