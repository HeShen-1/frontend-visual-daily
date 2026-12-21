# #011 锚点定位避让（CSS Anchor Positioning）

- **在线交互 Demo**：https://visual.riverkits.com/issues/011-anchor-positioning/demo.html
- **分类**：布局与结构
- **日期**：2026-12-21

## 术语名片
- **锚点定位（CSS Anchor Positioning / `anchor-name`）**：在 CSS 中为触发按钮起一个隐形坐标名（如 `--menu-btn`），让脱离文档流的浮层直接吸附在它周围，告别手动计算 `getBoundingClientRect()`。
- **方位区域（Position Area / `position-area`）**：把锚点四周切分为 3×3 九宫格（如 `bottom span-right` 表示锚点下方并向右延展），一行代码声明浮层首选落位。
- **自动翻转回退（Position Try Fallbacks / `position-try-fallbacks`）**：按顺序写好 `flip-block`（上下翻）、`flip-inline`（左右翻）等备选策略，浏览器一旦检测到撞边裁切即自动切换方位。

## 核心原理一句话
不裁切浮层 = **`anchor-name` 绑定** + **`position-area` 定位** + **`flip` 自动翻转**；切忌硬写 `top:100%` 撞边截断。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**浮层贴合锚点且撞边自动翻转**
  - 靠底自动翻至上方，贴右自动左移防截断，卡片与操作菜单在屏边依然完整得体；
  - 用 `margin` 留 `6~8px` 呼吸缝，让浮层与触发按钮拉开清晰的空间景深。
- **UX（体验）**：**消除下拉与气泡贴边被裁切**
  - 按钮靠近表格行尾、侧栏底边或随滚动移动时，关键操作项始终完整可见；
  - 由浏览器排版引擎实时贴合锚点跟走，彻底告别 JS 监听滚动导致的定位滞后漂移。
- **DX（实现要点，点到为止）**：**纯 CSS 声明取代定位计算库**
  - 用 `position-area` 声明默认方位，大幅减少对 Popper / Floating UI 等运行时坐标库的依赖；
  - 用 `position-try-fallbacks: flip-block, flip-inline` 声明撞边翻转顺序，外层配 `@supports` 渐进增强兜底。
- **AX（无障碍与键盘体验）**：**顶层防遮挡并保键盘语义**
  - 配合原生 HTML `popover` 属性渲染至 Top Layer 顶层，避免被父级 `overflow: hidden` 误裁切；
  - 保留触发按钮与浮层的语义关联，确保 `Esc` 键随时关闭、焦点平滑回退，并尊重减弱动效。

## 使用边界
- **适合**：下拉操作菜单、悬浮提示气泡、日期范围选择器、表格行内浮窗
- **避免**：整页居中模态框、全屏抽屉侧栏、需兼容超旧内核、无锚点独立弹窗

## AI Prompt Recipe（直接复制给开发 AI）
> 请用 CSS Anchor Positioning 重构浮层（禁硬写坐标）：① 按钮设 anchor-name:--btn，浮层设 position:fixed; position-anchor:--btn; position-area:bottom span-right; margin:6px；② 配 position-try-fallbacks:flip-block,flip-inline 撞边翻转；③ 搭 popover 进顶层防裁切；④ @supports 渐进增强，降级翻转并保 Esc 关闭。
