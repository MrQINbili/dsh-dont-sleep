# AGENTS.md — 免眠（Don't Sleep）安装 / 更新说明

这是给能够操作 DeepSeek Harness（DSH）的 AI 的安装说明。面向用户的简介在 `README.md`。

## 安装 / 更新

1. 先确认目标 profile 和正在运行的 DSH；桌面端默认 profile 通常是 `desktop`，Web/CLI 默认通常是 `web`。只安装到用户指定的 profile。
2. 使用 DSH 官方的插件安装入口，从 GitHub 仓库安装：
   `https://github.com/MrQINbili/dsh-dont-sleep`
   如果仓库有最新稳定 Release，优先使用该 Release；没有 Release 时使用默认分支 `main`。不要执行 `npm publish`，本插件没有发布 npm 包。
3. 安装前检查该 profile 是否已有 `dsh-dont-sleep`。有旧版就原地升级，不要卸载旧版，也不要删除用户数据。
4. 必须保留：
   - `~/.dsh/plugin-data/dsh-dont-sleep/state.json`
   - 用户的开关和「屏幕可以休眠」设置
   如果状态文件缺失，插件会按默认值关闭处理；不要为了迁移清空该文件。
5. 安装后读取实际安装包版本和 profile，报告给用户。刷新页面不等于重启 DSH。
6. **不要自动重启 DSH**。由用户自己退出并重开；安装结果可以标记为需要重启后生效。
7. 不要修改其他插件的配置，不要改提示词、权限、代理或全局 npm 源。

## 验证

- 读取目标 profile 的 `package.json` 与 `node_modules/dsh-dont-sleep/package.json`，确认包名和版本。
- 确认 profile 的 bundle 已启用。
- 告知用户重启后再打开会话底部统计栏，确认「防休眠」开关和设置面板。
