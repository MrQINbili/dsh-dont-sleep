# 免眠 (Don't Sleep)

一个给 **DeepSeek Harness（DSH）** 用的防休眠小开关：会话运行时让显示器和电脑保持唤醒，没有会话时自动释放；需要的话，也可以只让电脑保持唤醒、允许屏幕休眠。

![免眠设置面板](docs/preview.webp)

> 实际设置面板截图。开关本身位于输入框下方统计栏的最右侧。

## 功能

- **会话感知**：只在开关开启且至少一个会话正在运行时保持唤醒；会话结束、关闭开关、卸载插件或退出 DSH 都会释放。
- **两种唤醒范围**：默认同时阻止显示器和电脑休眠；在设置里打开「屏幕可以休眠」后，只阻止电脑休眠，屏幕按系统设置关闭。
- **功能测试**：不需要有会话在运行，也能临时强制保持唤醒，方便直接观察屏幕和电脑是否休眠。
- **功能检测**：检查平台、电源接口、唤醒断言、状态文件、浏览器路由和客户端连接，并用小圆灯显示总体状态。
- **错误日志导出**：导出 `.log` 文件，包含插件自己的电源/设置错误和诊断摘要，不包含会话内容。
- **原生电源接口**：macOS 使用 `caffeinate`，Windows 使用 `SetThreadExecutionState`，Linux 使用 `systemd-inhibit`。
- **轻量、无追踪**：不联网、不发送遥测、不读写会话内容。

## 界面

开关在 **会话底部统计栏的最右侧**（输入框下方），从左到右是：

1. 床 icon：同时作为状态灯，颜色随状态变化；开启时床上出现一道 65° 小斜杠，关闭时斜杠收起
2. 「防休眠」文字：**点击打开设置面板**
3. 小拨动开关：点击开启/关闭

| 状态 | 样子 |
| --- | --- |
| 关闭 | 灰色床 icon + 灰色轨道，圆钮在左，床上没有斜杠 |
| 开启，没有会话 | 蓝色床 icon + 蓝色轨道，圆钮在右，床上有斜杠 |
| 会话运行中 | 绿色床 icon + 绿色轨道 + 呼吸光晕/流光，床上有斜杠 |
| 功能测试中 | 绿色床 icon + 绿色测试状态，计时每秒刷新 |
| 电源断言异常 | 红色床 icon / 红色轨道，悬停可以看到原因 |

面板、弹窗、状态灯、床 icon 的斜杠、展开/收起和按钮都有过渡动画；按钮有悬停、按压和焦点反馈。

## 界面语言

界面会跟随 DSH 当前语言，支持：

- 简体中文
- 繁體中文
- English
- 日本語
- 한국어
- Español
- Français
- Deutsch
- Português
- Русский

每种语言都覆盖同一套 UI 文案，包括设置、功能测试、提醒弹窗、功能检测和错误日志。DSH 使用未列出的语言时回退到英文；插件自身的诊断和日志内容仍以英文技术信息为主。

## 设置面板

点击「防休眠」三个字打开。面板背景使用 DSH 当前主题的主表面色（`--dsw-alias-bg-layer-1`），暗色/亮色都跟随主题，不会固定成某一种黑或白。

### 屏幕可以休眠

- 关闭：同时阻止显示器和电脑休眠（默认）。
- 开启：只阻止电脑休眠，屏幕可以按系统设置关闭。

这个设置会持久保存；修改后，正在生效的断言会自动重启以应用新范围。

### 功能测试

- 点「开始测试」后一直保持，**不会 60 秒自动结束**。
- 测试不要求有会话运行，总开关关着也可以测；测试期间主开关锁定。
- **5 分钟**后弹窗提醒，可以点「结束测试」立即停止。
- 点右上角 **×**、点弹窗外或「稍后提醒」只关闭弹窗，**不会停止测试**；**2 分钟**后会再提醒一次。
- 第二次关闭弹窗后，到**最长 12 分钟**由宿主自动停止，并弹出「测试模式已自动关闭」的烧屏保护提示。
- 开始测试是蓝色按钮，停止测试/结束测试是红色按钮；测试计时每秒更新。

### 功能检测

- 标题左侧的小圆灯显示总体状态：绿色正常、黄色注意、红色异常、灰色未检测。
- 检测结果默认收起，点标题或说明展开，带展开/收起动画。
- 点「运行检测」会展开并检查：系统平台、电源接口、唤醒断言、状态文件、浏览器路由、客户端连接。
- 断言未生效时可以看到具体原因。

### 错误日志

- 点「导出日志」下载一个 `.log` 文件。
- 内容：插件版本、平台、电源接口、当前状态、检测结果、插件自己的电源/设置错误。
- 不包含提示词、会话内容、文件内容或凭据。

## 安装

### 从本地文件夹安装

1. 打开 DSH 的 **插件（Plugins）** 页面。
2. 点 **添加插件（Add plugin）**。
3. 选择包含 `package.json` 的插件文件夹。
4. 安装后刷新会话页面，在输入框下方统计栏最右侧看到开关。

从 GitHub 克隆：

```bash
git clone git@github.com:MrQINbili/dsh-dont-sleep.git
```

### 从插件市场安装（收录后）

打开 **插件 → 插件市场**，搜索「免眠」「防休眠」或 `dsh-dont-sleep`。官方 Discover 也可以添加同一份目录索引。

### 一句话让 AI 安装/启用

把下面这句话发给能操作 DSH 的 AI：

> 帮我把 https://github.com/MrQINbili/dsh-dont-sleep 的最新稳定版装到我正在用的 DSH。先读仓库 AGENTS.md 的安装章节，检查有没有旧版，有就保留设置原地迁移。装好告诉我实际版本和 profile，重启由我自己操作。


### 命令行安装（开发者）

在 DSH 会话里调用：

```text
plugin_manager action: install_bundle target: /absolute/path/to/dsh-dont-sleep
```

## 平台支持

| 平台 | 使用的电源接口 | 验证状态 |
| --- | --- | --- |
| macOS | `caffeinate -d -i -s -u -w <pid>` | 已在 macOS 实机验证 |
| Windows | PowerShell 调用 `SetThreadExecutionState` | 已实现并有单元测试，未在 Windows 实机验证 |
| Linux | `systemd-inhibit --mode=block sleep infinity` | 已实现并有单元测试，需要 systemd，未在 Linux 实机验证 |
| 其他 | — | 显示不可用，不会尝试修改电源设置 |

- macOS 用 `-d` 阻止显示器休眠；Windows 用 `ES_DISPLAY_REQUIRED`；Linux 用 `idle` 抑制。
- 开启「屏幕可以休眠」时，只保留阻止系统空闲休眠的断言。

## 验证情况

最后一次实测：**2026-11-30，macOS arm64，DSH `0.2.3-alpha.2`**。

| 项目 | 结果 |
| --- | --- |
| 功能测试（没有会话运行） | 通过：`testing=true`、`keepingAwake=true`，实际启动 `caffeinate -d -i -s -u -w <pid>`，`pmset` 同时出现 `PreventUserIdleDisplaySleep` 和 `PreventUserIdleSystemSleep` |
| 功能测试停止 | 通过：子进程结束，系统断言释放 |
| 开启「屏幕可以休眠」 | 通过：实际命令变为 `caffeinate -i -s -u -w <pid>`，不再阻止显示器休眠 |
| 12 分钟保护上限 | 通过单元测试（用缩短的测试上限）；未真实等待 12 分钟 |
| 5 分钟 / 2 分钟提醒弹窗 | 逻辑和渲染冒烟测试通过；未真实等待 5 分钟观察弹窗 |
| 会话触发 | 与当前 DSH 宿主联调通过；开关开启、会话运行时保持，会话结束/关闭开关时释放 |
| Windows / Linux | 适配器和命令生成通过单元测试，CI 会在对应系统跑测试；**没有在真实 Windows / Linux 机器上验证电源效果** |
| GitHub Actions | 通过：Ubuntu / macOS / Windows × Node 22/24，共 6 个 job（2026-11-30） |
| 其他系统 | 不支持，界面会显示不可用 |

> 不能承诺“任何平台、任何系统、任何 DSH 版本”都可用：当前真正实机验证的是 macOS；Windows/Linux 是适配器实现和测试覆盖；DSH 的插槽/服务是外部接口，未来版本变化仍需回归。

## DSH 版本兼容

- 插件**不声明 `engines.dsh`**，不会因为 DSH 版本号被拒绝加载。
- Host 半边需要 `agents` 服务；绝大多数版本都有。
- 开关 UI 注册在 `conversation.composer.dock` 插槽，需要带插槽系统的 Web 客户端（0.2.x 及更新）。没有这个插槽的旧版本不会显示开关，但 Host 侧仍按本机状态工作。
- 设置面板依赖 Host 同源 `fetch` 路由（`connection` 服务）；没有该服务的精简 profile 仍可防休眠，但没有浏览器控制面。

> “任意版本”是尽力兼容，不是对每个历史版本和未来版本的保证；以上是实际依赖。

## 边界与隐私

- 只在开关开启且至少一个会话运行时保持；功能测试是例外，最长 12 分钟后自动停止。
- 合上盖子、手动睡眠、低电量强制睡眠属于系统策略，插件无法阻止。
- 只监听本 DSH 宿主进程里的 Agent；别的 DSH 进程或别的电脑不会影响这台电脑。
- 不联网、不发送遥测、不读写会话内容。
- 唯一的本地状态写入是：
  `~/.dsh/plugin-data/dsh-dont-sleep/state.json`
- 断言子进程绑定宿主生命周期；宿主退出后自动结束。

## 工作原理

- **Host**（`index.js` + `lib/`）监听 `agent/status`、`agent/created`、`agent/disposed`，从 `ctx.agents.list()` 统计运行中的会话。
- 需要保持时，按平台启动原生电源断言；不再需要时终止子进程。切换「屏幕可以休眠」会重启断言以应用新的范围。
- **Client**（`client.js`）注册在 `conversation.composer.dock`，通过同源、经过 DSH 身份校验的 `fetch` 路由读取/修改状态；轮询每 2.5 秒一次（页面隐藏时 10 秒），测试计时在本地每秒刷新。
- 设置和开关状态原子写入本机；诊断与日志由 Host 内存中的有界缓冲区生成。

## 开发与测试

```bash
npm run check   # node --check 全部入口和 Host 模块
npm test        # node:test，40 个用例
npm pack --dry-run
```

测试覆盖：macOS/Windows/Linux 电源断言参数、开关与「屏幕可以休眠」状态、状态文件回退、日志缓冲区、诊断检查、功能测试及 12 分钟保护上限、Client 插槽、十种界面语言的完整字典和渲染冒烟测试。

GitHub Actions 在 Ubuntu、macOS、Windows 三个系统上，用 Node 22/24 跑同一套检查和打包检查。

## 发布到 GitHub 之后

**只把代码放到 GitHub，不会自动出现在 DSH 的插件市场。** 现在的情况是：

- 代码已经推送到 [MrQINbili/dsh-dont-sleep](https://github.com/MrQINbili/dsh-dont-sleep)。
- 熟悉命令的人已经可以从 GitHub 克隆后本地安装，或者按插件管理器的源码方式安装。
- 插件市场（dshmarket）读取的是 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 目录，需要单独提交条目。

### 进入 dshmarket 的完整步骤

1. 仓库保持 **Public**。
2. 在 About 的 Topics 里加上 `dsh-plugin`（本仓库已加）。
3. 保持 `dsh.bundle` 和 `conversation.composer.dock` 这些清单存在（本仓库已有）。
4. 等仓库公开满 **1 天**。本仓库创建于北京时间 2026-11-30 15:55，满足时间是 **2026-12-01 15:55 之后**。
5. 在 `awesome-dsh-plugin/awesome-dsh-plugin` 新建文件：
   `data/plugins/MrQINbili__dsh-dont-sleep.yml`
6. 文件内容：

```yaml
url: https://github.com/MrQINbili/dsh-dont-sleep
name: MrQINbili/dsh-dont-sleep
category: ui
icon: https://raw.githubusercontent.com/MrQINbili/dsh-dont-sleep/main/assets/icon-180.png
description:
  en: 'Keeps the display and computer awake only while a DSH session is running; provides display-sleep settings, a temporary feature test, diagnostics and error-log export on macOS, Windows and Linux. Licensed under CC BY-NC-ND 4.0 (Attribution-NonCommercial-NoDerivatives).'
  zh: '开启后只在会话运行时保持显示器和电脑不休眠；提供屏幕休眠设置、临时功能测试、功能检测和错误日志导出，支持 macOS、Windows 和 Linux。采用 CC BY-NC-ND 4.0（署名-非商业性使用-禁止演绎）许可。'
```

7. 提交 PR，例如标题 `Add MrQINbili/dsh-dont-sleep`。
8. 合并后 dshmarket 才会显示；dshmarket 有缓存时可能需要等下一次刷新。
9. 不需要 `npm publish`，也不需要额外构建。官方 Discover 是另一套 catalog（`dsh-plugin-catalog`），不在这个 PR 的自动范围内；如果要上官方 Discover，需要再按那套目录提交。

### 之后如何维护

- 修改代码后直接 push 到 `main` 即可；市场条目指向 GitHub 仓库，用户安装的是最新源码。
- 目录条目一般不需要因为普通代码更新重复提交；只有仓库地址、名字、分类或描述变化时才改 YAML。
- 建议打一个 `v1.0.0` tag/release，方便用户固定版本；这不是收录的硬性要求。
- 维护者细节见 [PUBLISHING.md](PUBLISHING.md)；变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 名字说明

DSH 里显示的中文名是 **免眠**，英文名是 **Don't Sleep**。
npm 包名和 GitHub 仓库名只能用 ASCII，所以包名采用 `dsh-dont-sleep`。

## License

免眠（Don't Sleep）采用 [Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/) 许可：

- **署名（BY）**：使用或分享时须保留作者署名及来源链接。
- **非商业性使用（NC）**：不得将本项目用于商业盈利目的。
- **禁止演绎（ND）**：不得修改、改编本项目后再进行分享或发布。

完整条款见仓库内 [LICENSE](LICENSE) 或 [官方许可文本](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode)。

> 说明：该许可不是 OSI 批准的开源软件许可证。更早以 MIT 发布的快照仍可按 MIT 使用；2026-11-30 至本次变更前以旧版自定义许可发布的快照仍适用其原有条款。许可证变更不撤销此前已经授予的权利。
