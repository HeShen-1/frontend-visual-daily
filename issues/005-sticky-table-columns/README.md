# #005 表格固定列与滚动影（Sticky Columns & Tabular Nums）

- **在线交互 Demo**：https://heshen-1.github.io/frontend-visual-daily/issues/005-sticky-table-columns/demo.html
- **分类**：B端实战
- **日期**：2026-12-15

## 术语名片
- **粘性固定列（Sticky Table Columns）**：横向滚动多列宽表时，用 `position: sticky` 把首列主键（单号/项目名）与尾列操作区钉在视口两侧，避免滚动两下就丢失上下文。
- **动态滚动边界影（Scroll-Driven Edge Shadow）**：只在「这一侧确实还有被隐藏列」时浮现柔和的线性渐隐阴影，滚回起点或触底自动隐去——既当「可横滚」视觉暗号，又不留死板脏黑线。
- **表格式等宽数字（Tabular Numerals / `tabular-nums`）**：让 `0–9` 占据完全相同的字符宽度并配合右对齐，确保金额、占比与编号在纵向扫描时小数点和千分位严丝合缝。

## 核心原理一句话
专业宽表 = **`sticky` 锁首尾列** + **动态滚动边界影** + **`tabular-nums` 右对齐**；切忌横滚丢主键、常驻黑影或数字左对齐。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**数值等宽右对齐配柔渐变影**
  - 所有金额、涨跌幅配 `font-variant-numeric: tabular-nums` 消除竖向错位；
  - 固定列边缘用多段低透明 `linear-gradient` 渐隐软影替代死板粗黑线，暗色模式同步压低边框存在感。
- **UX（体验）**：**横滚锁住主键并动态暗示余量**
  - 仅在 `scrollLeft > 0` 浮现左侧边界影、未触底时浮现右侧边界影，给用户最直觉的「左右还有数据」线索；
  - `tr:hover` 跨固定列与滚动区同步整行高亮，彻底避免宽表核对时看串行。
- **DX（实现要点，点到为止）**：**原生粘性定位驱动分层滚动**
  - 用 `position: sticky` 锁表头与首尾列，给固定单元格加不透明背景与分层 `z-index`（角格 > 固定列 > 表头），祖先容器禁用 `overflow: hidden`（改用 `overflow: clip`）；
  - 监听容器 `scrollLeft` 切换 `data-scroll-left` / `data-scroll-right`，伪元素零额外 DOM 渲染边界影。
- **AX（无障碍与键盘体验）**：**保留原生表格语义与键盘横滚**
  - 横向滚动容器补 `tabindex="0"` 与 `role="region"`，让键盘用户聚焦后直接用左右方向键横滚；
  - 保留原生 `<table>` 与 `scope="col"` 语义，并在 `prefers-reduced-motion: reduce` 下关闭阴影渐隐过渡。

## 使用边界
- **适合**：财务对账宽表、订单履约列表、审批台账明细、多指标对比矩阵
- **避免**：五列以内简表、固定列占超半屏、表格嵌套子表、纯展示卡片列表

## AI Prompt Recipe（直接复制给开发 AI）
> 请优化该 B 端宽表：① 用 `position: sticky` 锁首列主键与尾列操作区（分层 `z-index` + 不透明底色防透字，祖先用 `overflow: clip` 替 `hidden`）；② 按 `scrollLeft` 切换 `data-scroll-left/right`，仅在有隐藏列时于固定列边显柔和渐隐影；③ 金额与占比右对齐并配 `font-variant-numeric: tabular-nums`；④ `tr:hover` 跨固定区同步高亮，滚区补 `tabindex="0"` 支键盘横滚，减弱动效关过渡。
