/*
 * Browser half of 免眠 / Don't Sleep.
 *
 * The control sits at the far right of the composer statistics bar:
 * a status dot, the 防休眠 label (click to open settings), and a switch.
 * The settings popover is portaled to document.body so the docked composer
 * cannot clip it.
 */
window.__ModuleLoader__.load({
  id: 'dsh-dont-sleep',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement

    const PACKAGE_ID = 'dsh-dont-sleep'
    const NS = 'dont-sleep'
    const ENDPOINT = '/api/dont-sleep'
    const PANEL_WIDTH = 320

    const ZH = {
      button: '防休眠',
      'state.loading': '读取中',
      'state.off': '关闭',
      'state.idle': '待命',
      'state.keeping': '保持中',
      'state.testing': '测试中',
      'state.error': '异常',
      'state.unsupported': '不可用',
      'tip.loading': '正在读取防休眠状态…',
      'tip.off': '已关闭。点击开关开启：有会话运行时阻止显示器和电脑休眠。',
      'tip.idle': '已开启。当前没有运行中的会话；会话开始后会自动阻止显示器和电脑休眠。',
      'tip.keeping': '正在阻止显示器和电脑休眠：{count} 个会话在运行。',
      'tip.testing': '功能测试中：已运行 {elapsed}，正在阻止显示器和电脑休眠。',
      'tip.error': '防休眠异常：{error}',
      'tip.requestFailed': '无法连接 DSH 宿主：{error}',
      'tip.warning': '设置保存失败：{error}',
      'tip.unsupported': '当前系统不支持自动防休眠。',
      aria: '防休眠开关，当前{state}',
      'settings.openLabel': '打开免眠设置',
      'settings.title': '免眠设置',
      'settings.close': '关闭',
      'settings.scope': '只在开关开启且至少一个会话正在运行时生效。',
      'settings.displayLabel': '屏幕可以休眠',
      'settings.displayHint': '开启后只阻止电脑休眠，屏幕可以按系统设置关闭；关闭后屏幕也保持常亮。',
      'settings.displayAria': '屏幕可以休眠开关，当前{state}',
      'settings.status': '当前：{state}',
      'settings.on': '已开启',
      'settings.off': '已关闭',
      'settings.loading': '读取中',
      'settings.saveFailed': '设置保存失败：{error}',
      'settings.test': '功能测试',
      'settings.testHint': '会一直保持到你点击停止；5 分钟后提醒，最长 12 分钟后自动关闭。',
      'settings.startTest': '开始测试',
      'settings.stopTest': '停止测试',
      'settings.testing': '测试中 · 已运行 {elapsed}',
      'settings.testFailed': '测试启动失败：{error}',
      'settings.testUnsupported': '当前平台不支持功能测试。',
      'reminder.title': '测试模式已运行 5 分钟',
      'reminder.secondTitle': '测试模式仍在运行',
      'reminder.body': '长时间亮屏可能造成烧屏，建议现在结束测试。点「稍后提醒」会在 2 分钟后再次提醒。',
      'reminder.secondBody': '已运行较长时间。若继续，最长 12 分钟后会自动关闭测试模式以防烧屏。',
      'reminder.stop': '结束测试',
      'reminder.later': '稍后提醒',
      'reminder.close': '稍后提醒',
      'auto.title': '测试模式已自动关闭',
      'auto.body': '为避免长时间亮屏导致烧屏，测试模式已自动关闭。',
      'auto.ok': '知道了',
      'settings.diagnostics': '功能检测',
      'settings.runCheck': '运行检测',
      'settings.checking': '检测中…',
      'settings.checkFailed': '检测失败：{error}',
      'settings.check.platform': '系统平台',
      'settings.check.backend': '电源接口',
      'settings.check.assertion': '唤醒断言',
      'settings.check.state': '状态文件',
      'settings.check.route': '浏览器路由',
      'settings.check.client': '客户端连接',
      'settings.check.clientDetail': '设置面板已挂载',
      'settings.diagHint': '检查系统平台、电源接口、唤醒断言、状态文件和浏览器路由；点击展开。',
      'settings.noChecks': '还没有检测结果。',
      'settings.logs': '错误日志',
      'settings.exportLogs': '导出日志',
      'settings.exporting': '导出中…',
      'settings.exported': '日志已导出',
      'settings.exportFailed': '导出失败：{error}',
      'settings.logHint': '只包含插件自己的电源和设置错误，不包含会话内容。',
      'settings.aiInstall': 'AI 快捷安装',
      'settings.aiInstallHint': '复制下面这句话，发给能操作 DSH 的 AI；面板里也可以直接复制。',
      'settings.copyInstall': '复制安装指令',
      'settings.copied': '已复制',
      'settings.copyFailed': '复制失败：{error}',
      'settings.installPrompt': '帮我把 https://github.com/MrQINbili/dsh-dont-sleep 的最新稳定版装到我正在用的 DSH。先读仓库 AGENTS.md 的安装章节，检查有没有旧版，有就保留设置原地迁移。装好告诉我实际版本和 profile，重启由我自己操作。',
    }

    const EN = {
      button: 'Auto-awake',
      'state.loading': 'Loading',
      'state.off': 'Off',
      'state.idle': 'Standby',
      'state.keeping': 'Keeping awake',
      'state.testing': 'Testing',
      'state.error': 'Error',
      'state.unsupported': 'Unsupported',
      'tip.loading': 'Reading the auto-awake state…',
      'tip.off': 'Off. Turn on to keep the display and computer awake while a session is running.',
      'tip.idle': 'On. No session is running; the display and computer may sleep until one starts.',
      'tip.keeping': 'Keeping the display and computer awake while {count} session(s) run.',
      'tip.testing': 'Testing: {elapsed} elapsed; keeping the display and computer awake.',
      'tip.error': 'Auto-awake error: {error}',
      'tip.requestFailed': 'Cannot reach the DSH host: {error}',
      'tip.warning': 'The settings could not be saved: {error}',
      'tip.unsupported': 'Automatic sleep prevention is not supported on this system.',
      aria: 'Auto-awake switch, currently {state}',
      'settings.openLabel': "Open Don't Sleep settings",
      'settings.title': "Don't Sleep settings",
      'settings.close': 'Close',
      'settings.scope': 'Applies only while the switch is on and at least one session is running.',
      'settings.displayLabel': 'Allow display sleep',
      'settings.displayHint': 'On: the display may sleep while the computer stays awake. Off: the display stays awake too.',
      'settings.displayAria': 'Allow display sleep switch, currently {state}',
      'settings.status': 'Current: {state}',
      'settings.on': 'On',
      'settings.off': 'Off',
      'settings.loading': 'Loading',
      'settings.saveFailed': 'Could not save: {error}',
      'settings.test': 'Feature test',
      'settings.testHint': 'Holds until you stop it; a reminder appears after 5 minutes, and it auto-stops after at most 12 minutes.',
      'settings.startTest': 'Start test',
      'settings.stopTest': 'Stop test',
      'settings.testing': 'Testing · {elapsed} elapsed',
      'settings.testFailed': 'Could not start the test: {error}',
      'settings.testUnsupported': 'Feature testing is not supported on this platform.',
      'reminder.title': 'Test mode has been on for 5 minutes',
      'reminder.secondTitle': 'Test mode is still on',
      'reminder.body': 'Long screen-on time can cause burn-in. We recommend stopping now. "Remind me later" will remind you again in 2 minutes.',
      'reminder.secondBody': 'It has been running for a while. If you continue, test mode will auto-stop after at most 12 minutes to prevent burn-in.',
      'reminder.stop': 'Stop test',
      'reminder.later': 'Remind me later',
      'reminder.close': 'Remind me later',
      'auto.title': 'Test mode was stopped automatically',
      'auto.body': 'To prevent burn-in from prolonged screen-on time, test mode was stopped automatically.',
      'auto.ok': 'OK',
      'settings.diagnostics': 'Diagnostics',
      'settings.runCheck': 'Run check',
      'settings.checking': 'Checking…',
      'settings.checkFailed': 'Check failed: {error}',
      'settings.check.platform': 'Platform',
      'settings.check.backend': 'Power backend',
      'settings.check.assertion': 'Wake assertion',
      'settings.check.state': 'State file',
      'settings.check.route': 'Browser route',
      'settings.check.client': 'Client connection',
      'settings.check.clientDetail': 'Settings panel is mounted',
      'settings.diagHint': 'Checks the platform, power backend, wake assertion, state file and browser route; click to expand.',
      'settings.noChecks': 'No check has run yet.',
      'settings.logs': 'Error log',
      'settings.exportLogs': 'Export log',
      'settings.exporting': 'Exporting…',
      'settings.exported': 'Log exported',
      'settings.exportFailed': 'Export failed: {error}',
      'settings.logHint': 'Contains plugin power/settings errors only, never session content.',
      'settings.aiInstall': 'One-line AI install',
      'settings.aiInstallHint': 'Copy this sentence and send it to an AI that can operate DSH; the panel has a copy button too.',
      'settings.copyInstall': 'Copy install command',
      'settings.copied': 'Copied',
      'settings.copyFailed': 'Could not copy: {error}',
      'settings.installPrompt': "Use DSH's plugin_manager to install and enable the Don't Sleep (dsh-dont-sleep) DSH plugin from https://github.com/MrQINbili/dsh-dont-sleep, then refresh the session page.",
    }

    const CSS = `
.wpa-control {
  --wpa-accent: #4d8dff;
  --wpa-green: #34c77b;
  --wpa-gray: #8a9099;
  order: 1000;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: 22px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.wpa-label {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
  line-height: 1;
  padding: 2px 1px;
  margin: 0;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-label:hover {
  color: var(--dsw-alias-label-primary, #1b1c20);
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}
.wpa-label:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-bed-icon {
  flex: none;
  color: var(--wpa-gray);
  filter: drop-shadow(0 0 2px color-mix(in srgb, var(--wpa-gray) 22%, transparent));
  transition: color 0.28s ease, filter 0.28s ease;
}
.wpa-label {
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-control[data-enabled='1'] .wpa-label,
.wpa-control[data-testing='1'] .wpa-label {
  color: var(--dsw-alias-label-primary, #1b1c20);
  opacity: 1;
}
.wpa-control[data-enabled='0']:not([data-testing='1']) .wpa-label {
  color: var(--dsw-alias-label-secondary, #5f6470);
  opacity: 0.7;
}
.wpa-bed-slash {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
  transition: stroke-dashoffset 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}
.wpa-control[data-enabled='1'] .wpa-bed-icon {
  color: var(--wpa-accent);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--wpa-accent) 58%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--wpa-accent) 22%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-bed-icon,
.wpa-control[data-testing='1'] .wpa-bed-icon {
  color: var(--wpa-green);
}
.wpa-control[data-visual='error'] .wpa-bed-icon {
  color: var(--dsw-alias-state-error-primary, #d64545);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 55%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-bed-icon,
.wpa-control[data-testing='1'] .wpa-bed-icon {
  animation: wpa-bed-glow 2.4s ease-in-out infinite;
}
.wpa-control[data-enabled='1'] .wpa-bed-slash,
.wpa-control[data-testing='1'] .wpa-bed-slash {
  stroke-dashoffset: 0;
  opacity: 1;
}
.wpa-toggle {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0;
  margin: 0;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: transform 0.12s ease;
}
.wpa-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-toggle[aria-disabled='true'] {
  cursor: default;
  opacity: 0.62;
}
.wpa-track {
  --wpa-track-color: color-mix(in srgb, var(--wpa-gray) 34%, transparent);
  transition: transform 0.12s ease;
  position: relative;
  flex: none;
  width: 30px;
  height: 16px;
  border-radius: 999px !important;
  background: transparent;
}
.wpa-track::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--wpa-track-color);
  clip-path: inset(0 round 999px);
  transition: background-color 0.28s ease;
}
.wpa-track::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.55) 48%, transparent 76%);
  background-size: 200% 100%;
  clip-path: inset(0 round 999px);
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}
.wpa-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50% !important;
  clip-path: circle(50%);
  background: #fff;
  box-shadow: none;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
  z-index: 1;
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.28s ease;
}
.wpa-control[data-enabled='1'] .wpa-track {
  --wpa-track-color: var(--wpa-accent);
}
.wpa-control[data-enabled='1'] .wpa-knob {
  transform: translateX(14px);
}
.wpa-control[data-keeping='1'] .wpa-track {
  --wpa-track-color: var(--wpa-green);
}
.wpa-control[data-keeping='1'] .wpa-track::before {
  animation: wpa-track-breathe 2.4s ease-in-out infinite;
}
.wpa-control[data-visual='error'] .wpa-track {
  --wpa-track-color: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-visual='error'] .wpa-track::before {
  animation: none;
}
.wpa-control[data-visual='error'] .wpa-label {
  color: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-warning='1'] .wpa-track::before {
  box-shadow: inset 0 0 0 1.5px var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-enabled='1'] .wpa-knob {
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3)) drop-shadow(0 0 5px color-mix(in srgb, var(--wpa-accent) 55%, transparent));
}
.wpa-control[data-enabled='1'] .wpa-track::after {
  opacity: 0.28;
  animation: wpa-sweep 0.55s ease-out;
}
.wpa-control[data-keeping='1'] .wpa-knob {
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3)) drop-shadow(0 0 6px color-mix(in srgb, var(--wpa-green) 70%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-track::after {
  opacity: 0.55;
  animation: wpa-shimmer 2.4s linear infinite;
}
.wpa-control[data-testing='1'] .wpa-knob {
  transform: translateX(14px);
}
.wpa-control[data-testing='1'] .wpa-track {
  --wpa-track-color: var(--wpa-green);
}
@keyframes wpa-track-breathe {
  0%, 100% { opacity: 0.72; }
  50% { opacity: 1; }
}
@keyframes wpa-bed-glow {
  0%, 100% {
    filter: drop-shadow(0 0 2px color-mix(in srgb, var(--wpa-green) 40%, transparent))
      drop-shadow(0 0 5px color-mix(in srgb, var(--wpa-green) 14%, transparent));
    opacity: 0.9;
  }
  50% {
    filter: drop-shadow(0 0 4px color-mix(in srgb, var(--wpa-green) 78%, transparent))
      drop-shadow(0 0 9px color-mix(in srgb, var(--wpa-green) 32%, transparent));
    opacity: 1;
  }
}
.wpa-panel {
  animation: wpa-panel-in 0.15s ease-out;
  transition: opacity 0.15s ease, transform 0.15s ease;
  --wpa-accent: #4d8dff;
  --wpa-gray: #8a9099;
  --wpa-green: #34c77b;
  position: fixed;
  z-index: 2147483000;
  box-sizing: border-box;
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 24px);
  overflow: auto;
  padding: 13px 14px 11px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #fff));
  color: var(--dsw-alias-label-primary, #1b1c20);
  box-shadow: 0 14px 38px rgba(15, 17, 21, 0.24);
  font-family: inherit;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.5;
}
.wpa-panel--closing {
  opacity: 0;
  transform: translateY(4px);
}
.wpa-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wpa-panel-title {
  font-size: 13px;
  font-weight: 600;
}
.wpa-panel-close {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.12s ease;
}
.wpa-panel-close:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-panel-close:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 1px;
}
.wpa-panel-scope {
  margin: 5px 0 9px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11.5px;
}
.wpa-panel-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.2));
}
.wpa-panel-copy {
  flex: 1;
  min-width: 0;
}
.wpa-panel-label {
  display: block;
  font-weight: 500;
}
.wpa-panel-hint {
  display: block;
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11.5px;
}
.wpa-setting-toggle {
  appearance: none;
  flex: none;
  display: inline-flex;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0;
  margin: 2px 0 0;
  cursor: pointer;
}
.wpa-setting-toggle[aria-disabled='true'] {
  cursor: default;
  opacity: 0.6;
}
.wpa-setting-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-setting-track {
  --wpa-setting-color: color-mix(in srgb, var(--wpa-gray) 34%, transparent);
  position: relative;
  transition: transform 0.12s ease;
  display: block;
  width: 30px;
  height: 16px;
  border-radius: 999px !important;
  background: transparent;
}
.wpa-setting-track::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--wpa-setting-color);
  clip-path: inset(0 round 999px);
  transition: background-color 0.28s ease;
}
.wpa-setting-toggle[aria-checked='true'] .wpa-setting-track {
  --wpa-setting-color: var(--wpa-accent);
}
.wpa-setting-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50% !important;
  clip-path: circle(50%);
  background: #fff;
  box-shadow: none;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
  z-index: 1;
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.28s ease;
}
.wpa-setting-toggle[aria-checked='true'] .wpa-setting-knob {
  transform: translateX(14px);
}
.wpa-panel-section {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.2));
}
.wpa-panel-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wpa-panel-section-title {
  font-size: 12px;
  font-weight: 600;
}
.wpa-mini-button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  border: 1px solid color-mix(in srgb, var(--wpa-accent) 28%, transparent);
  border-radius: 6px;
  background: color-mix(in srgb, var(--wpa-accent) 9%, transparent);
  color: var(--dsw-alias-label-primary, #1b1c20);
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  padding: 4px 8px;
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.18s ease, border-color 0.18s ease,
    color 0.18s ease, filter 0.18s ease;
}
.wpa-mini-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 18%, transparent);
  border-color: color-mix(in srgb, var(--wpa-accent) 46%, transparent);
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-mini-button:disabled {
  cursor: default;
  opacity: 0.6;
}
.wpa-mini-button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 1px;
}
.wpa-mini-button:active:not(:disabled) {
  transform: scale(0.96);
}
.wpa-test-button {
  border-color: transparent;
  background: var(--wpa-accent, #4d8dff);
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
}
.wpa-test-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 84%, #fff);
  border-color: transparent;
  color: #fff;
}
.wpa-test-button:active:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 78%, #000);
  transform: scale(0.95);
}
.wpa-test-button--stop {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-test-button--stop:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 84%, #fff);
}
.wpa-test-button--stop:active:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 78%, #000);
}
.wpa-test-button:disabled {
  background: color-mix(in srgb, var(--wpa-gray) 20%, transparent);
  border-color: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  box-shadow: none;
}
.wpa-label:active {
  transform: scale(0.95);
}
.wpa-toggle:active .wpa-track {
  transform: scale(0.94);
}
.wpa-panel-close:active,
.wpa-section-toggle:active,
.wpa-hint-toggle:active {
  transform: scale(0.94);
}
.wpa-setting-toggle:active .wpa-setting-track {
  transform: scale(0.94);
}
.wpa-checks {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 7px;
}
.wpa-check-row {
  display: flex;
  align-items: flex-start;
  gap: 7px;
}
.wpa-check-dot {
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--wpa-gray);
  transition: background-color 0.22s ease;
}
.wpa-check-row[data-status='ok'] .wpa-check-dot {
  background: var(--wpa-green);
}
.wpa-check-row[data-status='warn'] .wpa-check-dot {
  background: var(--dsw-alias-state-warn-primary, #d99a2b);
}
.wpa-check-row[data-status='fail'] .wpa-check-dot {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-check-copy {
  min-width: 0;
}
.wpa-check-label {
  display: block;
  font-weight: 500;
}
.wpa-check-detail {
  display: block;
  margin-top: 1px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11px;
  overflow-wrap: anywhere;
}
.wpa-section-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 0;
  cursor: pointer;
  text-align: left;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-section-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-status-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--wpa-gray);
  transition: background-color 0.22s ease;
}
.wpa-status-dot[data-status='ok'] {
  background: var(--wpa-green);
}
.wpa-status-dot[data-status='warn'] {
  background: var(--dsw-alias-state-warn-primary, #d99a2b);
}
.wpa-status-dot[data-status='fail'] {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-chevron-icon {
  flex: none;
  color: var(--dsw-alias-label-secondary, #5f6470);
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.wpa-section-toggle[aria-expanded='true'] .wpa-chevron-icon {
  transform: rotate(180deg);
}
.wpa-hint-toggle {
  appearance: none;
  display: block;
  width: 100%;
  margin: 5px 0 9px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font: inherit;
  font-size: 11.5px;
  line-height: 1.5;
  padding: 0;
  text-align: left;
  cursor: pointer;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-hint-toggle:hover {
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-hint-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-test-status {
  margin: 6px 0 0;
  color: var(--wpa-green);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}
.wpa-install-prompt {
  margin: 7px 0 0;
  padding: 7px 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.2));
  border-radius: 6px;
  background: color-mix(in srgb, var(--wpa-accent) 6%, transparent);
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 10.5px;
  line-height: 1.55;
  word-break: break-word;
}
.wpa-panel-meta {
  margin: 7px 0 0;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 10.5px;
  overflow-wrap: anywhere;
}
.wpa-log-ok {
  margin: 6px 0 0;
  color: var(--wpa-green);
  font-size: 11.5px;
}
.wpa-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483600;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(8, 10, 14, 0.48);
  animation: wpa-backdrop-in 0.18s ease-out;
  transition: opacity 0.16s ease;
}
.wpa-modal-backdrop--closing {
  opacity: 0;
}
.wpa-modal {
  box-sizing: border-box;
  animation: wpa-modal-in 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  transition: opacity 0.16s ease, transform 0.16s ease;
  width: min(380px, 100%);
  max-height: calc(100vh - 40px);
  overflow: auto;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #fff));
  color: var(--dsw-alias-label-primary, #1b1c20);
  box-shadow: 0 20px 54px rgba(5, 7, 10, 0.34);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.55;
}
.wpa-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.wpa-modal-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}
.wpa-modal-body {
  margin: 8px 0 0;
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-modal-backdrop--closing .wpa-modal {
  opacity: 0;
  transform: translateY(4px) scale(0.97);
}
.wpa-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}
.wpa-modal-primary,
.wpa-modal-secondary {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 7px;
  font: inherit;
  font-size: 12px;
  line-height: 1;
  padding: 7px 11px;
  cursor: pointer;
}
.wpa-modal-primary {
  border: 1px solid transparent;
  background: var(--wpa-accent, #4d8dff);
  color: #fff;
  transition: transform 0.12s ease, background-color 0.18s ease, filter 0.18s ease;
}
.wpa-modal-primary:active:not(:disabled) {
  transform: scale(0.96);
}
.wpa-modal-danger {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-modal-danger:hover {
  filter: brightness(1.06);
}
.wpa-modal-primary:hover {
  filter: brightness(1.06);
}
.wpa-modal-secondary {
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-modal-secondary:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-modal-primary:focus-visible,
.wpa-modal-secondary:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}
.wpa-collapse[data-open='true'] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.wpa-collapse-inner {
  min-height: 0;
  overflow: hidden;
}
.wpa-check-row {
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
  transition-delay: calc(var(--i, 0) * 28ms);
}
.wpa-collapse[data-open='true'] .wpa-check-row {
  opacity: 1;
  transform: translateY(0);
}
.wpa-panel-error {
  margin: 8px 0 0;
  color: var(--dsw-alias-state-error-primary, #d64545);
  font-size: 11.5px;
}
.wpa-panel-foot {
  margin-top: 7px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11px;
}
@keyframes wpa-panel-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes wpa-backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes wpa-modal-in {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes wpa-sweep {
  from { background-position: 160% 0; }
  to { background-position: -60% 0; }
}
@keyframes wpa-shimmer {
  from { background-position: 160% 0; }
  to { background-position: -60% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .wpa-track::before,
  .wpa-knob,
  .wpa-setting-track::before,
  .wpa-setting-knob,
  .wpa-panel,
  .wpa-modal,
  .wpa-modal-backdrop {
    animation: none;
    transition: none;
  }
  .wpa-label:active,
  .wpa-toggle:active .wpa-track,
  .wpa-mini-button:active:not(:disabled),
  .wpa-test-button:active:not(:disabled),
  .wpa-modal-primary:active:not(:disabled) {
    transform: none;
  }
  .wpa-collapse,
  .wpa-check-row,
  .wpa-chevron-icon,
  .wpa-bed-icon,
  .wpa-bed-slash {
    transition: none;
  }
  .wpa-control[data-keeping='1'] .wpa-track::before,
  .wpa-control[data-keeping='1'] .wpa-track::after,
  .wpa-control[data-keeping='1'] .wpa-bed-icon {
    animation: none;
  }
  .wpa-control[data-keeping='1'] .wpa-bed-icon,
  .wpa-control[data-testing='1'] .wpa-bed-icon {
    filter: drop-shadow(0 0 4px color-mix(in srgb, var(--wpa-green) 48%, transparent));
  }
}
`

    function format(template, values) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) =>
        Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match,
      )
    }

    const ICON_PATHS = {
      close: 'M4 4l8 8M12 4l-8 8',
      chevron: 'M4 6l4 4 4-4',
      play: 'M6 4.5l6 3.5-6 3.5z',
      stop: 'M5.5 5.5h5v5h-5z',
      pulse: 'M2 8h3l1.5-4 3 8L11 8h3',
      download: 'M8 2.5v7M5 7l3 3 3-3M3 12.5h10',
      check: 'M3.5 8.5l3 3 6-7',
      copy: 'M5.5 5.5h7v7h-7zM3.5 10.5v-7h7',
      bed: 'M2.5 11.5V5.5M2.5 9h11M13.5 11.5V9M4.5 9V7.5h3.2V9M8.2 9V7.5h3.3V9',
    }

    function icon(name, props = {}) {
      const attributes = {
        viewBox: '0 0 16 16',
        width: props.size ?? 14,
        height: props.size ?? 14,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': props.strokeWidth ?? 1.5,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        className: props.className,
      }
      if (name === 'bed') {
        return h(
          'svg',
          attributes,
          h('path', { d: ICON_PATHS.bed }),
          h('path', {
            className: 'wpa-bed-slash',
            d: 'M10.4 3.35L5.6 13.65',
            pathLength: 1,
          }),
        )
      }
      return h('svg', attributes, h('path', { d: ICON_PATHS[name] }))
    }

    function iconLabel(name, label, size = 12) {
      return h(React.Fragment, null, icon(name, { size }), h('span', null, label))
    }

    function formatElapsed(ms) {
      const total = Math.max(0, Math.floor(Number(ms) / 1000))
      const minutes = Math.floor(total / 60)
      const seconds = total % 60
      return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function messageOf(error) {
      if (error instanceof Error) return error.message || error.name
      return String(error)
    }

    function installStyles() {
      if (typeof document === 'undefined' || !document.head) return null
      const previous = document.querySelector(`style[data-plugin-css="${PACKAGE_ID}"]`)
      if (previous) previous.remove()
      const style = document.createElement('style')
      style.setAttribute('data-plugin-css', PACKAGE_ID)
      style.textContent = CSS
      document.head.appendChild(style)
      return style
    }

    return {
      inject: ['slots', 'locale'],

      apply(ctx) {
        ctx.effect(() => {
          const style = installStyles()
          return () => {
            if (style) style.remove()
          }
        }, `${PACKAGE_ID}: styles`)

        const t = ctx.locale.bind(NS)

        function registerCopy(locale, dictionary) {
          try {
            return ctx.locale.register(NS, locale, dictionary)
          } catch (error) {
            try {
              console.warn(`[${PACKAGE_ID}] ${locale} copy was already registered`, error)
            } catch {}
            return () => {}
          }
        }

        ctx.effect(() => registerCopy('zh', ZH), `${PACKAGE_ID}: zh copy`)
        ctx.effect(() => registerCopy('en', EN), `${PACKAGE_ID}: en copy`)

        function Control() {
          const [status, setStatus] = React.useState(null)
          const [pending, setPending] = React.useState(false)
          const [requestError, setRequestError] = React.useState(null)
          const [panelOpen, setPanelOpen] = React.useState(false)
          const [panelPos, setPanelPos] = React.useState(null)
          const [savingDisplay, setSavingDisplay] = React.useState(false)
          const [panelError, setPanelError] = React.useState(null)
          const [diagnostics, setDiagnostics] = React.useState(null)
          const [checking, setChecking] = React.useState(false)
          const [diagError, setDiagError] = React.useState(null)
          const [logState, setLogState] = React.useState('idle')
          const [logError, setLogError] = React.useState(null)
          const [testBusy, setTestBusy] = React.useState(false)
          const [testError, setTestError] = React.useState(null)
          const [diagOpen, setDiagOpen] = React.useState(false)
          const [reminderOpen, setReminderOpen] = React.useState(false)
          const [reminderStep, setReminderStep] = React.useState(0)
          const [autoStoppedOpen, setAutoStoppedOpen] = React.useState(false)
          const [clock, setClock] = React.useState(Date.now())
          const [modalClosing, setModalClosing] = React.useState(false)
          const [panelClosing, setPanelClosing] = React.useState(false)
          const [installCopied, setInstallCopied] = React.useState(false)
          const [, setLocaleRevision] = React.useState(0)
          const labelRef = React.useRef(null)
          const panelRef = React.useRef(null)
          const reminderRef = React.useRef(null)
          const wasTestingRef = React.useRef(false)
          const modalClosingRef = React.useRef(false)
          const closeTimerRef = React.useRef(null)
          const panelClosingRef = React.useRef(false)
          const panelCloseTimerRef = React.useRef(null)

          React.useEffect(() => ctx.locale.subscribe(() => setLocaleRevision((value) => value + 1)), [])

          React.useEffect(
            () => () => {
              if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
              if (panelCloseTimerRef.current) clearTimeout(panelCloseTimerRef.current)
            },
            [],
          )

          React.useEffect(() => {
            let disposed = false
            let timer = null
            let abort = null

            const load = async () => {
              abort?.abort()
              const controller = new AbortController()
              abort = controller
              try {
                const response = await fetch(ENDPOINT, {
                  cache: 'no-store',
                  credentials: 'same-origin',
                  signal: controller.signal,
                })
                if (!response.ok) throw new Error(`HTTP ${response.status}`)
                const next = await response.json()
                if (!disposed) {
                  setStatus(next)
                  setRequestError(null)
                }
              } catch (error) {
                if (!disposed && error?.name !== 'AbortError') setRequestError(error)
              } finally {
                if (!disposed) {
                  const hidden = typeof document !== 'undefined' && document.hidden
                  timer = setTimeout(load, hidden ? 10000 : 2500)
                }
              }
            }

            load()
            return () => {
              disposed = true
              abort?.abort()
              if (timer) clearTimeout(timer)
            }
          }, [])

          React.useEffect(() => {
            if (!panelOpen) return
            if (typeof window === 'undefined') return

            const place = () => {
              const rect = labelRef.current?.getBoundingClientRect()
              if (!rect) return
              const width = Math.min(PANEL_WIDTH, window.innerWidth - 24)
              const left = Math.min(
                Math.max(12, rect.left),
                Math.max(12, window.innerWidth - width - 12),
              )
              if (rect.top > 430) {
                setPanelPos({ left, width, bottom: window.innerHeight - rect.top + 8 })
              } else {
                setPanelPos({ left, width, top: rect.bottom + 8 })
              }
            }

            const onPointer = (event) => {
              const panel = panelRef.current
              const label = labelRef.current
              if (panel?.contains(event.target) || label?.contains(event.target)) return
              closePanel()
            }
            const onKey = (event) => {
              if (event.key !== 'Escape') return
              closePanel()
            }

            place()
            window.addEventListener('resize', place)
            window.addEventListener('scroll', place, true)
            document.addEventListener('mousedown', onPointer, true)
            document.addEventListener('keydown', onKey)
            const frame = requestAnimationFrame(() => panelRef.current?.focus())
            return () => {
              cancelAnimationFrame(frame)
              window.removeEventListener('resize', place)
              window.removeEventListener('scroll', place, true)
              document.removeEventListener('mousedown', onPointer, true)
              document.removeEventListener('keydown', onKey)
            }
          }, [panelOpen])

          const closePanel = () => {
            if (panelClosingRef.current) return
            panelClosingRef.current = true
            setPanelClosing(true)
            if (panelCloseTimerRef.current) clearTimeout(panelCloseTimerRef.current)
            panelCloseTimerRef.current = setTimeout(() => {
              panelCloseTimerRef.current = null
              panelClosingRef.current = false
              setPanelClosing(false)
              setPanelOpen(false)
              setPanelPos(null)
              labelRef.current?.focus()
            }, 150)
          }

          const post = async (body) => {
            const response = await fetch(ENDPOINT, {
              method: 'POST',
              cache: 'no-store',
              credentials: 'same-origin',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(body),
            })
            const next = await response.json().catch(() => null)
            if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
            return next
          }

          const toggleEnabled = async () => {
            if (!status || pending || status.supported === false || status.testing) return
            setPending(true)
            try {
              const next = await post({ enabled: !status.enabled })
              setStatus(next)
              setRequestError(null)
            } catch (error) {
              setRequestError(error)
            } finally {
              setPending(false)
            }
          }

          const toggleDisplay = async () => {
            if (!status || savingDisplay) return
            setSavingDisplay(true)
            setPanelError(null)
            try {
              const next = await post({ allowDisplaySleep: !status.allowDisplaySleep })
              setStatus(next)
            } catch (error) {
              setPanelError(format(t('settings.saveFailed'), { error: messageOf(error) }))
            } finally {
              setSavingDisplay(false)
            }
          }

          const runDiagnostics = async () => {
            setChecking(true)
            setDiagError(null)
            try {
              const response = await fetch(`${ENDPOINT}/diagnostics`, {
                cache: 'no-store',
                credentials: 'same-origin',
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setDiagnostics(next)
            } catch (error) {
              setDiagError(format(t('settings.checkFailed'), { error: messageOf(error) }))
            } finally {
              setChecking(false)
            }
          }

          const exportLogs = async () => {
            setLogState('exporting')
            setLogError(null)
            try {
              const response = await fetch(`${ENDPOINT}/logs`, {
                cache: 'no-store',
                credentials: 'same-origin',
              })
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              const blob = await response.blob()
              const stamp = new Date().toISOString().replace(/[:.]/g, '-')
              const filename = `dont-sleep-logs-${stamp}.log`
              if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                const url = URL.createObjectURL(blob)
                const anchor = document.createElement('a')
                anchor.href = url
                anchor.download = filename
                document.body.appendChild(anchor)
                anchor.click()
                anchor.remove()
                setTimeout(() => URL.revokeObjectURL(url), 1500)
              } else {
                window.open(`${ENDPOINT}/logs`, '_blank', 'noopener')
              }
              setLogState('exported')
            } catch (error) {
              setLogState('error')
              setLogError(format(t('settings.exportFailed'), { error: messageOf(error) }))
            }
          }

          const copyInstallPrompt = async () => {
            const text = t('settings.installPrompt')
            try {
              if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text)
              } else {
                const area = document.createElement('textarea')
                area.value = text
                area.style.position = 'fixed'
                area.style.opacity = '0'
                document.body.appendChild(area)
                area.select()
                document.execCommand('copy')
                area.remove()
              }
              setInstallCopied(true)
              setTimeout(() => setInstallCopied(false), 2000)
            } catch (error) {
              setPanelError(format(t('settings.copyFailed'), { error: messageOf(error) }))
            }
          }

          const startTest = async () => {
            if (!status || !status.supported || testBusy) return
            setTestBusy(true)
            setTestError(null)
            setReminderOpen(false)
            setReminderStep(0)
            setAutoStoppedOpen(false)
            if (closeTimerRef.current) {
              clearTimeout(closeTimerRef.current)
              closeTimerRef.current = null
            }
            modalClosingRef.current = false
            setModalClosing(false)
            try {
              const response = await fetch(`${ENDPOINT}/test`, {
                method: 'POST',
                cache: 'no-store',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ action: 'start' }),
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setStatus(next)
            } catch (error) {
              setTestError(format(t('settings.testFailed'), { error: messageOf(error) }))
            } finally {
              setTestBusy(false)
            }
          }

          const stopTest = async () => {
            if (testBusy) return
            setTestBusy(true)
            setTestError(null)
            setReminderOpen(false)
            setReminderStep(0)
            setAutoStoppedOpen(false)
            modalClosingRef.current = false
            setModalClosing(false)
            try {
              const response = await fetch(`${ENDPOINT}/test`, {
                method: 'POST',
                cache: 'no-store',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ action: 'stop' }),
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setStatus(next)
            } catch (error) {
              setTestError(format(t('settings.testFailed'), { error: messageOf(error) }))
            } finally {
              setTestBusy(false)
            }
          }

          const beginClose = (after) => {
            if (modalClosingRef.current) return
            modalClosingRef.current = true
            setModalClosing(true)
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
            closeTimerRef.current = setTimeout(() => {
              closeTimerRef.current = null
              modalClosingRef.current = false
              setModalClosing(false)
              after()
            }, 160)
          }

          const dismissReminder = () => {
            beginClose(() => {
              setReminderOpen(false)
              setReminderStep((step) => (step === 0 ? 1 : 2))
            })
          }

          const stopTestAndClose = async () => {
            beginClose(() => {
              setReminderOpen(false)
              setReminderStep(0)
              setAutoStoppedOpen(false)
              void stopTest()
            })
          }

          const closeAutoStopped = () => {
            beginClose(() => setAutoStoppedOpen(false))
          }

          const checks = diagnostics
            ? [
                ...(diagnostics.checks || []),
                { id: 'client', status: 'ok', detail: t('settings.check.clientDetail') },
              ]
            : []

          const diagStatus = !diagnostics
            ? 'idle'
            : checks.some((check) => check.status === 'fail')
              ? 'fail'
              : checks.some((check) => check.status === 'warn')
                ? 'warn'
                : 'ok'

          React.useEffect(() => {
            if (panelOpen) runDiagnostics()
          }, [panelOpen])

          const enabled = status?.enabled === true
          const testing = status?.testing === true
          const allowDisplaySleep = status?.allowDisplaySleep === true

          React.useEffect(() => {
            if (!testing) return
            setClock(Date.now())
            const timer = setInterval(() => setClock(Date.now()), 1000)
            return () => clearInterval(timer)
          }, [testing])

          const testElapsed =
            testing && typeof status?.testStartedAt === 'number'
              ? Math.max(0, clock - status.testStartedAt)
              : 0

          React.useEffect(() => {
            const was = wasTestingRef.current
            wasTestingRef.current = testing
            if (testing) {
              if (!was) {
                setReminderOpen(false)
                setReminderStep(0)
                setAutoStoppedOpen(false)
              }
              return
            }
            if (was) {
              setReminderOpen(false)
              setReminderStep(0)
              modalClosingRef.current = false
              setModalClosing(false)
              setAutoStoppedOpen(status?.testAutoStopped === true)
            }
          }, [testing, status?.testAutoStopped])

          React.useEffect(() => {
            if (!testing || reminderOpen || autoStoppedOpen) return
            if (!status?.testStartedAt) return
            if (reminderStep >= 2) return
            const delay =
              reminderStep === 0
                ? Math.max(0, 5 * 60 * 1000 - (Date.now() - status.testStartedAt))
                : 2 * 60 * 1000
            const timer = setTimeout(() => {
              modalClosingRef.current = false
              setModalClosing(false)
              setReminderOpen(true)
            }, delay)
            return () => clearTimeout(timer)
          }, [testing, reminderOpen, reminderStep, status?.testStartedAt, autoStoppedOpen])

          React.useEffect(() => {
            if (!reminderOpen && !autoStoppedOpen) return
            if (typeof document === 'undefined') return
            const frame = requestAnimationFrame(() => reminderRef.current?.focus())
            const onKey = (event) => {
              if (event.key !== 'Escape') return
              if (autoStoppedOpen) closeAutoStopped()
              else dismissReminder()
            }
            document.addEventListener('keydown', onKey)
            return () => {
              cancelAnimationFrame(frame)
              document.removeEventListener('keydown', onKey)
            }
          }, [reminderOpen, autoStoppedOpen, reminderStep])

          let visual = 'loading'
          if (status) {
            if (!status.supported) visual = 'unsupported'
            else if (testing && !status.keepingAwake) visual = 'error'
            else if (testing) visual = 'testing'
            else if (!enabled) visual = 'off'
            else if (status.keepingAwake) visual = 'keeping'
            else if (status.reason === 'error') visual = 'error'
            else visual = 'idle'
          }
          if (requestError) visual = 'error'

          const warning =
            Boolean(status?.lastError) && !requestError && status?.reason !== 'error'
          const stateLabel = t(`state.${visual}`)
          const problem = requestError ? messageOf(requestError) : status?.lastError || null

          let title
          if (!status) {
            title = requestError ? format(t('tip.requestFailed'), { error: problem }) : t('tip.loading')
          } else if (visual === 'unsupported') {
            title = t('tip.unsupported')
          } else if (testing) {
            title = format(t('tip.testing'), {
              elapsed: formatElapsed(testElapsed),
            })
          } else if (requestError) {
            title = format(t('tip.requestFailed'), { error: problem })
          } else if (status.reason === 'error' && problem) {
            title = format(t('tip.error'), { error: problem })
          } else if (visual === 'off') {
            title = t('tip.off')
          } else if (visual === 'idle') {
            title = t('tip.idle')
          } else if (visual === 'keeping') {
            title = format(t('tip.keeping'), { count: status.runningSessions })
          } else {
            title = t('tip.loading')
          }
          if (warning) {
            title = `${title} · ${format(t('tip.warning'), { error: status.lastError })}`
          }

          const disabled = pending || !status || visual === 'unsupported' || testing
          const panelStyle = panelPos
            ? {
                left: panelPos.left,
                width: panelPos.width,
                ...(panelPos.top !== undefined
                  ? { top: panelPos.top }
                  : { bottom: panelPos.bottom }),
              }
            : { left: 0, top: 0, visibility: 'hidden' }

          const control = h(
            'span',
            {
              className: 'wpa-control',
              'data-enabled': enabled ? '1' : '0',
              'data-keeping': status?.keepingAwake ? '1' : '0',
              'data-testing': testing ? '1' : '0',
              'data-visual': visual,
              'data-warning': warning ? '1' : '0',
            },
            h(
              'button',
              {
                ref: labelRef,
                type: 'button',
                className: 'wpa-label',
                'aria-haspopup': 'dialog',
                'aria-expanded': panelOpen,
                'aria-label': t('settings.openLabel'),
                title: t('settings.openLabel'),
                onClick: () => {
                  if (panelOpen) {
                    closePanel()
                    return
                  }
                  if (panelCloseTimerRef.current) {
                    clearTimeout(panelCloseTimerRef.current)
                    panelCloseTimerRef.current = null
                  }
                  panelClosingRef.current = false
                  setPanelClosing(false)
                  setPanelPos(null)
                  setPanelError(null)
                  setLogState('idle')
                  setLogError(null)
                  setPanelOpen(true)
                },
              },
              icon('bed', { className: 'wpa-bed-icon', size: 14 }),
              h('span', { className: 'wpa-label-text' }, t('button')),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wpa-toggle',
                role: 'switch',
                'aria-checked': enabled || testing,
                'aria-disabled': disabled,
                'aria-label': format(t('aria'), { state: stateLabel }),
                'aria-busy': pending || !status ? 'true' : undefined,
                title,
                onClick: toggleEnabled,
              },
              h(
                'span',
                { className: 'wpa-track', 'aria-hidden': 'true' },
                h('span', { className: 'wpa-knob' }),
              ),
            ),
          )

          const panel = panelOpen
            ? ReactDOM.createPortal(
                h(
                  'div',
                  {
                    ref: panelRef,
                    className: `wpa-panel${panelClosing ? ' wpa-panel--closing' : ''}`,
                    role: 'dialog',
                    'aria-modal': 'false',
                    'aria-label': t('settings.title'),
                    tabIndex: -1,
                    style: panelStyle,
                  },
                  h(
                    'div',
                    { className: 'wpa-panel-head' },
                    h('span', { className: 'wpa-panel-title' }, t('settings.title')),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-panel-close',
                        'aria-label': t('settings.close'),
                        title: t('settings.close'),
                        onClick: closePanel,
                      },
                      icon('close', { size: 14 }),
                    ),
                  ),
                  h('p', { className: 'wpa-panel-scope' }, t('settings.scope')),
                  h(
                    'div',
                    { className: 'wpa-panel-row' },
                    h(
                      'div',
                      { className: 'wpa-panel-copy' },
                      h('span', { className: 'wpa-panel-label' }, t('settings.displayLabel')),
                      h('span', { className: 'wpa-panel-hint' }, t('settings.displayHint')),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-setting-toggle',
                        role: 'switch',
                        'aria-checked': allowDisplaySleep,
                        'aria-disabled': !status || savingDisplay,
                        'aria-label': format(t('settings.displayAria'), {
                          state: allowDisplaySleep ? t('settings.on') : t('settings.off'),
                        }),
                        title: t('settings.displayLabel'),
                        onClick: toggleDisplay,
                      },
                      h(
                        'span',
                        { className: 'wpa-setting-track', 'aria-hidden': 'true' },
                        h('span', { className: 'wpa-setting-knob' }),
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h('span', { className: 'wpa-panel-section-title' }, t('settings.test')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: `wpa-mini-button wpa-test-button${
                            testing ? ' wpa-test-button--stop' : ''
                          }`,
                          disabled:
                            testBusy || (!testing && (!status || !status.supported)),
                          onClick: testing ? stopTest : startTest,
                        },
                        iconLabel(
                          testing ? 'stop' : 'play',
                          testing ? t('settings.stopTest') : t('settings.startTest'),
                        ),
                      ),
                    ),
                    h('p', { className: 'wpa-panel-hint' }, t('settings.testHint')),
                    testing
                      ? h(
                          'p',
                          { className: 'wpa-test-status' },
                          format(t('settings.testing'), {
                            elapsed: formatElapsed(testElapsed),
                          }),
                        )
                      : null,
                    status && !status.supported
                      ? h('p', { className: 'wpa-panel-hint' }, t('settings.testUnsupported'))
                      : null,
                    testError ? h('p', { className: 'wpa-panel-error' }, testError) : null,
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-section-toggle',
                          'aria-expanded': diagOpen,
                          onClick: () => setDiagOpen((open) => !open),
                        },
                        h('span', {
                          className: 'wpa-status-dot',
                          'data-status': diagStatus,
                          'aria-hidden': 'true',
                        }),
                        h(
                          'span',
                          { className: 'wpa-panel-section-title' },
                          t('settings.diagnostics'),
                        ),
                        icon('chevron', { className: 'wpa-chevron-icon' }),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-mini-button',
                          disabled: checking,
                          onClick: () => {
                            setDiagOpen(true)
                            runDiagnostics()
                          },
                        },
                        iconLabel(
                          'pulse',
                          checking ? t('settings.checking') : t('settings.runCheck'),
                        ),
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-hint-toggle',
                        'aria-expanded': diagOpen,
                        onClick: () => setDiagOpen((open) => !open),
                      },
                      t('settings.diagHint'),
                    ),
                    diagError ? h('p', { className: 'wpa-panel-error' }, diagError) : null,
                    h(
                      'div',
                      { className: 'wpa-collapse', 'data-open': diagOpen },
                      h(
                        'div',
                        { className: 'wpa-collapse-inner' },
                        checks.length > 0
                          ? h(
                              'div',
                              { className: 'wpa-checks' },
                              checks.map((check, index) =>
                                h(
                                  'div',
                                  {
                                    key: check.id,
                                    className: 'wpa-check-row',
                                    'data-status': check.status || 'idle',
                                    style: { '--i': index },
                                  },
                                  h('span', {
                                    className: 'wpa-check-dot',
                                    'aria-hidden': 'true',
                                  }),
                                  h(
                                    'div',
                                    { className: 'wpa-check-copy' },
                                    h(
                                      'span',
                                      { className: 'wpa-check-label' },
                                      t(`settings.check.${check.id}`),
                                    ),
                                    check.detail
                                      ? h(
                                          'span',
                                          { className: 'wpa-check-detail' },
                                          String(check.detail),
                                        )
                                      : null,
                                  ),
                                ),
                              ),
                            )
                          : !checking
                            ? h(
                                'p',
                                { className: 'wpa-panel-hint' },
                                t('settings.noChecks'),
                              )
                            : null,
                        diagnostics
                          ? h(
                              'p',
                              { className: 'wpa-panel-meta' },
                              `v${diagnostics.version} · ${diagnostics.platform} · ${diagnostics.backend}`,
                            )
                          : null,
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h('span', { className: 'wpa-panel-section-title' }, t('settings.logs')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-mini-button',
                          disabled: logState === 'exporting',
                          onClick: exportLogs,
                        },
                        iconLabel(
                          'download',
                          logState === 'exporting'
                            ? t('settings.exporting')
                            : t('settings.exportLogs'),
                        ),
                      ),
                    ),
                    h('p', { className: 'wpa-panel-hint' }, t('settings.logHint')),
                    logState === 'exported'
                      ? h('p', { className: 'wpa-log-ok' }, t('settings.exported'))
                      : null,
                    logState === 'error' && logError
                      ? h('p', { className: 'wpa-panel-error' }, logError)
                      : null,
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h('span', { className: 'wpa-panel-section-title' }, t('settings.aiInstall')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-mini-button',
                          onClick: copyInstallPrompt,
                        },
                        iconLabel(
                          installCopied ? 'check' : 'copy',
                          installCopied ? t('settings.copied') : t('settings.copyInstall'),
                        ),
                      ),
                    ),
                    h('p', { className: 'wpa-panel-hint' }, t('settings.aiInstallHint')),
                    h('p', { className: 'wpa-install-prompt' }, t('settings.installPrompt')),
                  ),
                  panelError ? h('p', { className: 'wpa-panel-error' }, panelError) : null,
                  h(
                    'div',
                    { className: 'wpa-panel-foot' },
                    h(
                      'span',
                      { className: 'wpa-panel-status' },
                      format(t('settings.status'), {
                        state: status
                          ? status.testing
                            ? t('state.testing')
                            : enabled
                              ? t('settings.on')
                              : t('settings.off')
                          : t('settings.loading'),
                      }),
                    ),
                  ),
                ),
                document.body,
              )
            : null

          const reminderModal = reminderOpen
            ? ReactDOM.createPortal(
                h(
                  'div',
                  {
                    className: `wpa-modal-backdrop${
                      modalClosing ? ' wpa-modal-backdrop--closing' : ''
                    }`,
                    onMouseDown: (event) => {
                      if (event.target === event.currentTarget) dismissReminder()
                    },
                  },
                  h(
                    'div',
                    {
                      ref: reminderRef,
                      className: 'wpa-modal',
                      role: 'dialog',
                      'aria-modal': 'true',
                      'aria-labelledby': 'wpa-reminder-title',
                      tabIndex: -1,
                    },
                    h(
                      'div',
                      { className: 'wpa-modal-head' },
                      h(
                        'h2',
                        { id: 'wpa-reminder-title', className: 'wpa-modal-title' },
                        t(reminderStep === 0 ? 'reminder.title' : 'reminder.secondTitle'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-panel-close',
                          'aria-label': t('reminder.close'),
                          title: t('reminder.close'),
                          onClick: dismissReminder,
                        },
                        icon('close', { size: 14 }),
                      ),
                    ),
                    h(
                      'p',
                      { className: 'wpa-modal-body' },
                      t(reminderStep === 0 ? 'reminder.body' : 'reminder.secondBody'),
                    ),
                    h(
                      'div',
                      { className: 'wpa-modal-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-modal-secondary',
                          disabled: testBusy,
                          onClick: dismissReminder,
                        },
                        t('reminder.later'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-modal-primary wpa-modal-danger',
                          disabled: testBusy || modalClosing,
                          onClick: stopTestAndClose,
                        },
                        iconLabel('stop', t('reminder.stop'), 13),
                      ),
                    ),
                  ),
                ),
                document.body,
              )
            : autoStoppedOpen
              ? ReactDOM.createPortal(
                  h(
                    'div',
                    {
                      className: `wpa-modal-backdrop${
                        modalClosing ? ' wpa-modal-backdrop--closing' : ''
                      }`,
                      onMouseDown: (event) => {
                        if (event.target === event.currentTarget) closeAutoStopped()
                      },
                    },
                    h(
                      'div',
                      {
                        ref: reminderRef,
                        className: 'wpa-modal',
                        role: 'dialog',
                        'aria-modal': 'true',
                        'aria-labelledby': 'wpa-auto-title',
                        tabIndex: -1,
                      },
                      h(
                        'div',
                        { className: 'wpa-modal-head' },
                        h(
                          'h2',
                          { id: 'wpa-auto-title', className: 'wpa-modal-title' },
                          t('auto.title'),
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wpa-panel-close',
                            'aria-label': t('settings.close'),
                            title: t('settings.close'),
                            onClick: closeAutoStopped,
                          },
                          icon('close', { size: 14 }),
                        ),
                      ),
                      h('p', { className: 'wpa-modal-body' }, t('auto.body')),
                      h(
                        'div',
                        { className: 'wpa-modal-actions' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wpa-modal-primary',
                            onClick: closeAutoStopped,
                          },
                          iconLabel('check', t('auto.ok'), 13),
                        ),
                      ),
                    ),
                  ),
                  document.body,
                )
              : null

          return h(React.Fragment, null, control, panel, reminderModal)
        }

        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'dont-sleep', order: 99 },
            Control,
          ),
        )
      },
    }
  },
})
