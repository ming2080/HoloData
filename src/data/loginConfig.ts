import type { LoginConfig } from '../types';

/**
 * 登录页数据驱动：平台品牌、预填账号与校验口径统一抽到数据模块，
 * 视图只负责渲染与状态，改口径只改这一份配置。
 */
export const LOGIN_CONFIG: LoginConfig = {
  platformName: '全息数据基础设施管理平台',
  platformSubtitle: 'DataOps Holographic Infrastructure Console',
  loginTitle: '系统登录',
  loginHint: '请输入运维账号与登录密码进入系统',
  footerNote: '全息数据系统运维专网 · 安全访问控制',
  captionTitle: '全息智算与高密数据中心集群',
  captionStatus: 'STATUS: ACTIVE',
  captionDesc: '实时承载高带宽 RoCEv2 网络 Fabric、PB级湖仓存储阵列与大规模分布式容器编排系统。',
  defaultUsername: 'adimin',
  defaultPassword: 'admin123',
  allowedUsernames: ['adimin', 'admin'],
  authDelayMs: 250,
};

/**
 * 登录校验：账号去首尾空格后判空，密码判空，
 * 再按口令、账号顺序与配置比对；通过返回空串，否则返回提示文案。
 */
export function validateLogin(username: string, password: string): string {
  const trimmedUser = username.trim();
  if (!trimmedUser) {
    return '请输入账号';
  }
  if (!password) {
    return '请输入密码';
  }
  if (password !== LOGIN_CONFIG.defaultPassword) {
    return '密码错误，仅支持指定密码登录';
  }
  if (!LOGIN_CONFIG.allowedUsernames.includes(trimmedUser)) {
    return '账号错误，请输入指定的运维账号 (adimin)';
  }
  return '';
}
