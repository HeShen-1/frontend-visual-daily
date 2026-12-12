# #002 共享滑动胶囊（Shared Sliding Pill）

- **在线交互 Demo**：https://heshen-1.github.io/frontend-visual-daily/issues/002-sliding-pill/demo.html
- **分类**：微交互与动效
- **日期**：2026-12-12

## 术语名片
- **共享布局指示器（Shared Layout Indicator）**：把「当前选中态」从单个按钮自身的背景色中抽离出来，变成容器内一个独立共享的浮层滑块，切换时通过连续位移承接用户视线。
- **弹簧物理缓动（Spring Physics / Overshoot Easing）**：模拟真实弹簧受力的加速与阻尼减速（如刚度 `Stiffness` 与阻尼比 `Damping`），相比死板的 `linear` 匀速动画，起步干脆、落点柔和，且支持**中途点击随时打断转向**。
- **幽灵磁吸预览（Ghost Hover Preview）**：鼠标掠过未选中项时，底层先浮现一层极淡的半透明跟随底块，给点击操作提供「落点预告」。

## 核心原理一句话
丝滑导航切换 = **独立共享指示层（Shared Indicator）** + **实时几何测量（`offsetLeft / width`）** + **弹簧物理缓动（Spring Overshoot）** + **幽灵磁吸预览（Ghost Hover）**；切忌给每个按钮单独切 `background`（造成视觉瞬移断层）或使用死板的 `linear` 匀速过渡。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：胶囊滑块通过微投影（`0 2px 6px`）加 `1px` 内高光与凹槽托盘拉开前后景层次；面对不等宽文案标签时，滑块宽度同步平滑伸缩，配合半透明幽灵悬停底块提前预告落点。
- **UX（体验）**：共享滑块用连续运动轨迹替用户锚定视线，消除点击瞬间的闪烁跳跃感（空间连续性 Spatial Continuity）；下方内容区可联动 `8~12px` 同向微位移淡入，让视线顺着滑块运动方向自然落到新内容上。
- **DX（实现要点，点到为止）**：导航容器设 `position: relative`，放置一个绝对定位的共享滑块读取激活项的 `offsetLeft` 与 `offsetWidth`，用 `transform: translate3d()` 驱动硬件加速位移（或 React 中直接用 Framer Motion 的 `layoutId`），并用 `ResizeObserver` 兜底窗口缩放与字体加载后的尺寸变化。
- **AX（无障碍与性能边界）**：
  - 必须保留真实语义结构（`role="tablist"`、`role="tab"` 与 `aria-selected`）并支持左右方向键切换；
  - 共享滑块与幽灵底块仅作纯视觉装饰，必须声明 `aria-hidden="true"` 与 `pointer-events: none`，不遮挡点击与读屏；
  - 命中系统级减弱动态效果（`prefers-reduced-motion: reduce`）时，自动关闭滑行、回弹与内容位移动画。

## 使用边界
- **适合**：顶部或侧边主导航栏、分段控制器（Segmented Control）、数据看板筛选标签（Filter Pills）、定价页月付/年付切换器。
- **避免**：可自动折行的多排标签组（跨行斜飞轨迹杂乱）、超过 7 项的超长密集页签、不可点击的纯静态状态标签。

## AI Prompt Recipe（直接复制给开发 AI）
> 请把这个标签栏/分段切换器升级为「共享滑动胶囊（Shared Sliding Pill）」交互：不要直接切换单个按钮的 `background`，而是在相对定位的容器内放置一个绝对定位、`pointer-events: none` 且 `aria-hidden="true"` 的共享指示层，动态读取当前激活按钮的 `offsetLeft` 与 `offsetWidth`，通过 `transform: translate3d(x, 0, 0)` 与宽度过渡平滑滑向目标项；缓动采用带细腻减速或微回弹的弹簧曲线（若项目已用 Framer Motion 则使用 `layoutId` + `type: "spring", stiffness: 320, damping: 28`；原生实现可用阻尼弹簧或 `cubic-bezier(0.22, 1, 0.36, 1)`，时长 `240~300ms`），附带悬停时的半透明幽灵预览底块（Ghost Hover）与 `ResizeObserver` 尺寸同步；同时保持 `role="tablist"` / `aria-selected` 键盘左右方向键无障碍导航，并在 `prefers-reduced-motion: reduce` 下自动降级为无动画切换。
