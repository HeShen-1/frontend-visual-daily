# #010 滚动驱动动效（Scroll-Driven Animations）

- **在线交互 Demo**：https://visual.riverkits.com/issues/010-scroll-driven-animations/demo.html
- **分类**：微交互与动效
- **日期**：2026-12-20

## 术语名片
- **滚动驱动动效（Scroll-Driven Animations / `animation-timeline`）**：用容器滚动位置替代传统时钟（秒）作为 CSS 动画的进度条，滚到哪一帧就停在哪一帧，松手可逆、合成器线程直驱。
- **滚动进度时间轴（Scroll Progress Timeline / `scroll()`）**：将整个可滚容器从 `0%` 到 `100%` 的滚动比例直接绑定给动画，最适合顶部阅读进度条与吸顶头图缩放。
- **视图进度时间轴（View Progress Timeline / `view()` + `animation-range`）**：追踪单个元素进入、穿过与离开视口的生命周期，用 `entry 0% cover 38%` 精准划定入场起止区间。

## 核心原理一句话
丝滑滚效 = **`scroll()` 进度** + **`view()` 区间** + **合成器直驱**；切忌用 JS `scroll` 改布局致主线程掉帧。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**动效与滚动位移一一咬合**
  - 顶部进度条用 `scaleX()` 绑定 `scroll()`，消除改 `width` 触发重排带来的抖动锯齿；
  - 卡片随 `view()` 进度渐进抬升与淡入，告别传统到阈值才突然弹出的生硬断层。
- **UX（体验）**：**双向可逆跟手掌控滚动节奏**
  - 手指或滚轮上滑回拉时动效丝滑倒放，保持连贯空间感，不再出现触发一次就僵住的单向尴尬；
  - 脱离主线程独立运行，即便页面后台存在繁重渲染或脚本计算，滚动反馈仍稳守 `60fps`。
- **DX（实现要点，点到为止）**：**纯 CSS 零监听驱动滚动**
  - `scroll(nearest)` 绑定最近滚动容器总进度，`view()` 绑定元素自身进出视口的相对轨迹；
  - 用 `animation-range: entry 0% cover 38%` 收敛入场节奏，外层以 `@supports (animation-timeline: view())` 渐进增强兜底。
- **AX（无障碍与键盘体验）**：**严控晕动症并保默认可读**
  - 在 `@media (prefers-reduced-motion: reduce)` 下直接关闭位移动画并停留在清晰可见终态，避免大面积视差引发前庭眩晕；
  - 严禁把默认样式写死 `opacity: 0` 而无 `@supports` 隔离，确保不支持该特性的浏览器内容永远可见。

## 使用边界
- **适合**：文章顶部阅读进度条、产品着陆页视差叙事、卡片入场渐进揭示、长表单章节导航联动
- **避免**：高频录入表单区、大段连续正文位移、无降级隐身关键内容、易眩晕大屏旋转

## AI Prompt Recipe（直接复制给开发 AI）
> 请用 CSS 滚动驱动动效实现进度条与卡片入场（禁 JS scroll）：① 用 @supports (animation-timeline: view()) 包裹，默认保持可见；② 进度条用 scaleX() 绑 animation-timeline: scroll(nearest)；③ 卡片用 animation-timeline: view() 与 animation-range: entry 0% cover 38%，仅改 transform/opacity；④ 减弱动效下关动画直显终态。
