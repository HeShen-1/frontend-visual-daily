# Frontend Visual Daily 项目标准 V1

本文档是 `frontend-visual-daily`（前端每日视觉画廊）的工程与设计基线规范。所有新期数内容产出、画廊主站迭代与 Pull Request 均须遵守本标准，并接受自动化质量门禁（`npm run check`）校验。

---

## 1. UI 标准（视觉与一致性）

### 1.1 图标体系
- **全站统一使用 `@phosphor-icons/react`**，按界面语义统一权重（导航/功能区优先 `duotone` 或 `regular`，高强调状态可使用 `fill` / `bold`）。
- 禁止引入新的第三方图标库；历史遗留的 `lucide-react` 已在**阶段 2** 彻底迁移并移除。

### 1.2 响应式断点
全站 CSS 统一采用 **4 档标准断点**，禁止零散发明任意像素阈值（已由 `src/styles/styles.test.ts` 自动化门禁强制校验）：

| 断点档位 | 媒体查询条件 | 典型目标视口 |
| --- | --- | --- |
| 宽屏收窄 | `@media (max-width: 1200px)` | 小屏笔记本 / 横屏大平板 |
| 平板视图 | `@media (max-width: 960px)` | 平板竖屏 / 双栏退化 |
| 移动宽屏 | `@media (max-width: 720px)` | 大屏手机 / 单栏画廊 |
| 紧凑手机 | `@media (max-width: 480px)` | 小屏手机 / 极简工具栏 |

### 1.3 Design Tokens 模块化
- 色彩、层级海拔（Elevation）、圆角、字阶、缓动曲线与玻璃拟态参数须收敛至集中管理的 Design Tokens（与根目录 `DESIGN.md` 视觉语言保持一致）。
- 组件样式禁止散落硬编码魔法色值；暗色主题通过 `[data-theme="dark"]` 覆写语义 Token 实现。

### 1.4 深浅色主题同步机制
- 首屏解析优先级严格遵循：**`localStorage.getItem('fvd-theme')` > `window.matchMedia('(prefers-color-scheme: dark)')` > 默认浅色**。
- `index.html` 头部内联脚本与 React 应用初始状态必须保持完全一致，杜绝首屏浅深色闪烁（FOUC）。
- 切换主题时，必须同步更新 `document.documentElement[data-theme]`、持久化至 `localStorage`，并通过 `postMessage({ type: 'fvd-theme', theme }, '*')` 通知所有当前可见的演示 `iframe`。

### 1.5 字体系统规范（纯现代无衬线 + 中文兜底等宽）
- **双字体栈全站统一**：主站（`src/styles/tokens.css`）与所有单期 `issues/*/demo.html` 必须使用完全一致的双字体令牌，通过 Google Fonts 异步加载 `Inter`、`Noto Sans SC`、`JetBrains Mono`（`display=swap`），离线及首屏无缝回退系统黑体：
  - `--font-sans: 'Inter', 'PingFang SC', 'Noto Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, -apple-system, sans-serif;`
  - `--font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', monospace;`
- **禁止衬线体与中文宋体回退**：全站与单期 `demo.html` 严禁引入 `Fraunces`、`Georgia`、`Songti SC`、`STSong` 或 `--font-serif`（已由 `src/styles/styles.test.ts` 与 `scripts/validate-topics.mjs` 自动化门禁强制拦截）。大标题与组件标题统一使用 `var(--font-sans)`，搭配 `600/700` 稳重字重与 `-0.02em ~ -0.03em` 微收字距。
- **中文控件禁用等宽体**：包含中文的按钮、图层开关胶囊、选项卡、表单标签与诊断提示条必须使用 `var(--font-sans)`，严禁整颗控件套用 `var(--font-mono)`；`var(--font-mono)` 仅用于纯代码片段、期号/日期、键帽、数值及英文语法术语胶囊。正文说明中的行内 `<code>` 统一采用微胶囊样式（淡中性底色、细边框、圆角、深浅色适配）。

### 1.6 列表视图固定列轨道规范
- 紧凑名录视图（`ArchiveListView` / `.list-row-main`）在桌面端采用固定轨道表格式 CSS Grid 左对齐布局，确保 4 列信息跨行严格垂直对齐，不被不同长度的分类胶囊顶偏：
  1. **期号 + 日期（`.mono-id`）**：固定列宽（如 `148px`）+ `font-variant-numeric: tabular-nums` + `white-space: nowrap`；
  2. **分类胶囊（`CategoryBadge`）**：固定列宽（如 `118px`）+ `justify-self: start`；
  3. **中文标题（`.list-row-title`）**：清晰上下限轨道（如 `minmax(156px, 200px)`）+ `justify-self: start; text-align: left;`；
  4. **核心语法胶囊（`.term-pill`）**：`minmax(110px, 1fr)` + `justify-self: start`；
  - 右侧操作按钮组（`.list-row-actions`）保持右对齐与稳定间距。
- 响应式折叠严格遵循 `{1200, 960, 720, 480}px` 四档标准断点，在窄屏下优雅换行堆叠，无水平溢出与文字截断。

---

## 2. UX 标准（交互性能与稳定性）

### 2.1 画廊卡片真实缩略图与可视区按需挂载
- 画廊归档卡片保留真实可渲染的 `demo.html?thumb=1` `iframe` 缩略图，避免静态截图与实际交互效果脱节。
- 已在**阶段 3** 落地基于 `IntersectionObserver` 的 `src/hooks/useInViewport.ts`（默认 `rootMargin: '280px 0px'` 提前预热，无 `IntersectionObserver` 环境自动降级返回 `true`）：
  - `CardThumbnail` 仅在卡片进入可视区附近（`inViewport === true`）时挂载 `<iframe>`，离开可视区后自动卸载 `<iframe>` 并回落至轻量骨架占位（`thumb-skeleton`），确保归档扩展至 50～100 期时页面始终只保留极少数活跃 `iframe`。
  - 缩略图首次挂载时使用当前 `theme` 快照拼装 `src="${item.demoPath}?thumb=1&theme=${mountTheme}"`（切换主题时不变更 `src` 以杜绝重载闪烁），并在 `onLoad` 及后续主题变化时通过 `postMessage({ type: 'fvd-theme', theme }, '*')` 无闪烁同步深浅色。

### 2.2 跑马灯数据驱动
- 顶部前端工艺概念跑马灯（`CraftMarquee`）由 `topics.json` 动态驱动生成，点击任意词条均保证命中 ≥1 期内容（**阶段 2** 已实施）。

### 2.3 Observer 与 Timer 零泄漏
- 任何 `ResizeObserver`、`IntersectionObserver`、`MutationObserver`、`setInterval`、`setTimeout` 与全局事件监听器，必须在以下时机严格清理（`disconnect()` / `clearInterval()` / `removeEventListener()`）：
  1. 关联目标元素或 `iframe` 重新加载（`onLoad`）之前；
  2. 当前展示期数、视图或路由状态切换时；
  3. 组件卸载（`useEffect` cleanup）时。

---

## 3. DX 标准（可维护性与自动化门禁）

### 3.1 代码模块化拆分
- `src/App.tsx` 与原单文件 `src/styles.css` 均已按领域与视图边界模块化拆分为独立组件、Hooks 与样式分片。
- **TypeScript / React 单文件行数上限：`<= 350` 行**（`App.tsx` 模块化拆分已在**阶段 2** 完成，新增组件与 Hooks 均须遵守）。
- **样式模块化分片（`src/styles/`）**：已在**阶段 3** 拆分为 9 个语义模块，通过 `src/styles/index.css` 按确定层叠顺序导入：
  1. `tokens.css`：浅色/深色主题令牌、四维语义色板、圆角与阴影令牌
  2. `base.css`：Reset、字体、容器、通用按钮/徽章/骨架屏、`:focus-visible`
  3. `topbar.css`：顶栏、Glass Dock、Radix Tooltip、滚动进度条、排期气泡、跑马灯
  4. `stage.css`：Hero 展台、Demo 详情页头部与导航、视口切换器、`iframe` 舞台
  5. `docs.css`：四维体验拆解、公式胶囊链、DO/DON'T 状态胶囊、折叠 Prompt 卡
  6. `gallery.css`：归档头、分类筛选条、Bento 卡片网格、缩略图、List 名录视图、空态
  7. `overlays.css`：命令搜索弹窗、四维速览抽屉、全局 Toast
  8. `footer.css`：多栏编辑风底栏
  9. `motion-a11y.css`：`prefers-reduced-motion` 全局动效与无障碍降级

### 3.2 自动化三道质量门禁
本地开发提交前与 GitHub Actions PR/Main CI 均须完整通过 `npm run check`，依次执行三道门禁：

1. **`npm run validate:topics`**：校验 `topics.json` 数据契约、字段字数红线、路径存在性以及所有期数 `demo.html` 的单文件自包含与字体契约（禁止外链非 Google Fonts 样式、禁止引入 `Fraunces`）。
2. **`npm test`**（`vitest run`）：运行核心格式化与解析单测、跑马灯与检索 100% 命中回归测试、以及 `src/styles/styles.test.ts` CSS 模块结构、4 档断点与纯现代无衬线字体门禁测试。
3. **`npm run build`**（`tsc -b && vite build`）：TypeScript 严格类型检查与生产构建打包校验。

---

## 4. AX 标准（无障碍与包容性体验）

### 4.1 弹窗与抽屉焦点管理
- 命令面板搜索弹窗与四维速览抽屉打开时，必须将焦点移入对话容器内部并实施**焦点陷阱（Focus Trap）**（`Tab` / `Shift+Tab` 循环在容器内）。
- 关闭弹窗或抽屉（`Esc`、点击遮罩或关闭按钮）后，必须将焦点精确**归还**至触发打开的元素（**阶段 2** 已通过 `useFocusTrap` 落地）。

### 4.2 减弱动效尊重
- 主站应用根节点已包裹 `<MotionConfig reducedMotion="user">`（**阶段 2** 已落地），与 CSS `@media (prefers-reduced-motion: reduce)` 共同响应系统级减弱动效偏好。

### 4.3 合法语义嵌套
- 严禁出现非法嵌套交互元素（如在 `role="button"` 容器内部嵌套原生 `<button>` 或 `<a>`）。卡片点击区域与收藏等独立操作按钮已通过平级定位分离语义结构（**阶段 2** 已改造）。

---

## 5. 单期 `demo.html` 自包含契约

每一期位于 `issues/<id>-<slug>/demo.html` 的交互小样必须满足以下硬性契约：

1. **单文件完全自包含**：
   - 所有交互样式、控件皮肤与脚本内联在同一 `demo.html` 文件中，离线直接双击打开亦可完整运行。
   - **禁止外链本地或第三方组件 CSS**（严禁引用 `demo-controls.css` 或外部 UI 框架样式表）；仅允许引入 Google Fonts 字体样式表（`fonts.googleapis.com`），且须统一加载 `Inter` + `Noto Sans SC` + `JetBrains Mono`（`display=swap`），禁止引入 `Fraunces` / 中文宋体回退，离线时由本地双字体栈优雅兜底。
2. **嵌入与缩略图模式支持**：
   - 支持 `?embed=1`：隐藏独立页顶栏、收敛外边距以适配画廊主展台与详情页无缝嵌入。
   - 支持 `?thumb=1`：在 `embed` 基础上隐藏参数控制栏、铺满展示核心视觉区，作为画廊卡片实时缩略图。
3. **深浅色主题联动**：
   - 支持 URL 参数 `?theme=dark` 与 `localStorage`（`fvd-theme`）初始化暗色态。
   - 监听 `window.addEventListener('message', ...)` 并响应 `{ type: 'fvd-theme', theme: 'light' | 'dark' }` 消息实时切换主题。
4. **精致自定义控件**：
   - 禁用浏览器默认丑陋的原生 `input[type="range"]` 与 `input[type="checkbox"]` 外观，须提供自定义轨道、滑块及 `:focus-visible` 焦点态。
5. **减弱动效降级**：
   - 必须包含 `@media (prefers-reduced-motion: reduce)` 样式或等效降级逻辑，关闭非必要过渡与持续动画。

---

## 6. `topics.json` 字段字数与格式规范

`topics.json` 作为每日视觉画廊的唯一索引源，由 `scripts/validate-topics.mjs` 强制校验以下红线（所有已发布期数必须 100% 通过）：

| 字段 | 类型与格式要求 | 硬性长度 / 数量限制 | 说明 |
| --- | --- | --- | --- |
| `id` | 字符串 `/^\d{3}$/`，全局唯一 | 固定 3 位数字 | 如 `"001"`、`"004"` |
| `date` | 合法日期字符串 `YYYY-MM-DD` | 固定 10 字符 | 须为真实日历日期 |
| `category` | 枚举值 | 4 选 1 | 仅限 `'视觉质感'`、`'微交互与动效'`、`'布局与结构'`、`'B端实战'` |
| `title` | 非空中文/双语标题 | `2 ~ 12` 字符 | 卡片与详情页主标题 |
| `term` | 非空核心英文/技术术语 | `1 ~ 22` 字符 | 如 `backdrop-filter`、`Layered Shadow` |
| `summary` | 非空一句话价值提炼 | `1 ~ 36` 字符 | 严控单行/双行溢出 |
| `principle` | 非空核心公式链（推荐 `A = B + C；切忌…`） | `20 ~ 96` 字符 | 配合 `parsePrinciple` 渲染公式胶囊与避坑提示 |
| `notes.{ui,ux,dx,ax}` | 四个维度均必填；中文/英文分号分隔（忽略括号与反引号内分号） | **1 句金句（`<= 20` 字符）+ `1 ~ 2` 条要点（每条 `<= 36` 字符）**；单维总长 `<= 76` 字符 | 与 `parseDimensionStructured` 卡片/抽屉等高排布严格对齐 |
| `usage.{good,avoid}` | 均必填；顿号/分号分隔 | 单项总长 `<= 48` 字符；分隔后 `2 ~ 5` 项 | 渲染为 DO / DON'T 胶囊 |
| `tags` | 字符串数组 | `2 ~ 4` 项，不区分大小写去重，单标签 `<= 20` 字符 | 用于卡片标签与快捷检索 |
| `promptRecipe` | 非空可直接复制给 AI 的实战指令 | `80 ~ 320` 字符 | 信息密实、含关键 CSS/无障碍约束 |
| `demoPath` / `docPath` | 相对仓库根目录路径 | 文件必须真实存在 | `demoPath` 指向单期 `demo.html`，`docPath` 指向 `README.md` |

---

## 7. 三阶段优化路线图

| 阶段 | 主题 | 核心目标 | 当前状态 |
| --- | --- | --- | --- |
| **阶段 1** | 标准文档入库 + 自动化质量门禁与单测 + 核心 Bug 修复 | 沉淀 `STANDARDS.md`；落地 `validate-topics.mjs`、`vitest` 单测与 `npm run check`；修复 `ResizeObserver` 泄漏与系统暗色偏好同步、清理 `public/demo-controls.css`；升级 GitHub Actions PR 校验门禁 | **已完成** |
| **阶段 2** | 架构模块化拆分 + 图标统一 + 无障碍加固 + 跑马灯数据驱动 | 按 `<= 350` 行拆分 `App.tsx` 为独立 Hooks 与视图组件；全站迁移至 `@phosphor-icons/react` 并移除 `lucide-react`；跑马灯基于 `topics.json` 数据驱动；补齐 `<MotionConfig reducedMotion="user">`、`useFocusTrap` 与消除卡片缩略图非法嵌套交互元素 | **已完成** |
| **阶段 3** | 样式模块化拆分 + 画廊可视区按需挂载与体验精修 | `styles.css` 按域拆分为 `src/styles/` 9 大模块并收敛为 4 档统一断点；新增 `useInViewport` 实现卡片缩略图 `iframe` 可视区按需挂载/回收与深浅色 `postMessage` 无闪烁联动；补齐 CSS 断点自动化门禁测试 | **已完成** |
