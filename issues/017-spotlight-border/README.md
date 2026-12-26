# #017 聚光微光边框（Spotlight Border）

- **在线交互 Demo**：https://visual.riverkits.com/issues/017-spotlight-border/demo.html
- **分类**：视觉质感
- **日期**：2026-12-27

## 术语名片
- **聚光微光边框（Spotlight Border）**：让卡片边缘随着指针位置局部亮起一道 `1px` 流动高光，模拟光线掠过精密硬件棱角的质感（Linear、Raycast、Vercel 标志性细节）。
- **壳层差光缝（1px Shell Mask）**：用外层容器 `padding: 1px` 铺满径向渐变，内层用实色卡面遮住中间区域，只透出精准、同心且绝不引起抖动的 `1px` 边线。
- **跨卡连光（Shared Coordinate Spill）**：由父网格统一监听一次指针坐标并下发给所有相邻卡片，指针划过卡缝时周围卡片的边缘同步被点亮，建立空间整体感。

## 核心原理一句话
微光描边 = **`1px` 壳层差** + **径向指针光斑** + **极轻面光**；切忌悬停改边框宽致抖动，或过曝刺眼。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**精微边光勾勒卡片硬件质感**
  - 外壳亮底配 `1px` 内缩露出锐利光缝，外圆角严格等于内圆角加 `1px`；
  - 内层叠 `6%` 极轻面光，亮色克制通透、暗色层次分明不发脏。
- **UX（体验）**：**跨卡连光赋予网格空间连续性**
  - 指针掠过卡缝时相邻边缘同步点亮，自然引导视线流转；
  - 告别生硬整圈变色与悬停改 `border-width` 引发的布局微抖。
- **DX（实现要点，点到为止）**：**单监听驱动全网卡片零重排**
  - 父容器单绑 `pointermove` 批量写各卡相对 `--mx/--my` 变量，零布局回流；
  - 纯 `radial-gradient` 绘光并配 `requestAnimationFrame` 节流，稳守 `60fps`。
- **AX（无障碍与键盘体验）**：**键盘聚焦兜底并防动态眩晕**
  - 卡片支持键盘聚焦，`:focus-within` 下自动亮起静态焦点光与清晰轮廓；
  - `@media (prefers-reduced-motion: reduce)` 下停用指针追踪，正文严守 `WCAG AA (>=4.5:1)`。

## 使用边界
- **适合**：Bento 特性网格、定价方案对比卡、快捷工具入口墙、暗色仪表盘卡片
- **避免**：密集表单输入框、长文阅读卡片、低端移动端长表、高频刷新数据行

## AI Prompt Recipe（直接复制给开发 AI）
> 请为该 Bento 网格实现聚光微光边框（禁改 border-width 致抖动）：① 外壳设 1px padding，铺 radial-gradient(220px circle at var(--mx) var(--my), var(--glow), transparent 74%)，内层实底遮出 1px 同心边光；② 父网格单绑 pointermove（rAF 节流）写相对坐标实现跨卡连光；③ 叠 <=6% 极轻面光保 WCAG AA；④ :focus-within 补聚焦光，减弱动效停追踪。
