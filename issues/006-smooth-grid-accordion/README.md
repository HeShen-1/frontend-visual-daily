# #006 平滑网格折叠（Smooth Grid Accordion）

- **在线交互 Demo**：https://heshen-1.github.io/frontend-visual-daily/issues/006-smooth-grid-accordion/demo.html
- **分类**：微交互与动效
- **日期**：2026-12-16

## 术语名片
- **网格轨道高度过渡（CSS Grid `0fr → 1fr` Transition）**：把折叠容器声明为单列网格，用 `grid-template-rows: 0fr` 到 `1fr` 的原生轨道插值替代生硬的 `display: none` 或硬编码 `max-height`，无需 JS 测高即可贴合真实内容高度。
- **最小高度归零防撑开（`min-height: 0` Clip Guard）**：Grid 直接子项默认 `min-height: auto`，必须给中层包裹元素显式设置 `min-height: 0; overflow: hidden;` 并把内边距留给最内层，才能把折叠态彻底压到 `0px` 不露边。
- **惰性焦点锁（HTML `inert` Attribute）**：折叠面板收起后仍留在 DOM 中，给内容区挂上原生 `inert` 可一键阻断键盘 `Tab` 焦点与读屏访问，防止焦点掉进看不见的隐藏链接里。

## 核心原理一句话
平滑折叠 = **轨道 `0fr→1fr`** + **内层 `min-height: 0`** + **微位移淡入**；切忌写死 `max-height` 致延迟或截断。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**高度与透明度同步渐入无跳变**
  - 箭头 `rotate(180deg)` 配合 `cubic-bezier(0.22, 1, 0.36, 1)` 联动旋转，建立清晰的展开指向；
  - 展开叠加 `opacity` 与 `-5px → 0` 微位移淡入，消除内容从顶部「被闸门切开」的生硬感。
- **UX（体验）**：**零空转延迟且永不截断长文**
  - 彻底告别 `max-height: 500px` 收起时先在空白预算里「假死空等」数百毫秒，或文案超长被裁切的顽疾；
  - 展开态下即使内部动态追加内容（如 AI 流式思考过程），容器也能自然顺滑贴合真实高度。
- **DX（实现要点，点到为止）**：**纯 CSS 过渡无需测高度**
  - 外层过渡 `grid-template-rows: 0fr` 到 `1fr`，彻底省去 `scrollHeight` 读取与 `ResizeObserver` 胶水代码；
  - 严守三层结构：外层控 Grid 轨道、中层仅写 `min-height: 0; overflow: hidden`（禁放 `padding`）、内层放文案与内边距。
- **AX（无障碍与键盘体验）**：**收起锁焦点并尊重减弱动效**
  - 折叠区收起时动态添加 `inert`（配 `aria-hidden="true"`），杜绝键盘用户用 `Tab` 误聚焦到隐藏按钮；
  - 触发按钮配 `aria-expanded` 与 `aria-controls`，并在 `prefers-reduced-motion: reduce` 下关闭高度与位移过渡。

## 使用边界
- **适合**：FAQ 帮助折叠面板、侧栏二级菜单、AI 思考过程抽屉、高级筛选折叠区
- **避免**：整页视图切换、百条以上长列表、高频实时变高区、关键报错提示条

## AI Prompt Recipe（直接复制给开发 AI）
> 请用 CSS Grid 实现平滑折叠（禁 `max-height` 与 `display:none`）：外层 `display:grid; grid-template-rows:0fr` 过渡 `280ms cubic-bezier(0.22,1,0.36,1)`，展开切 `1fr`；中层设 `min-height:0; overflow:hidden`，`padding` 放内层防露边；联动箭头旋转与淡入；按钮配 `aria-expanded/controls`，收起加 `inert` 阻 Tab，减弱动效关过渡。
