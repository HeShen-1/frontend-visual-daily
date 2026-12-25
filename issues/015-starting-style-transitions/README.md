# #015 离散态入出过渡（@starting-style）

- **在线交互 Demo**：https://visual.riverkits.com/issues/015-starting-style-transitions/demo.html
- **分类**：微交互与动效
- **日期**：2026-12-25

## 术语名片
- **入场起始样式（Starting Style / `@starting-style`）**：为元素从 `display: none` 首次渲染那一帧声明初始视觉态，让浏览器有了补间起点，纯 CSS 即可丝滑入场。
- **离散属性过渡（Discrete Transitions / `transition-behavior: allow-discrete`）**：退场时自动把 `display: none` 延迟到过渡结束再切换，彻底告别 `setTimeout` 与 `transitionend` 清理竞态。
- **顶层离场守护（Overlay Transition / `overlay`）**：配合原生 `[popover]` 或 `<dialog>` 顶层元素，在退场动画期间保持置顶，避免刚点关闭就掉回底层被父容器裁切。

## 核心原理一句话
丝滑入出 = **`@starting-style` 起帧** + **`allow-discrete` 延隐** + **`overlay` 守顶层**；切忌写 `setTimeout` 凑退场致竞态闪烁。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**浮层显隐拥有自然呼吸起落**
  - 入场叠加 `translateY(12px)` 与 `scale(0.95)` 微抬轻放，建立浮层来源方向感；
  - 退场柔化收拢透明度与微位移，告别 `display: none` 的生硬闪现与瞬灭。
- **UX（体验）**：**消除弹窗闪现带来的视觉惊吓**
  - 快速连续开关时浏览器原生接管半途平滑折返，告别定时器错乱导致的状态卡死；
  - 退场时长设为入场的约 `72%`（如 `280ms` 入 / `200ms` 出），操作干脆利落不拖沓。
- **DX（实现要点，点到为止）**：**纯 CSS 接管隐现零定时器**
  - 在展开态内写 `@starting-style` 定义首帧样式，无需强制回流（`offsetHeight`）黑魔法；
  - 过渡列表追加 `display ... allow-discrete` 与 `overlay ... allow-discrete`，零 JS 监听即可优雅退场。
- **AX（无障碍与键盘体验）**：**渐进增强保可读并尊重减弱动效**
  - 不支持的旧内核自动回退即时显隐，关键浮层内容永远可正常触达不丢失；
  - `@media (prefers-reduced-motion: reduce)` 下直切无位移眩晕，关闭浮层（含 `Esc`）同步归还焦点至触发器。

## 使用边界
- **适合**：原生弹窗入出场、下拉操作气泡、侧边详情抽屉、轻量全局通知条
- **避免**：高频瞬时工具提示、超大面积全屏旋转、长列表批量显隐、需同步测高动画

## AI Prompt Recipe（直接复制给开发 AI）
> 请为该弹窗/浮层实现纯 CSS 离散态入出过渡（禁 setTimeout 凑退场）：① 隐态设 display:none; opacity:0; transform:translateY(12px) scale(0.95); ② 过渡加 opacity/transform 与 display/overlay 的 allow-discrete（入 280ms，出 200ms）；③ 显态内配 @starting-style 写起帧；④ 减弱动效关过渡，Esc 归还焦点，旧核自然直显。
