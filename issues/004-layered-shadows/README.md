# #004 多层拟真阴影（Layered & Tinted Shadows）

- **在线交互 Demo**：https://heshen-1.github.io/frontend-visual-daily/issues/004-layered-shadows/demo.html
- **分类**：视觉质感
- **日期**：2026-12-14

## 术语名片
- **分层海拔阴影（Layered Elevation Shadows）**：不用单条粗暴的 `box-shadow` 硬撑立体感，而是模拟真实顶光照射，按距离指数级叠加 2~3 层深浅与模糊半径不同的阴影，兼顾边缘锐度与空气通透感。
- **本影与半影 + 负扩散（Umbra & Penumbra with Negative Spread）**：紧贴物体底部的短模糊暗影叫**本影（Umbra）**，向远处柔和消散的环境影叫**半影（Penumbra）**；给半影加上负的扩散值（如 `-12px`），能把阴影收拢在卡片正下方，消除卡片顶部和两侧泛出的「灰黑脏圈」。
- **同色系弥散投影（Hue-Tinted Shadow）**：真实世界里光线穿过或反射自彩色物体时会带上物体自身的色相；给品牌色主按钮混入同色相投影（而非死板的纯黑 `#000`），能让暖橙、绯红、靛蓝按钮像透光宝石一样干净清亮。

## 核心原理一句话
干净通透的立体层次 = **1px 接触微描边（`0 0 0 1px`）** + **紧贴接触本影（Umbra 短模糊）** + **负扩散环境半影（Penumbra 负 `spread`）** + **彩色表面同色系染色（Hue-Tinted Shadow）**；切忌单层大模糊纯黑 `rgba(0,0,0,0.3)` 无负扩散（四周泛出脏灰黑圈），且暗色模式下须改用顶部 `1px` 内高光与表面明度抬升代替加重黑影。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：真实顶光下的阴影按指数级分层递进——`0 0 0 1px` 接触环防止白底白卡边界糊化，近处靠 `0 3px 6px -2px` 锚定贴地感，远处靠 `0 20px 38px -12px` 负扩散收拢顶部脏边；彩色 CTA 按钮投影混入自身色相并叠一条 `inset 0 1px 0` 顶部受光边，彻底告别「AI 塑料脏黑影」。
- **UX（体验）**：阴影海拔（Elevation）是界面的空间语法而非装饰——静置卡片低伏克制（Resting）、悬停微抬暗示可交互（Raised）、模态弹窗与命令面板高浮抢占焦点（Floating），点击瞬间收紧阴影还能提供真实的物理按压确认感。
- **DX（实现要点，点到为止）**：在全局 Design Tokens 中固化 `--shadow-sm` / `--shadow-md` / `--shadow-lg` 三档海拔令牌；彩色按钮可直接用现代 CSS `color-mix(in oklch, var(--btn-bg) 38%, transparent)` 自动派生同色弥散阴影，无需为每种状态色手算 RGB。
- **AX（无障碍与暗场边界）**：
  - 切忌仅靠柔和阴影区分卡片与背景边界，必须搭配 `0 0 0 1px` 微描边，确保低对比度显示器或强光屏幕下轮廓依然清晰；
  - 暗色模式（Dark Mode）下深色画布会吞没黑影，应将卡片背景明度向上提亮一档，并叠加 `inset 0 1px 0 rgba(255,255,255,0.12)` 顶部受光高光边来交代前后层级；
  - 悬停抬升位移控制在 `1~2px`，并在 `prefers-reduced-motion: reduce` 下关闭位移动画仅保留边框高亮。

## 使用边界
- **适合**：Bento 便当盒悬浮卡片、彩色主行动按钮（Primary CTA）、下拉菜单与快捷命令面板（Popover / Command Palette）、可拖拽看板任务卡。
- **避免**：高密度 B 端数据表格内嵌单元格、深色背景上继续叠纯黑浓影、同一视口内混用多个冲突光源方向、仅靠 `1px` 分割线就已足够清爽的常规列表项。

## AI Prompt Recipe（直接复制给开发 AI）
> 请重构页面中悬浮卡片与彩色主按钮的阴影体系，去掉单层纯黑零扩散的脏阴影，改用模拟 90° 顶光的三层拟真海拔阴影（Layered Elevation Shadows）：① 白底卡片采用三层 `box-shadow` 叠加——第一层 `0 0 0 1px rgba(15, 23, 42, 0.06)` 作为接触微描边锚定轮廓，第二层 `0 3px 6px -2px rgba(15, 23, 42, 0.06)` 作为紧贴本影（Umbra），第三层 `0 18px 36px -10px rgba(15, 23, 42, 0.11)` 利用负扩散（Negative Spread）将半影收拢在卡片正下方，避免四周泛灰黑脏圈，并抽离为 `--shadow-sm` / `--shadow-md` / `--shadow-lg` 三档海拔令牌；② 彩色主行动按钮（Primary CTA）顶部叠加 `inset 0 1px 0 rgba(255, 255, 255, 0.28)` 受光内高光，底部投影使用 `color-mix(in oklch, var(--btn-bg) 40%, transparent)`（或对应品牌色 RGB）配合 `0 10px 22px -6px` 实现同色系弥散投影（Hue-Tinted Shadow），点击 `:active` 时收紧阴影模拟物理按压；③ 暗色模式下将卡片表面明度提亮一档，并改用 `inset 0 1px 0 rgba(255, 255, 255, 0.12)` 顶部高光边 + `0 0 0 1px rgba(255, 255, 255, 0.08)` 交代高度，同时在 `prefers-reduced-motion: reduce` 下禁用悬停位移动画。
