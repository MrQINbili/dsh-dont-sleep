# 发布到 GitHub 并收录到插件市场

这份清单是给维护者用的。下面的命令都在项目目录里执行：

```bash
cd "/Users/mrqin/kaifa/工作进行中自动不休眠开关"
```

当前状态：代码已推送到 GitHub 公开仓库 `main`；公开仓库、描述和 topics 已完成；本地和 GitHub Actions 测试通过（Ubuntu/macOS/Windows × Node 22/24）。还差一步：仓库公开满 1 天后提交 awesome-dsh-plugin 目录 PR。

## 0. 先确认名字和地址

- DSH 里显示的插件名：**免眠 / Don't Sleep**（`locale/zh.json` 的 `meta.title`）。
- npm 包名 / GitHub 仓库名：`dsh-dont-sleep`（npm 和 GitHub 只接受 ASCII 名称）。
- 已使用的 GitHub 地址：`https://github.com/MrQINbili/dsh-dont-sleep`。

`package.json` 的 `repository` / `homepage` / `bugs`、README 的 clone 地址、`market/awesome-dsh-plugin.yml`
都按这个地址填写。如果你要换 GitHub 用户名或仓库名，先统一改掉这几处：

- `package.json` 的三个 URL
- `README.md` 的 `git clone` 地址
- `market/awesome-dsh-plugin.yml` 的 `url` 和 `name`
- 本文第 4、7 步的命令和文件名

## 1. 本地检查

```bash
npm run check
npm test
npm pack --dry-run
```

`npm pack --dry-run` 应该包含：

- `index.js`
- `client.js`
- `lib/`
- `cordis.patch.yml`
- `locale/`
- `docs/`
- `icon.svg`
- `README.md`
- `PUBLISHING.md`
- `CHANGELOG.md`
- `market/`
- `LICENSE`

这个插件没有运行时依赖，不需要先 `npm install`。

## 2. 初始化本地仓库并提交

```bash
git init
git add .
git commit -m "feat: initial release of 免眠 (Don't Sleep)"
```

提交前用 `git status` 确认没有把 `node_modules/`、`*.tgz`、`~/.dsh/plugin-data/.../state.json`
或任何本机路径带进去。

## 3. 在 GitHub 上新建公开仓库

打开 <https://github.com/new>：

- **Repository name**：`dsh-dont-sleep`
- **Visibility**：**Public**
- 不要勾选 “Add a README file”
- 不要添加 `.gitignore` 或 license（本地已经有了）

创建后，仓库需要**至少满 1 天**才能提交到插件目录；目录 CI 会自动检查仓库创建时间。可以先推送代码、等一天，再做第 7 步。

## 4. 关联远程仓库并推送

SSH（当前机器已经能通过 SSH 认证 GitHub）：

```bash
git remote add origin git@github.com:MrQINbili/dsh-dont-sleep.git
git branch -M main
git push -u origin main
```

HTTPS 版本：

```bash
git remote add origin https://github.com/MrQINbili/dsh-dont-sleep.git
git branch -M main
git push -u origin main
```

推送后确认仓库首页能看到 README、LICENSE、`docs/preview.webp`，以及 Actions 里的 `test` 工作流（已推送，可跳过实际命令，仅做确认）。

## 5. 给仓库加 topic

已完成：仓库当前已有 `dsh-plugin`、`deepseek-harness`、`macos`、`windows`、`linux` 等 topics。如果以后换仓库，重新在首页 **About** 旁的齿轮 → **Topics** 添加：

- `dsh-plugin`（**必需**，目录 CI 会检查）
- 可选：`deepseek-harness`、`dsh`、`macos`、`caffeinate`、`keep-awake`

保存。

## 6. 检查 Actions（可选，但建议）

打开仓库的 **Actions** 页面，确认 `test` 在 Ubuntu、macOS、Windows 三个系统上，Node 22 和 24 都通过。工作流只跑语法检查、单元测试和 `npm pack --dry-run`，不需要任何 secret。

## 7. 提交到 awesome-dsh-plugin 目录

> 你的插件能不能出现在 DSH 的「插件市场」，取决于这个目录。dshmarket 只允许安装目录里列出的来源。

1. 先等 GitHub 仓库创建满 **1 天**。
2. Fork <https://github.com/awesome-dsh-plugin/awesome-dsh-plugin>。
3. 在 fork 里新建一个文件，路径和文件名必须完全一致：

   ```text
   data/plugins/MrQINbili__dsh-dont-sleep.yml
   ```

   内容直接复制 `market/awesome-dsh-plugin.yml`：

   ```yaml
   url: https://github.com/MrQINbili/dsh-dont-sleep
   name: MrQINbili/dsh-dont-sleep
   category: ui
   icon: https://raw.githubusercontent.com/MrQINbili/dsh-dont-sleep/main/assets/icon-180.png
   description:
     en: 'When switched on, keeps the display and computer awake only while a DSH session is running, with a status-colored switch at the far right of the composer statistics bar; click 防休眠 for display-sleep settings, a temporary feature test, collapsible live diagnostics and error-log export, with best-effort macOS, Windows and Linux support.'
     zh: '开启后只在会话运行时保持显示器和电脑不休眠，开关位于输入框下方统计栏最右侧并用颜色显示状态；点击「防休眠」可设置屏幕是否休眠、运行临时功能测试、展开功能检测和导出错误日志，支持 macOS、Windows 和 Linux。'
   ```

   注意：

   - **不要加注释**。YAML 里的内容会原样变成目录数据。
   - 文件名必须和 `url` 推出的 slug 一致；`MrQINbili` 的大小写按 GitHub 显示写。如果 CI 报 filename 不匹配，按错误里给出的 slug 原样改文件名。
   - 不要改仓库里的两个自动生成的 README；只加这一个 YAML 文件。
   - `category` 用 `ui`；如果你的插件以后变成更偏工具/系统，维护者可能帮你改分类，不影响收录。

4. 提交并开 PR，目标仓库选 `awesome-dsh-plugin/awesome-dsh-plugin`，base 分支 `main`。
   PR 标题可以是：

   ```text
   Add MrQINbili/dsh-dont-sleep
   ```

5. PR 会自动检查：文件名、`url` 形状、`category` 取值、`description.en` 单行、仓库满 1 天、
   `package.json` 里有 `dsh.bundle`、仓库有 `dsh-plugin` topic、README 可重新生成。
6. 合并后，目录数据会在 `main` 上自动重新生成；网站和 dshmarket 通常在一天内更新。

目录地址（合并后可访问）：

```text
https://awesome-dsh-plugin.com/p/MrQINbili/dsh-dont-sleep/
```

> 目录的 `icon` 字段只接受 GitHub 托管的 **PNG/JPEG/WebP 位图**，不接受 SVG。当前没有放
> `icon`，卡片会回退到作者头像；如果要商店图标，生成一张 `assets/icon-180.png`，再在 YAML
> 里加：
>
> ```yaml
> icon: https://raw.githubusercontent.com/MrQINbili/dsh-dont-sleep/main/assets/icon-180.png
> ```

## 8. 在 DSH 里验证收录和安装

### dshmarket（你正在用的「插件市场」）

打开 **插件 → 插件市场**，搜索「免眠」「防休眠」或
`dsh-dont-sleep`，进入条目安装。安装后刷新会话页面。

### 官方 Discover

如果你也用 DSH 自带的 **Plugins → Discover**，在 **Index sources** 里加：

```text
https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json
```

这是同一份 awesome-dsh-plugin 目录的索引，加完后 Discover 和 `plugin_market` 工具就能搜到你的条目。

### 兼容性

- 插件不声明 `engines.dsh`，不会因 DSH 版本号被拒绝加载。
- Host 防休眠需要 `agents` 服务；开关 UI 需要 `conversation.composer.dock` 插槽（0.2.x 及更新的 Web 客户端）。更老的版本没有这个插槽时不会显示开关，但 Host 侧仍会按本机状态文件工作。
- 设置面板依赖 Host 同源 `fetch` 路由；没有 `connection` 服务的精简 profile 仍可防休眠，但没有浏览器控制面。
- Windows / Linux 已实现电源适配器并有单元测试，但当前只在 macOS 实机验证；在目录描述里不要写“全平台已验证”。

### 安装后的自检

1. 会话底部统计栏的**最右侧**出现「防休眠」小开关。
2. 关闭：灰点 + 灰轨道；开启且空闲：蓝点 + 蓝轨道；有会话运行：绿点 + 绿轨道，呼吸并带光晕。
3. 点击「防休眠」三个字，设置面板应该弹出；切换「屏幕可以休眠」后设置应持久保存。
4. 在面板里点「运行检测」，应看到「功能检测」标题旁的小圆灯；详情默认收起，点标题或说明展开后列出平台、电源接口、唤醒断言、状态文件、浏览器路由和客户端连接。
5. 点「导出日志」应下载一个 `.log` 文件；文件里只包含插件诊断和错误，不包含会话内容。
6. 点「功能测试 → 开始测试」，应进入绿光测试状态并持有断言，不需要运行中的会话；5 分钟后应弹出提醒，点「结束测试」立即释放；点「稍后提醒」应再过 2 分钟提醒，最长 12 分钟自动关闭并弹出提示。
7. 打开总开关，在会话运行时执行：

   ```bash
   pmset -g assertions | grep -A3 caffeinate
   ```

   应该同时看到：

   - `PreventUserIdleDisplaySleep 1`
   - `PreventUserIdleSystemSleep 1`
   - 接电源时还可能看到 `PreventSystemSleep 1`

8. 关闭「屏幕可以休眠」时，应看到显示器和系统两个断言；开启它时，只保留系统不休眠断言。
9. 关闭总开关，以上断言消失。
10. 确认顶栏的标题和右侧按钮没有被插件改动。

## 9. 不需要做的事

- **不需要执行 `npm publish`**。插件可以通过 GitHub 源码安装；目录里的 `url` 指向仓库即可。
  以后想发 npm，再补 npm 版本和 `tarball` 字段。
- 不需要手工编辑 awesome-dsh-plugin 的两个 README；它们由 `data/plugins/*.yml` 生成。
- 不要把本机状态文件、`node_modules/`、`*.tgz` 提交进仓库。
- 不要为了让 CI 通过而把 `icon` 写成 SVG；目录的 `icon` 只收位图。

## 10. 发布后如果仓库名要改

假设最终仓库叫 `auto-awake`，统一改：

- `package.json` 的 `repository.url`、`homepage`、`bugs.url`
- `README.md` 的 `git clone` 地址
- `market/awesome-dsh-plugin.yml` 的 `url` 和 `name`
- awesome-dsh-plugin 里的文件名（`<owner>__<repo>.yml`）和 `url` / `name`
- 本文第 4、7、8 步的命令

DSH 里显示的插件名不受仓库名影响，仍然是 **免眠 / Don't Sleep**。
