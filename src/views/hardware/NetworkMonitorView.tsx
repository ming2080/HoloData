import React, { useMemo, useState } from 'react';
import { Network, ArrowUpRight, ArrowDownLeft, Search } from 'lucide-react';
import { NetworkDevice } from '../../types';
import {
  NETWORK_ROLE_FILTER_OPTIONS,
  NETWORK_ROLE_LABELS,
  NETWORK_STATUS_FILTER_OPTIONS,
  NETWORK_STATUS_LABELS,
  describeProtocolHealth,
  formatBandwidth,
  formatPacketLoss,
  summarizeNetworks,
  type NetworkRoleFilter,
  type NetworkStatusFilter,
} from '../../data/networkMonitor';
import { NetworkSummaryStrip } from '../../components/hardware/NetworkSummaryStrip';

interface NetworkMonitorViewProps {
  networks: NetworkDevice[];
}

const STATUS_BADGE_CLASS: Record<NetworkDevice['status'], string> = {
  normal: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  offline: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

export const NetworkMonitorView: React.FC<NetworkMonitorViewProps> = ({ networks }) => {
  const [selectedDevice, setSelectedDevice] = useState<string>(networks[0]?.id || 'NET-01');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<NetworkRoleFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<NetworkStatusFilter>('ALL');

  const filteredNetworks = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return networks.filter((net) => {
      if (roleFilter !== 'ALL' && net.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && net.status !== statusFilter) return false;
      if (!keyword) return true;
      return [net.id, net.name, net.model, net.managementIp, NETWORK_ROLE_LABELS[net.role]]
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [networks, searchTerm, roleFilter, statusFilter]);

  const summary = useMemo(() => summarizeNetworks(filteredNetworks), [filteredNetworks]);
  const activeDevice =
    filteredNetworks.find((n) => n.id === selectedDevice) || filteredNetworks[0];
  const protocolHealth = activeDevice ? describeProtocolHealth(activeDevice) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>网络设备与 400G RoCE Fabric 监控</span>
            <span className="text-xs font-normal text-slate-400">· 无损网络拓扑</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            监控核心脊交换机 (Spine)、计算区叶交换机 (Leaf)、带外管控网与 RDMA 流量饱和度
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300">
            筛选后平均丢包率:{' '}
            <strong className="text-emerald-400">{formatPacketLoss(summary.avgPacketLossRate)}</strong>
          </span>
          <span className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-300">
            总出口带宽: <strong className="text-cyan-400">{formatBandwidth(summary.outboundGbps)}</strong>
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜索设备名称、型号或管理 IP..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as NetworkRoleFilter)}
          className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          {NETWORK_ROLE_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as NetworkStatusFilter)}
          className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          {NETWORK_STATUS_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="text-slate-500 font-mono">
          共 {networks.length} 台 · 筛选后 {filteredNetworks.length} 台
        </span>
      </div>

      <NetworkSummaryStrip summary={summary} />

      {filteredNetworks.length === 0 || !activeDevice || !protocolHealth ? (
        <div className="p-8 rounded-xl bg-slate-900/90 border border-slate-800 text-center text-xs text-slate-400">
          没有符合当前搜索与筛选条件的网络设备，请调整筛选条件。
        </div>
      ) : (
        <>
          {/* Network Equipment Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {filteredNetworks.map((net) => (
              <button
                key={net.id}
                onClick={() => setSelectedDevice(net.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  activeDevice.id === net.id
                    ? 'bg-cyan-950/20 border-cyan-500 shadow-md shadow-cyan-950/30'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-xs text-cyan-400 font-semibold">{net.id}</span>
                  <span className="flex items-center gap-1">
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded border font-mono ${STATUS_BADGE_CLASS[net.status]}`}
                    >
                      {NETWORK_STATUS_LABELS[net.status]}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                      {net.activePorts}/{net.totalPorts}P
                    </span>
                  </span>
                </div>
                <div className="font-bold text-xs text-slate-200 truncate">{net.name}</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">{net.managementIp}</div>
              </button>
            ))}
          </div>

          {/* Detail Focus Panel */}
          <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-base font-bold text-slate-100">{activeDevice.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {activeDevice.role} · {NETWORK_ROLE_LABELS[activeDevice.role]}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  设备型号: {activeDevice.model} · 上行汇聚速率: {activeDevice.uplinkSpeed} · 工作温度: {activeDevice.temperature}°C
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px] flex items-center gap-1">
                    <ArrowDownLeft className="w-3 h-3 text-cyan-400" />
                    入向实时流速 (Inbound)
                  </div>
                  <div className="text-sm font-bold text-slate-200">{activeDevice.inboundGbps} Gbps</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px] flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3 text-indigo-400" />
                    出向实时流速 (Outbound)
                  </div>
                  <div className="text-sm font-bold text-slate-200">{activeDevice.outboundGbps} Gbps</div>
                </div>
              </div>
            </div>

            {/* Visual Port Density Panel */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  高密物理端口状态分布面板 ({activeDevice.activePorts} 端口在线 / {activeDevice.totalPorts} 总端口)
                </span>
                <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-emerald-400" />
                    Link Up (连接正常)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-slate-800" />
                    Empty / Standby
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 grid grid-cols-8 sm:grid-cols-16 md:grid-cols-24 gap-1.5">
                {Array.from({ length: activeDevice.totalPorts }).map((_, idx) => {
                  const isUp = idx < activeDevice.activePorts;
                  return (
                    <div
                      key={idx}
                      className={`h-7 rounded flex items-center justify-center text-[10px] font-mono font-bold transition-all ${
                        isUp
                          ? 'bg-emerald-500/80 text-slate-950 hover:bg-emerald-400 hover:scale-105'
                          : 'bg-slate-800/80 text-slate-600'
                      }`}
                      title={`端口 Eth1/${idx + 1}: ${isUp ? '100G/400G Connected' : 'Unplugged'}`}
                    >
                      {idx + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Routing & Protocol Health */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block text-[11px]">BGP 活跃对等体 (Peers)</span>
                <span className="text-slate-200 font-bold text-sm">{activeDevice.bgpPeers} Established</span>
                <span className="text-emerald-400 block text-[10px]">EVPN / VXLAN 宣告正常</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block text-[11px]">RoCE 拥塞通知包 (CNP)</span>
                <span className="text-slate-200 font-bold text-sm">{protocolHealth.roceValue}</span>
                <span className="text-emerald-400 block text-[10px]">{protocolHealth.roceNote}</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-500 block text-[11px]">链路聚合 (LACP Bond)</span>
                <span className="text-slate-200 font-bold text-sm">{protocolHealth.lacpValue}</span>
                <span className="text-cyan-400 block text-[10px]">{protocolHealth.lacpNote}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
