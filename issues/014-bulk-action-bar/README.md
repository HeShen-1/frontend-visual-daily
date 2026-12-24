# #014 批量悬浮操作坞（Bulk Action Bar）

- **在线交互 Demo**：https://visual.riverkits.com/issues/014-bulk-action-bar/demo.html
- **分类**：B端实战
- **日期**：2026-12-24

## 术语名片
- **批量悬浮操作坞（Bulk Action Bar / Floating Selection Dock）**：当用户在列表或表格中勾选 ≥1 条记录时，从视口底部平滑浮起的高对比度上下文胶囊工具条，让高频批处理动作触手可及。
- **半选三态（Indeterminate State / `aria-checked="mixed"`）**：全选复选框在「部分勾选」时呈现中间横杠（`—`），明确传达“当前仅选中子集”，区别于全空与全选。
- **零布局偏移（Zero CLS / Cumulative Layout Shift）**：勾选触发操作条时不挤占正常文档流，彻底避免插入顶部横幅把整张表格往下顶跳导致鼠标连点误触。

## 核心原理一句话
丝滑批处理 = **底部悬浮坞** + **三态半选** + **`CLS=0` 零挤跳**；切忌勾选插顶栏顶跳列表，或常驻禁用灰按钮。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**深色浮坞提纯批量焦点**
  - 选中数量使用 `tabular-nums` 等宽数字，连续加减勾选时胶囊宽度稳固不左右抖动；
  - 深色高对比胶囊悬停于容器底边，搭配选中行轻染色与底部预留安全区，不遮挡首列与末行。
- **UX（体验）**：**勾选零挤跳且随滚触手可及**
  - 告别在表头上方动态插入横条导致的 `CLS` 下沉误点，长列表滚到任意位置都能一键批处理；
  - 支持 `Shift+Click` 区间连选、`Esc` 一键清空，以及归档后的非阻塞撤回条（取代打断思路的 `confirm` 弹窗）。
- **DX（实现要点，点到为止）**：**集合状态派生三态与悬浮显隐**
  - 用 `Set` 维护已选 ID，由选中数量直接派生全选框 `indeterminate` 状态，无需手动同步多份布尔值；
  - 浮坞用 `position: sticky`（或容器底边绝对定位）贴底，空态收起时同步挂载 `inert` 防误聚焦。
- **AX（无障碍与键盘体验）**：**全选三态语义与礼貌计数播报**
  - 全选框同步设置 DOM `indeterminate` 属性与 `aria-checked="mixed"`，确保读屏准确播报“部分选中”；
  - 通过 `aria-live="polite"` 礼貌播报选中条数与批处理结果，`prefers-reduced-motion` 下关闭上浮位移动效。

## 使用边界
- **适合**：订单批量审批表、权限角色多选库、文件资源管理台、邮件工单收件箱
- **避免**：单选详情列表、五行内极简表、无批量操作表、高频行内编辑表

## AI Prompt Recipe（直接复制给开发 AI）
> 请为该 B 端多选表格实现批量悬浮操作坞（Bulk Action Bar）：① 禁用表头插横条挤跳，改用底部 sticky/absolute 悬浮胶囊坞（空态设 inert，勾选>=1 项以 240ms cubic-bezier(0.22,1,0.36,1) 上浮）；② 用 Set 存已选 ID，支 Shift 连选与 Esc 清空，计数配 tabular-nums；③ 全选同步 indeterminate 与 aria-checked="mixed"；④ 配 aria-live="polite"，减弱动效关位移。
