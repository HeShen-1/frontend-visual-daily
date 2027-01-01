# #023 状态变形按钮（Morphing Button）

- **在线交互 Demo**：https://visual.riverkits.com/issues/023-morphing-button/demo.html
- **分类**：微交互与动效
- **日期**：2027-01-02

## 术语名片
- **状态变形按钮（Morphing Button / Stateful Button）**：让同一颗主行动按钮在「空闲 → 加载中 → 成功 / 失败 → 自动复原」四个状态之间平滑变形，把异步操作反馈闭环留在用户视线焦点上，无需跳转或弹出多余提示框。
- **叠层锁宽（`grid-area: 1 / 1` Width Lock）**：将按钮的所有状态槽位放进同一个 CSS Grid 单元格内叠放，隐藏态仅用 `opacity: 0` 而非 `display: none`，让浏览器自动按最宽文案撑开并锁定按钮宽度，零脚本彻底杜绝切换文案时把旁边按钮顶偏的布局偏移（CLS）。
- **无障碍伪禁用（`aria-disabled="true"` + `aria-busy="true"`）**：加载中不用原生 `disabled` 属性（原生禁用会立刻剥夺键盘焦点并让读屏静默），改用 `aria-disabled` 配合逻辑拦截重复提交，稳稳留住焦点。

## 核心原理一句话
丝滑状态钮 = **锁宽防跳** + **纵向微移切态** + **勾号描边**；切忌直接换文案顶歪邻钮，或设 `disabled` 丢焦点。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**四态丝滑变形且绝不顶歪邻钮**
  - 按下瞬间的 `:active { transform: scale(0.97); }` 给出清晰物理阻尼手感；
  - 成功态图标用 SVG `stroke-dashoffset` 顺滑绘出勾号，配翠绿微光强化完成确认感。
- **UX（体验）**：**原地闭环反馈彻底告别误连点**
  - 所有异步状态停留在点击时的同一视觉重心，视线无需四处找 Toast 确认结果；
  - 加载态自动拦截高频连点，成功或失败轻震停留 `1.6s` 后优雅回弹至空闲态。
- **DX（实现要点，点到为止）**：**四态状态机叠合成层零重排切态**
  - 按钮内层用 `display: inline-grid` 与 `grid-area: 1 / 1` 叠放各态文案，零 JS 测量自动锁宽；
  - 切态仅动画 `transform` 与 `opacity`（`220ms cubic-bezier(0.22, 1, 0.36, 1)`），全程合成器稳跑 60fps。
- **AX（无障碍与键盘体验）**：**加载锁定同时保住键盘焦点**
  - 用 `aria-disabled="true"` 与 `aria-busy="true"` 替代原生 `disabled`，键盘与读屏焦点不丢失；
  - 搭配 `aria-live="polite"` 礼貌播报终态结果，并在 `prefers-reduced-motion: reduce` 下关闭位移与描边动画。

## 使用边界
- **适合**：表单保存提交、一键复制链接、发布部署按钮、导出生成任务
- **避免**：页面跳转导航、超长耗时批处理、纯静态展示标签、高频连击计数器

## AI Prompt Recipe（直接复制给开发 AI）
> 请将该按钮改为状态变形按钮（Morphing Button，禁挤跳邻钮）：① 分 idle/loading/success/error 四态，用 grid-area:1/1 叠层自动锁宽；② :active 设 scale(0.97)，切态用 220ms cubic-bezier(0.22,1,0.36,1) 纵移淡入，成功勾号用 stroke-dashoffset 描边；③ 加载用 aria-disabled 与 aria-busy 拦截连点保焦点，配 aria-live 播报，减弱关位移。
