import React, { useMemo, useState } from 'react';
import { 
  ClipboardList, Plus, Search, Filter, Clock, CheckCircle2, 
  Trash2, Eye, AlertTriangle, X, ChevronLeft, ChevronRight, Check
} from 'lucide-react';
import { WorkOrder } from '../../types';

import {
  INITIAL_MY_WORK_ORDERS,
  calcMyWorkOrderSummary,
  type ExtendedWorkOrderItem,
} from '../../data/myWorkOrders';

interface MyWorkOrdersViewProps {
  workOrders?: WorkOrder[];
  onOpenOrderDetail?: (order: WorkOrder) => void;
  onCreateWorkOrder?: () => void;
}

export const MyWorkOrdersView: React.FC<MyWorkOrdersViewProps> = ({
  onCreateWorkOrder: externalCreateOrder,
}) => {
  const [ordersList, setOrdersList] = useState<ExtendedWorkOrderItem[]>(INITIAL_MY_WORK_ORDERS);

  // Search & Filter state variables matching screenshot image_fe108e82.png:
  // 请输入工单名称, 全部优先级, 全部工单状态, 搜索, 新建
  const [titleSearch, setTitleSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination states (Per user prompt discipline: 每页显示10条数据)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [jumpPageInput, setJumpPageInput] = useState<string>('1');

  // Interactive Modals
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<ExtendedWorkOrderItem | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<ExtendedWorkOrderItem | null>(null);
  const [detailActiveTab, setDetailActiveTab] = useState<'process' | 'form'>('process');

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

  // 状态汇总条：全部由筛选后的工单列表实时计算，搜索与筛选变化时联动
  const orderSummary = useMemo(() => calcMyWorkOrderSummary(filteredOrders), [filteredOrders]);
  const currentPageItems = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(validPage);
    setJumpPageInput(String(validPage));
  };

  const confirmDeleteOrder = () => {
    if (deletingOrder) {
      setOrdersList((prev) => prev.filter((o) => o.id !== deletingOrder.id));
      setDeletingOrder(null);
      alert(`已成功撤销删除工单 ${deletingOrder.id}！`);
    }
  };

  const getPriorityBadgeClass = (p: ExtendedWorkOrderItem['priority']) => {
    switch (p) {
      case '高':
        return 'text-rose-400 font-bold';
      case '中':
        return 'text-amber-400 font-bold';
      case '低':
        return 'text-emerald-400 font-bold';
    }
  };

  const getStatusBadgeClass = (st: ExtendedWorkOrderItem['status']) => {
    switch (st) {
      case '待分析':
        return 'text-cyan-400 font-bold';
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
      {/* Main Section Card: 我的工单 */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        {/* Title Header with "+ 新建" button matching image_fe108e82.png */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4.5 h-4.5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100 font-sans">我的工单列表</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
              全息基础设施运维工单 · 每页 10 条数据
            </span>
          </div>

          <button
            onClick={() => {
              if (externalCreateOrder) externalCreateOrder();
              else alert('已唤起新建工单表单！');
            }}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-sans transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>新建</span>
          </button>
        </div>

        {/* 状态汇总条：数字全部由筛选后的工单列表实时计算，搜索与筛选变化时联动 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: '工单总数', value: orderSummary.total, cls: 'text-slate-100' },
            { label: '待分析', value: orderSummary.pendingAnalysis, cls: 'text-cyan-400' },
            { label: '待审批', value: orderSummary.pendingApproval, cls: 'text-amber-400' },
            { label: '待实施', value: orderSummary.pendingImplement, cls: 'text-yellow-300' },
            { label: '待验证', value: orderSummary.pendingVerify, cls: 'text-blue-400' },
            { label: '已完成', value: orderSummary.done, cls: 'text-emerald-400' },
            { label: '高优先级', value: orderSummary.highPriority, cls: 'text-rose-400' },
            { label: '待处理', value: orderSummary.pending, cls: 'text-orange-400' },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2.5 text-center">
              <div className={`text-xl font-bold font-mono ${item.cls}`}>{item.value}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Toolbar matching screenshot image_fe108e82.png:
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

        {/* Data Table matching exact columns from image_fe108e82.png */}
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
                    暂无符合条件的工单记录
                  </td>
                </tr>
              ) : (
                currentPageItems.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-950/80 transition-colors group cursor-pointer"
                      onClick={() => setSelectedOrderDetail(item)}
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

                      {/* 10. 操作: 查看详情, 删除 (Matching image_fe108e82.png) */}
                      <td className="py-3 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderDetail(item);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium hover:underline"
                          >
                            查看详情
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingOrder(item);
                            }}
                            className="text-cyan-400 hover:text-rose-400 text-[11px] font-medium hover:underline"
                          >
                            删除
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

        {/* Pagination Bar (Matching prompt constraint: 每页显示10条数据) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400">
          <span>
            显示第 {(currentPage - 1) * pageSize + 1} 至 {Math.min(currentPage * pageSize, filteredOrders.length)} 条，共 {filteredOrders.length} 条工单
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

      {/* Modal 1: Work Order Detail Modal */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100 font-sans">
                  工单全息明细卡片 ({selectedOrderDetail.id})
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderDetail(null)}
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
                  <span className="font-bold text-slate-100 font-sans">{selectedOrderDetail.applicant}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">提单部门:</span>
                  <span className="text-slate-200 font-sans">{selectedOrderDetail.dept}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">提单时间:</span>
                  <span className="text-slate-300 text-[11px]">{selectedOrderDetail.createTime}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">完成时间:</span>
                  <span className="text-slate-300 text-[11px]">{selectedOrderDetail.finishTime || '处置中'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">当前受理人:</span>
                  <span className="font-bold text-emerald-400 font-sans">{selectedOrderDetail.assignee}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-sans">当前状态:</span>
                  <span className={`font-bold font-sans ${getStatusBadgeClass(selectedOrderDetail.status)}`}>
                    {selectedOrderDetail.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-500 block font-sans text-[11px]">工单描述:</span>
                <p className="text-slate-200 font-sans text-xs mt-0.5 leading-relaxed font-medium">
                  {selectedOrderDetail.description}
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
                    {selectedOrderDetail.timelineNodes.map((node, nIdx) => {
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

                          {nIdx < selectedOrderDetail.timelineNodes.length - 1 && (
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
                    {selectedOrderDetail.formAudits.map((audit, aIdx) => (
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
                onClick={() => setSelectedOrderDetail(null)}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-sans transition-colors"
              >
                关闭详情
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Order Modal */}
      {deletingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <h3 className="text-base font-bold text-slate-100 font-sans">
                  确认删除撤销工单
                </h3>
              </div>
              <button
                onClick={() => setDeletingOrder(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-sans text-xs">
              <p className="text-slate-300">
                确定要彻底删除撤销以下工单吗？该操作不可逆：
              </p>

              <div className="p-3 rounded-xl bg-slate-950 border border-rose-500/20 font-mono space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">工单编号:</span>
                  <span className="text-cyan-400 font-bold">{deletingOrder.id} ({deletingOrder.code})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">工单标题:</span>
                  <span className="text-slate-200 font-bold font-sans truncate max-w-[200px]">{deletingOrder.title}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setDeletingOrder(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors font-sans"
              >
                取消
              </button>
              <button
                onClick={confirmDeleteOrder}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors font-sans flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>确认删除</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
