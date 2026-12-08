import React, { useState } from 'react';
import { 
  ClipboardList, Search, Filter, Clock, CheckCircle2, 
  XCircle, AlertTriangle, Eye, Check, X, ChevronLeft, ChevronRight,
  FileSearch, UserCheck, Wrench, ShieldCheck, Play, Calendar
} from 'lucide-react';
import { PENDING_WORK_ORDERS, calcPendingWorkOrderSummary, type PendingWorkOrderItem } from '../../data/pendingWorkOrders';
import { WorkOrder } from '../../types';

interface WorkOrderApprovalViewProps {
  workOrders?: WorkOrder[];
  pageTitle?: string;
  subTitle?: string;
  onOpenOrderDetail?: (order: WorkOrder) => void;
  onApproveOrder?: (id: string, comment: string) => void;
  onRejectOrder?: (id: string, comment: string) => void;
}

export const WorkOrderApprovalView: React.FC<WorkOrderApprovalViewProps> = ({
  pageTitle = '待办工单处理列表',
  subTitle = '流转响应控制台 · 每页 10 条数据',
}) => {
  const [ordersList, setOrdersList] = useState<PendingWorkOrderItem[]>(PENDING_WORK_ORDERS);

  // Search & Filter state variables matching screenshot image_08348aec.png:
  // 请输入工单名称, 全部优先级, 全部工单状态, 搜索
  const [titleSearch, setTitleSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination states (Per user prompt discipline: 每页显示10条数据)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [jumpPageInput, setJumpPageInput] = useState<string>('1');

  // Interactive Stage Modals
  const [analyzingOrder, setAnalyzingOrder] = useState<PendingWorkOrderItem | null>(null);
  const [approvingOrder, setApprovingOrder] = useState<PendingWorkOrderItem | null>(null);
  const [implementingOrder, setImplementingOrder] = useState<PendingWorkOrderItem | null>(null);
  const [verifyingOrder, setVerifyingOrder] = useState<PendingWorkOrderItem | null>(null);
  const [viewingOrderDetail, setViewingOrderDetail] = useState<PendingWorkOrderItem | null>(null);

  // Modal Input Form States matching screenshots image_45427fc5, image_acc21362, image_fdf82cb3, image_e31f0b0b
  // 1. 工单分析 Form States
  const [formImplementer, setFormImplementer] = useState('李建');
  const [formVerifier, setFormVerifier] = useState('赵振华');
  const [formPlanStartTime, setFormPlanStartTime] = useState('2026/11/06 10:00');
  const [formPlanEndTime, setFormPlanEndTime] = useState('2026/11/06 12:00');
  const [formAnalysisText, setFormAnalysisText] = useState('经示波器与反射仪测算，驻波比失配系接头防潮圈老化，建议更换低损同轴接头。');

  // 2. 工单审批 Form States
  const [formApprovalText, setFormApprovalText] = useState('经评估硬件故障影响范围可控，备件充足，批准派发施工人员现场抢修。');

  // 3. 工单实施 Form States
  const [formActualStartTime, setFormActualStartTime] = useState('2026/11/06 10:15');
  const [formActualEndTime, setFormActualEndTime] = useState('2026/11/06 11:30');
  const [formImplResult, setFormImplResult] = useState('实施成功');
  const [formImplText, setFormImplText] = useState('完成硬件模块热插拔与射频线缆更换，各项硬件绿灯指示正常。');

  // 4. 工单验证 Form States
  const [formVerifyResult, setFormVerifyResult] = useState('验证通过');
  const [formVerifyText, setFormVerifyText] = useState('对捕获率和响应延时进行 24h 连续复测，各项 SLA 指标完全恢复最优水平。');

  // Detail Modal Tab
  const [detailActiveTab, setDetailActiveTab] = useState<'process' | 'form'>('process');

  // Open Handlers
  const handleOpenAnalyze = (item: PendingWorkOrderItem) => {
    setAnalyzingOrder(item);
    setFormImplementer(item.implementer || '李建');
    setFormVerifier(item.verifier || '张帆');
    setFormPlanStartTime(item.planStartTime || '2026/11/06 10:00');
    setFormPlanEndTime(item.planEndTime || '2026/11/06 12:00');
    setFormAnalysisText(item.analysisText || '经测量示波器回波损耗，初步定性为同轴馈线防潮老化，建议现场排查更换。');
  };

  const handleOpenApprove = (item: PendingWorkOrderItem) => {
    setApprovingOrder(item);
    setFormApprovalText(item.approvalText || '经评估变更方案合规，符合双人复核安全要求，准予下发实施。');
  };

  const handleOpenImplement = (item: PendingWorkOrderItem) => {
    setImplementingOrder(item);
    setFormActualStartTime(item.actualStartTime || '2026/11/06 10:00');
    setFormActualEndTime(item.actualEndTime || '2026/11/06 11:30');
    setFormImplResult(item.implResult || '实施成功');
    setFormImplText(item.implText || '已完成现场热插拔与线缆紧固，系统负载响应恢复正常。');
  };

  const handleOpenVerify = (item: PendingWorkOrderItem) => {
    setVerifyingOrder(item);
    setFormVerifyResult(item.verifyResult || '验证通过');
    setFormVerifyText(item.verifyText || '经 24h 持续监控压测，各项指标完全符合上线标准。');
  };

  // Filter Logic
  const filteredOrders = ordersList.filter((item) => {
    const matchesTitle = item.title.toLowerCase().includes(titleSearch.toLowerCase()) || 
                         item.code.toLowerCase().includes(titleSearch.toLowerCase()) ||
                         item.id.toLowerCase().includes(titleSearch.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesTitle && matchesPriority && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const pendingSummary = calcPendingWorkOrderSummary(filteredOrders);
  const currentPageItems = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(validPage);
    setJumpPageInput(String(validPage));
  };

  // Stage Action Confirmations
  const confirmAnalysis = () => {
    if (analyzingOrder) {
      setOrdersList((prev) =>
        prev.map((o) => (o.id === analyzingOrder.id ? { 
          ...o, 
          status: '待审批', 
          implementer: formImplementer,
          verifier: formVerifier,
          planStartTime: formPlanStartTime,
          planEndTime: formPlanEndTime,
          analysisText: formAnalysisText,
          lastUpdateTime: new Date().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/') 
        } : o))
      );
      setAnalyzingOrder(null);
      alert(`工单 ${analyzingOrder.id} 故障分析已提交并流转至「待审批」阶段！`);
    }
  };

  const confirmApproval = (isApproved: boolean) => {
    if (approvingOrder) {
      if (isApproved) {
        setOrdersList((prev) =>
          prev.map((o) => (o.id === approvingOrder.id ? { 
            ...o, 
            status: '待实施', 
            approvalText: formApprovalText,
            lastUpdateTime: new Date().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/') 
          } : o))
        );
        alert(`工单 ${approvingOrder.id} 审批通过！已成功推进至「待实施」阶段。`);
      } else {
        setOrdersList((prev) => prev.filter((o) => o.id !== approvingOrder.id));
        alert(`工单 ${approvingOrder.id} 已成功驳回并退单关闭。`);
      }
      setApprovingOrder(null);
    }
  };

  const confirmImplementation = () => {
    if (implementingOrder) {
      setOrdersList((prev) =>
        prev.map((o) => (o.id === implementingOrder.id ? { 
          ...o, 
          status: '待验证', 
          actualStartTime: formActualStartTime,
          actualEndTime: formActualEndTime,
          implResult: formImplResult,
          implText: formImplText,
          lastUpdateTime: new Date().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/') 
        } : o))
      );
      setImplementingOrder(null);
      alert(`工单 ${implementingOrder.id} 现场实施完成！已提请进行「待验证」终验。`);
    }
  };

  const confirmVerification = (isPassed: boolean) => {
    if (verifyingOrder) {
      if (isPassed) {
        setOrdersList((prev) =>
          prev.map((o) => (o.id === verifyingOrder.id ? { 
            ...o, 
            status: '已完成', 
            verifyResult: formVerifyResult,
            verifyText: formVerifyText,
            lastUpdateTime: new Date().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/') 
          } : o))
        );
        alert(`工单 ${verifyingOrder.id} 终验通过！工单闭环归档成功。`);
      } else {
        setOrdersList((prev) =>
          prev.map((o) => (o.id === verifyingOrder.id ? { 
            ...o, 
            status: '待实施', 
            verifyResult: '验证不通过',
            lastUpdateTime: new Date().toISOString().replace('T', ' ').slice(0, 19).replace(/-/g, '/') 
          } : o))
        );
        alert(`工单 ${verifyingOrder.id} 终验不合格，已退回整改实施阶段。`);
      }
      setVerifyingOrder(null);
    }
  };

  const getPriorityBadgeClass = (p: PendingWorkOrderItem['priority']) => {
    switch (p) {
      case '高':
        return 'text-rose-400 font-bold';
      case '中':
        return 'text-amber-400 font-bold';
      case '低':
        return 'text-emerald-400 font-bold';
    }
  };

  const getStatusBadgeClass = (st: PendingWorkOrderItem['status']) => {
    switch (st) {
      case '待分析':
        return 'text-cyan-400 font-bold animate-pulse';
      case '待审批':
        return 'text-amber-400 font-bold';
      case '待实施':
        return 'text-yellow-300 font-bold';
      case '待验证':
        return 'text-blue-400 font-bold';
      case '已完成':
        return 'text-emerald-400 font-bold';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">待办工单总数</span>
            <div className="text-2xl font-black text-slate-100 mt-1">
              {pendingSummary.total} <span className="text-xs font-normal text-slate-400">单</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">待分析 / 待审批</span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {pendingSummary.pendingReview} <span className="text-xs font-normal text-slate-400">单</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <FileSearch className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">待现场实施工单</span>
            <div className="text-2xl font-black text-yellow-300 mt-1">
              {pendingSummary.pendingImplement} <span className="text-xs font-normal text-slate-400">单</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-300">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-slate-400 font-sans text-xs block">待验收验证工单</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {pendingSummary.pendingVerify} <span className="text-xs font-normal text-slate-400">单</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Section Card: 待办工单 */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        {/* Title Header matching image_08348aec.png & image_a27149e8.png */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4.5 h-4.5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100 font-sans">{pageTitle}</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
              {subTitle}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            多角色分工履约 · 动态支持分析/审批/实施/验证
          </span>
        </div>

        {/* Filter Toolbar matching screenshot image_08348aec.png:
            请输入工单名称, 全部优先级, 全部工单状态, 搜索 */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center gap-3 text-xs font-mono">
          {/* Input 1: 请输入工单名称 */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="请输入工单名称 / 编号"
              value={titleSearch}
              onChange={(e) => {
                setTitleSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-52 font-sans"
            />
          </div>

          {/* Dropdown 1: 全部优先级 */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
          >
            <option value="all">全部优先级</option>
            <option value="高">高</option>
            <option value="中">中</option>
            <option value="低">低</option>
          </select>

          {/* Dropdown 2: 全部工单状态 */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
          >
            <option value="all">全部工单状态</option>
            <option value="待分析">待分析</option>
            <option value="待审批">待审批</option>
            <option value="待实施">待实施</option>
            <option value="待验证">待验证</option>
            <option value="已完成">已完成</option>
          </select>

          {/* Search Button */}
          <button
            onClick={() => setCurrentPage(1)}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-sans transition-colors"
          >
            搜索
          </button>
        </div>

        {/* Data Table matching exact columns from image_08348aec.png */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="py-3 px-3 text-center w-12">编号</th>
                <th className="py-3 px-3">编号</th>
                <th className="py-3 px-3 text-center font-sans">状态</th>
                <th className="py-3 px-3 text-center font-sans">优先级</th>
                <th className="py-3 px-3 font-sans">当前受理人</th>
                <th className="py-3 px-3 font-sans">提单人</th>
                <th className="py-3 px-3">提单时间</th>
                <th className="py-3 px-3">最后修改时间</th>
                <th className="py-3 px-3 font-sans">描述</th>
                <th className="py-3 px-3 text-right font-sans">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {currentPageItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 font-sans">
                    暂无待办工单处理记录
                  </td>
                </tr>
              ) : (
                currentPageItems.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-950/80 transition-colors group cursor-pointer"
                      onClick={() => setViewingOrderDetail(item)}
                    >
                      {/* 1. 序号编号 */}
                      <td className="py-3 px-3 text-center text-slate-500 font-mono">
                        {globalIdx}
                      </td>

                      {/* 2. 工单编号 code */}
                      <td className="py-3 px-3 font-bold text-cyan-400 font-mono">
                        {item.code}
                      </td>

                      {/* 3. 状态 */}
                      <td className="py-3 px-3 text-center font-sans">
                        <span className={`text-[11px] inline-block ${getStatusBadgeClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>

                      {/* 4. 优先级 */}
                      <td className="py-3 px-3 text-center font-sans">
                        <span className={`text-[11px] inline-block ${getPriorityBadgeClass(item.priority)}`}>
                          {item.priority}
                        </span>
                      </td>

                      {/* 5. 当前受理人 (Diverse engineers) */}
                      <td className="py-3 px-3 text-slate-200 font-sans font-medium">
                        {item.assignee}
                      </td>

                      {/* 6. 提单人 (Diverse applicants) */}
                      <td className="py-3 px-3 text-slate-300 font-sans">
                        {item.applicant}
                      </td>

                      {/* 7. 提单时间 */}
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {item.createTime}
                      </td>

                      {/* 8. 最后修改时间 */}
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                        {item.lastUpdateTime}
                      </td>

                      {/* 9. 描述 */}
                      <td className="py-3 px-3 text-slate-300 font-sans max-w-xs">
                        <div className="truncate" title={item.description}>
                          {item.description}
                        </div>
                      </td>

                      {/* 10. 操作: Stage action buttons + 查看详情 */}
                      <td className="py-3 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-3">
                          {item.status === '待分析' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenAnalyze(item);
                              }}
                              className="text-cyan-400 hover:text-cyan-300 text-[11px] font-bold hover:underline"
                            >
                              分析
                            </button>
                          )}

                          {item.status === '待审批' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenApprove(item);
                              }}
                              className="text-cyan-400 hover:text-amber-300 text-[11px] font-bold hover:underline"
                            >
                              审批
                            </button>
                          )}

                          {item.status === '待实施' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenImplement(item);
                              }}
                              className="text-cyan-400 hover:text-yellow-300 text-[11px] font-bold hover:underline"
                            >
                              实施
                            </button>
                          )}

                          {item.status === '待验证' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenVerify(item);
                              }}
                              className="text-cyan-400 hover:text-blue-300 text-[11px] font-bold hover:underline"
                            >
                              验证
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewingOrderDetail(item);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium hover:underline"
                          >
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

        {/* Pagination Bar (Matching prompt discipline: 每页显示10条数据) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400">
          <span>
            显示第 {(currentPage - 1) * pageSize + 1} 至 {Math.min(currentPage * pageSize, filteredOrders.length)} 条，共 {filteredOrders.length} 条待办工单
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

      {/* ------------------------------------------------------------- */}
      {/* Modal 1: 「工单分析」Modal matching screenshot image_45427fc5.png */}
      {/* ------------------------------------------------------------- */}
      {analyzingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Header: 工单分析 | X */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 font-sans">
                工单分析
              </h3>
              <button
                onClick={() => setAnalyzingOrder(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Basic Info Block (Matching image_45427fc5.png) */}
            <div className="space-y-2.5 font-sans text-xs">
              <div className="grid grid-cols-2 gap-y-2 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-400 font-sans">工单优先级: </span>
                  <span className={getPriorityBadgeClass(analyzingOrder.priority)}>{analyzingOrder.priority}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">提单人: </span>
                  <span className="text-slate-100 font-bold font-sans">{analyzingOrder.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">创建时间: </span>
                  <span className="text-slate-300">{analyzingOrder.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">修改时间: </span>
                  <span className="text-slate-300">{analyzingOrder.lastUpdateTime}</span>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-slate-400 font-sans">描述: </span>
                <span className="text-slate-200 font-sans font-medium">{analyzingOrder.description}</span>
              </div>
            </div>

            {/* Divider Line */}
            <div className="border-t border-slate-800" />

            {/* Section 2: Form Inputs Area (Matching image_45427fc5.png) */}
            <div className="space-y-4 font-sans text-xs">
              {/* Row 1: *实施人, *验证人 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>实施人:
                  </label>
                  <select
                    value={formImplementer}
                    onChange={(e) => setFormImplementer(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
                  >
                    <option value="李建">李建</option>
                    <option value="张帆">张帆</option>
                    <option value="王强">王强</option>
                    <option value="赵勇">赵勇</option>
                    <option value="严亮">严亮</option>
                    <option value="陈晨">陈晨</option>
                    <option value="许峰">许峰</option>
                    <option value="钱国栋">钱国栋</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>验证人:
                  </label>
                  <select
                    value={formVerifier}
                    onChange={(e) => setFormVerifier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
                  >
                    <option value="赵振华">赵振华</option>
                    <option value="程总工">程总工</option>
                    <option value="李明远">李明远</option>
                    <option value="王海峰">王海峰</option>
                    <option value="顾亚军">顾亚军</option>
                    <option value="刘芳">刘芳</option>
                    <option value="彭雷">彭雷</option>
                  </select>
                </div>
              </div>

              {/* Row 2: *计划开始时间, *计划结束时间 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>计划开始时间:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formPlanStartTime}
                      onChange={(e) => setFormPlanStartTime(e.target.value)}
                      placeholder="请选择开始时间"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                    <Calendar className="w-4 h-4 absolute right-3 top-2.5 text-slate-500 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>计划结束时间:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formPlanEndTime}
                      onChange={(e) => setFormPlanEndTime(e.target.value)}
                      placeholder="选择计划结束时间"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                    <Calendar className="w-4 h-4 absolute right-3 top-2.5 text-slate-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Row 3: *分析描述 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  <span className="text-rose-500 mr-1">*</span>分析描述:
                </label>
                <textarea
                  rows={4}
                  value={formAnalysisText}
                  onChange={(e) => setFormAnalysisText(e.target.value)}
                  placeholder="请输入分析描述"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans text-xs leading-relaxed"
                />
              </div>
            </div>

            {/* Footer Buttons: [ 取消 ] [ 提交 ] matching image_45427fc5.png */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setAnalyzingOrder(null)}
                className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors font-sans"
              >
                取消
              </button>
              <button
                onClick={confirmAnalysis}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors font-sans"
              >
                提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* Modal 2: 「工单审批」Modal matching screenshot image_acc21362.png */}
      {/* ------------------------------------------------------------- */}
      {approvingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Header: 工单审批 | X */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 font-sans">
                工单审批
              </h3>
              <button
                onClick={() => setApprovingOrder(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Basic Info & Analysis Summary Block (Matching image_acc21362.png) */}
            <div className="space-y-2.5 font-sans text-xs">
              <div className="grid grid-cols-2 gap-y-2 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-400 font-sans">工单优先级: </span>
                  <span className={getPriorityBadgeClass(approvingOrder.priority)}>{approvingOrder.priority}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">提单人: </span>
                  <span className="text-slate-100 font-bold font-sans">{approvingOrder.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">创建时间: </span>
                  <span className="text-slate-300">{approvingOrder.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">修改时间: </span>
                  <span className="text-slate-300">{approvingOrder.lastUpdateTime}</span>
                </div>
              </div>

              <div className="pt-1">
                <span className="text-slate-400 font-sans">描述: </span>
                <span className="text-slate-200 font-sans font-medium">{approvingOrder.description}</span>
              </div>

              <div className="grid grid-cols-2 gap-y-2 text-slate-300 pt-1 font-sans">
                <div>
                  <span className="text-slate-400">实施人: </span>
                  <span className="text-cyan-300 font-bold">{approvingOrder.implementer || '李建'}</span>
                </div>
                <div>
                  <span className="text-slate-400">验证人: </span>
                  <span className="text-emerald-300 font-bold">{approvingOrder.verifier || '赵振华'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">计划开始时间: </span>
                  <span className="text-slate-300 font-mono">{approvingOrder.planStartTime || '2026/11/06 13:00'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">计划结束时间: </span>
                  <span className="text-slate-300 font-mono">{approvingOrder.planEndTime || '2026/11/06 15:00'}</span>
                </div>
              </div>

              <div className="pt-1">
                <span className="text-slate-400">分析描述: </span>
                <span className="text-slate-300 leading-relaxed">
                  {approvingOrder.analysisText || '故障分析完成，硬件影响可控。'}
                </span>
              </div>
            </div>

            {/* Form Inputs Area: *审批原因 (Matching image_acc21362.png) */}
            <div className="space-y-2 font-sans text-xs pt-2 border-t border-slate-800">
              <label className="block text-slate-300 font-medium">
                <span className="text-rose-500 mr-1">*</span>审批原因:
              </label>
              <textarea
                rows={4}
                value={formApprovalText}
                onChange={(e) => setFormApprovalText(e.target.value)}
                placeholder="请输入变更影响描述"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans text-xs leading-relaxed"
              />
            </div>

            {/* Footer Buttons: [ 驳回 ] [ 通过 ] matching image_acc21362.png */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => confirmApproval(false)}
                className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-rose-300 text-xs font-bold transition-colors font-sans border border-slate-700"
              >
                驳回
              </button>
              <button
                onClick={() => confirmApproval(true)}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors font-sans"
              >
                通过
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* Modal 3: 「工单实施」Modal matching screenshot image_fdf82cb3.png */}
      {/* ------------------------------------------------------------- */}
      {implementingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Header: 工单实施 | X */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 font-sans">
                工单实施
              </h3>
              <button
                onClick={() => setImplementingOrder(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: 工单信息 (Matching image_fdf82cb3.png) */}
            <div className="space-y-2 font-sans text-xs">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                工单信息
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-400 font-sans">工单优先级: </span>
                  <span className={getPriorityBadgeClass(implementingOrder.priority)}>{implementingOrder.priority}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">提单人: </span>
                  <span className="text-slate-100 font-bold font-sans">{implementingOrder.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">创建时间: </span>
                  <span className="text-slate-300">{implementingOrder.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">修改时间: </span>
                  <span className="text-slate-300">{implementingOrder.lastUpdateTime}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">描述: </span>
                <span className="text-slate-200 font-medium">{implementingOrder.description}</span>
              </div>
            </div>

            {/* Section 2: 工单分析 (Matching image_fdf82cb3.png) */}
            <div className="space-y-2 font-sans text-xs pt-1">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                工单分析
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-slate-300">
                <div>
                  <span className="text-slate-400">实施人: </span>
                  <span className="text-cyan-300 font-bold">{implementingOrder.implementer || '李建'}</span>
                </div>
                <div>
                  <span className="text-slate-400">验证人: </span>
                  <span className="text-emerald-300 font-bold">{implementingOrder.verifier || '赵振华'}</span>
                </div>
                <div>
                  <span className="text-slate-400">计划开始时间: </span>
                  <span className="text-slate-300 font-mono">{implementingOrder.planStartTime || '2026/11/06 09:30'}</span>
                </div>
                <div>
                  <span className="text-slate-400">计划结束时间: </span>
                  <span className="text-slate-300 font-mono">{implementingOrder.planEndTime || '2026/11/06 11:30'}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">分析描述: </span>
                <span className="text-slate-300">{implementingOrder.analysisText || '分析结论已确认。'}</span>
              </div>
            </div>

            {/* Section 3: 审批原因 (Matching image_fdf82cb3.png) */}
            <div className="space-y-2 font-sans text-xs pt-1">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                审批原因
              </div>
              <div>
                <span className="text-slate-400">审批原因: </span>
                <span className="text-slate-300">{implementingOrder.approvalText || '批准现场热插拔替换实施。'}</span>
              </div>
            </div>

            {/* Section 4: 实施 Form Inputs (Matching image_fdf82cb3.png) */}
            <div className="space-y-4 font-sans text-xs pt-1 border-t border-slate-800">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                实施
              </div>

              <div>
                <span className="text-slate-400">实施人: </span>
                <span className="text-slate-100 font-bold">{implementingOrder.implementer || '李建'}</span>
              </div>

              {/* *实际开始时间, *实际完成时间 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>实际开始时间:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formActualStartTime}
                      onChange={(e) => setFormActualStartTime(e.target.value)}
                      placeholder="请选择开始时间"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                    <Calendar className="w-4 h-4 absolute right-3 top-2.5 text-slate-500 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">
                    <span className="text-rose-500 mr-1">*</span>实际完成时间:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formActualEndTime}
                      onChange={(e) => setFormActualEndTime(e.target.value)}
                      placeholder="请选择完成时间"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-9 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                    <Calendar className="w-4 h-4 absolute right-3 top-2.5 text-slate-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* *实施结果 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  <span className="text-rose-500 mr-1">*</span>实施结果:
                </label>
                <select
                  value={formImplResult}
                  onChange={(e) => setFormImplResult(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
                >
                  <option value="实施成功">实施成功</option>
                  <option value="实施异常">实施异常</option>
                  <option value="部分完成">部分完成</option>
                </select>
              </div>

              {/* 实施说明 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  实施说明:
                </label>
                <textarea
                  rows={3}
                  value={formImplText}
                  onChange={(e) => setFormImplText(e.target.value)}
                  placeholder="请输入描述"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans text-xs leading-relaxed"
                />
              </div>
            </div>

            {/* Footer Buttons: [ 返回 ] [ 提交 ] matching image_fdf82cb3.png */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setImplementingOrder(null)}
                className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors font-sans"
              >
                返回
              </button>
              <button
                onClick={confirmImplementation}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors font-sans"
              >
                提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* Modal 4: 「工单验证」Modal matching screenshot image_e31f0b0b.png */}
      {/* ------------------------------------------------------------- */}
      {verifyingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Header: 工单验证 | X */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 font-sans">
                工单验证
              </h3>
              <button
                onClick={() => setVerifyingOrder(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: 工单信息 (Matching image_e31f0b0b.png) */}
            <div className="space-y-2 font-sans text-xs">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                工单信息
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-400 font-sans">工单优先级: </span>
                  <span className={getPriorityBadgeClass(verifyingOrder.priority)}>{verifyingOrder.priority}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">提单人: </span>
                  <span className="text-slate-100 font-bold font-sans">{verifyingOrder.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">创建时间: </span>
                  <span className="text-slate-300">{verifyingOrder.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans">修改时间: </span>
                  <span className="text-slate-300">{verifyingOrder.lastUpdateTime}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">描述: </span>
                <span className="text-slate-200 font-medium">{verifyingOrder.description}</span>
              </div>
            </div>

            {/* Section 2: 工单分析 (Matching image_e31f0b0b.png) */}
            <div className="space-y-2 font-sans text-xs pt-1">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                工单分析
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-slate-300">
                <div>
                  <span className="text-slate-400">实施人: </span>
                  <span className="text-cyan-300 font-bold">{verifyingOrder.implementer || '李建'}</span>
                </div>
                <div>
                  <span className="text-slate-400">验证人: </span>
                  <span className="text-emerald-300 font-bold">{verifyingOrder.verifier || '严亮'}</span>
                </div>
                <div>
                  <span className="text-slate-400">计划开始时间: </span>
                  <span className="text-slate-300 font-mono">{verifyingOrder.planStartTime || '2026/11/05 19:00'}</span>
                </div>
                <div>
                  <span className="text-slate-400">计划结束时间: </span>
                  <span className="text-slate-300 font-mono">{verifyingOrder.planEndTime || '2026/11/05 21:00'}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">分析描述: </span>
                <span className="text-slate-300">{verifyingOrder.analysisText || '分析描述测试。'}</span>
              </div>
            </div>

            {/* Section 3: 审批原因 (Matching image_e31f0b0b.png) */}
            <div className="space-y-2 font-sans text-xs pt-1">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                审批原因
              </div>
              <div>
                <span className="text-slate-400">审批原因: </span>
                <span className="text-slate-300">{verifyingOrder.approvalText || '批准进行试运行测试。'}</span>
              </div>
            </div>

            {/* Section 4: 实施 (Matching image_e31f0b0b.png) */}
            <div className="space-y-2 font-sans text-xs pt-1">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                实施
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-slate-300">
                <div>
                  <span className="text-slate-400">实施人: </span>
                  <span className="text-slate-100 font-bold">{verifyingOrder.implementer || '李建'}</span>
                </div>
                <div>
                  <span className="text-slate-400">实施结果: </span>
                  <span className="text-emerald-400 font-bold">{verifyingOrder.implResult || '实施成功'}</span>
                </div>
                <div>
                  <span className="text-slate-400">实际开始时间: </span>
                  <span className="text-slate-300 font-mono">{verifyingOrder.actualStartTime || '2026/11/05 19:00'}</span>
                </div>
                <div>
                  <span className="text-slate-400">实际完成时间: </span>
                  <span className="text-slate-300 font-mono">{verifyingOrder.actualEndTime || '2026/11/05 20:30'}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400">实施说明: </span>
                <span className="text-slate-300">{verifyingOrder.implText || '更新完成。'}</span>
              </div>
            </div>

            {/* Section 5: 工单验证 Form Inputs (Matching image_e31f0b0b.png) */}
            <div className="space-y-4 font-sans text-xs pt-1 border-t border-slate-800">
              <div className="text-xs font-bold text-cyan-400 border-b border-slate-800 pb-1">
                工单验证
              </div>

              <div>
                <span className="text-slate-400">验证人: </span>
                <span className="text-slate-100 font-bold">{verifyingOrder.verifier || '严亮'}</span>
              </div>

              {/* *验证结果 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  <span className="text-rose-500 mr-1">*</span>验证结果:
                </label>
                <select
                  value={formVerifyResult}
                  onChange={(e) => setFormVerifyResult(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
                >
                  <option value="验证通过">验证通过</option>
                  <option value="验证不通过">验证不通过</option>
                </select>
              </div>

              {/* 验证建议 */}
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  验证建议:
                </label>
                <textarea
                  rows={3}
                  value={formVerifyText}
                  onChange={(e) => setFormVerifyText(e.target.value)}
                  placeholder="验证建议"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans text-xs leading-relaxed"
                />
              </div>
            </div>

            {/* Footer Buttons: [ 返回 ] [ 提交 ] matching image_e31f0b0b.png */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setVerifyingOrder(null)}
                className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors font-sans"
              >
                返回
              </button>
              <button
                onClick={() => confirmVerification(formVerifyResult === '验证通过')}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors font-sans"
              >
                提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: 查看详情 Modal */}
      {viewingOrderDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100 font-sans">
                  工单全息明细卡片 ({viewingOrderDetail.id})
                </h3>
              </div>
              <button
                onClick={() => setViewingOrderDetail(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 工单信息 Header Bar */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-sans text-xs">
              <div className="text-xs font-bold text-cyan-400 tracking-wide uppercase font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                工单基础信息
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-slate-300 font-mono">
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">提单人:</span>
                  <span className="font-bold text-slate-100 font-sans">{viewingOrderDetail.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">提单部门:</span>
                  <span className="text-slate-200 font-sans">{viewingOrderDetail.dept}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">提单时间:</span>
                  <span className="text-slate-300 text-[11px]">{viewingOrderDetail.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">完成时间:</span>
                  <span className="text-slate-300 text-[11px]">{viewingOrderDetail.finishTime || '处置中'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">当前受理人:</span>
                  <span className="font-bold text-emerald-400 font-sans">{viewingOrderDetail.assignee}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">当前状态:</span>
                  <span className={`font-bold font-sans ${getStatusBadgeClass(viewingOrderDetail.status)}`}>
                    {viewingOrderDetail.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-500 block font-sans text-[11px]">工单描述:</span>
                <p className="text-slate-200 font-sans text-xs mt-0.5 leading-relaxed font-medium">
                  {viewingOrderDetail.description}
                </p>
              </div>
            </div>

            {/* Detail Tabs: 工单流程信息 (Tab 1) | 流程表单 (Tab 2) */}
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
                  工单流程信息
                </button>
                <button
                  onClick={() => setDetailActiveTab('form')}
                  className={`pb-2.5 text-xs font-bold font-sans transition-all relative ${
                    detailActiveTab === 'form'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  流程表单
                </button>
              </div>

              {/* Tab 1 Content: Flowchart */}
              {detailActiveTab === 'process' && (
                <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-6">
                  <div className="text-xs text-slate-400 font-sans">
                    工单工作流状态演进图（菱形节点表示节点阶段与执行责任人）
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-6 py-6 font-sans">
                    {viewingOrderDetail.timelineNodes.map((node, nIdx) => {
                      const isActive = node.status === 'active';
                      const isCompleted = node.status === 'completed';

                      return (
                        <div key={nIdx} className="flex items-center gap-4">
                          <div
                            className={`w-24 h-24 rotate-45 flex flex-col items-center justify-center transition-all shadow-lg border-2 ${
                              isCompleted
                                ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 border-cyan-400 text-white shadow-cyan-500/20'
                                : isActive
                                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 border-emerald-300 text-white shadow-emerald-500/30 scale-110 animate-pulse'
                                : 'bg-slate-900 border-slate-800 text-slate-500'
                            }`}
                          >
                            <div className="-rotate-45 text-center space-y-0.5 font-bold text-xs">
                              <div className="text-slate-100 text-[11px]">{node.stage}</div>
                              <div className="text-cyan-200 text-[10px] font-mono border-t border-cyan-400/40 pt-0.5">
                                {node.person}
                              </div>
                            </div>
                          </div>

                          {nIdx < viewingOrderDetail.timelineNodes.length - 1 && (
                            <div className="text-cyan-500/60 text-lg font-mono font-bold px-1">
                              ➔
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 2 Content: Audit Log */}
              {detailActiveTab === 'form' && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-sans text-xs">
                  <div className="divide-y divide-slate-800">
                    {viewingOrderDetail.formAudits.map((audit, aIdx) => (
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
                onClick={() => setViewingOrderDetail(null)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-sans transition-colors"
              >
                关闭详情
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
