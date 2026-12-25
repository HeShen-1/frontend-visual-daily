# #016 滚动吸附卡轨（scroll-snap-type）

- **在线交互 Demo**：https://visual.riverkits.com/issues/016-scroll-snap-rail/demo.html
- **分类**：布局与结构
- **日期**：2026-12-26

## 术语名片
- **滚动吸附（Scroll Snap / `scroll-snap-type`）**：让横向卡片轨在松手后自动吸合到整张卡的对齐点，彻底告别自由滚动把卡片截成两半的凌乱感。
- **吸附对齐留白（Scroll Padding / `scroll-padding-inline`）**：为吸附落点预留与页面栅格一致的左/右内边距，避免卡片吸合后死死贴在容器边缘。
- **尾卡半露预告（Peek Affordance）**：刻意将卡片宽度控制在视口约 `72%~82%`，让右侧自然露出下一张卡的一角，用视觉线索直觉告诉用户「这里可以横滑」。

## 核心原理一句话
齐整卡轨 = **`scroll-snap` 吸附** + **`scroll-padding` 留白** + **半露预告卡**；切忌自由停靠截半卡，或满宽藏掉横滑线索。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**每张卡精准落位并半露下张**
  - 用 `scroll-padding-inline` 让吸附后的首卡严丝合缝对齐页边距；
  - 右端露出约 `20%` 下一张预告卡，无需生硬箭头也能提示可横滑。
- **UX（体验）**：**松手顺滑吸合告别半张裁切**
  - 关键卡片组加 `scroll-snap-stop: always`，防止触控板或手指快甩一次跳漏三四张；
  - 配合 `overscroll-behavior-x: contain` 锁住横滑边界，防止滑到头误触浏览器返回上一页。
- **DX（实现要点，点到为止）**：**纯 CSS 吸附零手写物理惯性**
  - 父容器设 `scroll-snap-type: x mandatory` 与 `scroll-padding-inline`，保留浏览器原生惯性手感；
  - 子卡片设 `scroll-snap-align: start` 与合理百分比宽度，零第三方轮播库依赖即可落地。
- **AX（无障碍与键盘体验）**：**鼠标键盘触控全端友好可控**
  - 桌面鼠标用户不便横滑，必配左右翻页按钮、位置指示点与容器 `tabindex="0"` 方向键支持；
  - `@media (prefers-reduced-motion: reduce)` 下将 `scroll-behavior` 切回 `auto`，规避平滑横滚晕动不适。

## 使用边界
- **适合**：商品推荐卡轨、新手引导步骤卡、数据指标横滑带、媒体画廊轮播
- **避免**：长文本阅读段落、多列财务宽表格、超宽异形大卡片、强随机自由画布

## AI Prompt Recipe（直接复制给开发 AI）
> 请将该横滑卡轨改用 CSS 滚动吸附：① 容器设 overflow-x:auto; scroll-snap-type:x mandatory; scroll-padding-inline:16px; overscroll-behavior-x:contain; 卡宽 76% 露 ~20% 下张预告；② 卡片设 scroll-snap-align:start; scroll-snap-stop:always 防跳卡；③ 补左右钮、tabindex="0" 与指示点，减弱动效关 smooth。
