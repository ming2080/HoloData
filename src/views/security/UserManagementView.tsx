import React, { useMemo, useState } from 'react';
import { Plus, ShieldCheck, Lock, Unlock } from 'lucide-react';
import { UserAccount } from '../../types';
import {
  USER_STATUS_META,
  buildDepartmentFilterOptions,
  filterUsers,
  summarizeUsers,
  type UserMfaFilter,
  type UserStatusFilter,
} from '../../data/userManagement';
import { UserFilterToolbar } from '../../components/security/UserFilterToolbar';
import { UserSummaryStrip } from '../../components/security/UserSummaryStrip';

interface UserManagementViewProps {
  users: UserAccount[];
  onToggleUserStatus: (userId: string) => void;
  onResetMfa: (userId: string) => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  users,
  onToggleUserStatus,
  onResetMfa,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('ALL');
  const [mfaFilter, setMfaFilter] = useState<UserMfaFilter>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const departmentOptions = useMemo(() => buildDepartmentFilterOptions(users), [users]);
  const filteredUsers = useMemo(
    () =>
      filterUsers(users, {
        searchTerm,
        status: statusFilter,
        mfa: mfaFilter,
        department: departmentFilter,
      }),
    [users, searchTerm, statusFilter, mfaFilter, departmentFilter],
  );
  const summary = useMemo(() => summarizeUsers(filteredUsers), [filteredUsers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>用户账号与统一身份管理</span>
            <span className="text-xs font-normal text-slate-400">· 企业级 SSO 与多因子认证</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            管控大数据平台运维工程师、架构师与审计员账号生命周期、MFA 硬件密钥绑定与会话状态
          </p>
        </div>

        <button
          onClick={() => alert('已打开添加新用户向导')}
          className="px-3 py-1.5 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          新增用户账号
        </button>
      </div>

      <UserSummaryStrip summary={summary} />

      {/* Users Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-sm">
        <UserFilterToolbar
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          mfaFilter={mfaFilter}
          onMfaFilterChange={setMfaFilter}
          departmentFilter={departmentFilter}
          onDepartmentFilterChange={setDepartmentFilter}
          departmentOptions={departmentOptions}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium">
              <tr>
                <th className="py-3 px-4">用户名 / 账号 ID</th>
                <th className="py-3 px-4">真实姓名</th>
                <th className="py-3 px-4">所属部门</th>
                <th className="py-3 px-4">绑定平台角色</th>
                <th className="py-3 px-4">多因子认证 (MFA)</th>
                <th className="py-3 px-4">最近活跃登录</th>
                <th className="py-3 px-4">账号状态</th>
                <th className="py-3 px-4 text-right">安全控制</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                    <div>{user.username}</div>
                    <div className="text-[10px] text-slate-500">{user.id}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-100">{user.fullName}</td>
                  <td className="py-3 px-4 text-slate-300">{user.department}</td>
                  <td className="py-3 px-4 font-mono text-cyan-400">{user.role}</td>
                  <td className="py-3 px-4">
                    {user.mfaEnabled ? (
                      <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        已使能 (FIDO2)
                      </span>
                    ) : (
                      <span className="text-amber-400 font-mono text-[11px]">未开启</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {user.lastLogin}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded border font-medium ${USER_STATUS_META[user.status].badgeClass}`}
                    >
                      {USER_STATUS_META[user.status].label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onResetMfa(user.id)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
                        title="重置多因子认证令牌"
                      >
                        重置 MFA
                      </button>
                      <button
                        onClick={() => onToggleUserStatus(user.id)}
                        className={`p-1 rounded transition-colors ${
                          user.status === 'active'
                            ? 'bg-slate-800 text-slate-400 hover:text-rose-400'
                            : 'bg-emerald-950 text-emerald-400 hover:bg-emerald-900'
                        }`}
                        title={user.status === 'active' ? '锁定账号' : '解除锁定'}
                      >
                        {user.status === 'active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center text-slate-500">
                    无符合当前筛选条件的用户账号
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-slate-800 text-[11px] font-mono text-slate-500">
          共 {users.length} 个账号，当前筛选显示 {filteredUsers.length} 个 · MFA 使能率{' '}
          {summary.mfaRate}%
        </div>
      </div>
    </div>
  );
};
