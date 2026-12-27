# #018 数字滚轮过渡（Number Ticker）

- **在线交互 Demo**：https://visual.riverkits.com/issues/018-number-ticker/demo.html
- **分类**：微交互与动效
- **日期**：2026-12-28

## 术语名片
- **数字滚轮过渡（Number Ticker / Digit Odometer）**：将数值按十进制拆成独立的 `0–9` 竖向轮盘轨道，变化时仅靠纵轴平移动画平滑滚落至目标数字，赋予价格切换与数据看板精密的机械表盘质感（Stripe、Apple、Linear 高频细节）。
- **等宽数字（Tabular Figures / `tabular-nums`）**：开启 OpenType 等宽数字特性，让 `1` 与 `8` 占据完全一致的横向槽宽，杜绝数字变动时把后方单位、货币符号或涨跌标签挤得左右跳动。
- **边缘柔边羽化（Mask Aperture Feather）**：给滚轮视口叠加上下渐隐的 `mask-image`，让数字滚入与滚出时自然融进槽口，消除硬裁切边界感。

## 核心原理一句话
丝滑数滚 = **独立数位轮盘** + **`mask` 边缘羽化** + **`tabular-nums`**；切忌直接替换文本致宽度抖动，或让读屏连念十位数。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**机械表盘感兼具数字稳定度**
  - 上下配 `mask-image` 羽化滚入隐入，消除视口硬切线；
  - 加 `tabular-nums` 锁宽，彻底杜绝价格与指标左右跳位。
- **UX（体验）**：**直观传达数值增减的量级感**
  - 价目切换与收益跳动自带节奏与期待感，比瞬切更易感知变化幅度；
  - 右到左错峰滚位，低位快转、高位稳落，符合进位心理预期。
- **DX（实现要点，点到为止）**：**纯合成层纵滚零重排稳帧**
  - 拆 `0-9` 竖轨，仅改 `translateY` / `translate3d` 走 GPU 合成层；
  - 设 `line-height: 1` 锁 `1em` 轨高，避免硬编码像素随字号缩放错位。
- **AX（无障碍与键盘体验）**：**视觉轮盘与读屏文本彻底分离**
  - 滚轮轨道全部标 `aria-hidden="true"`，防止读屏把 `0123456789` 连成十位数朗读；
  - 另设 `sr-only` + `aria-live="polite"` 播报真实终值，`prefers-reduced-motion` 下直显结果。

## 使用边界
- **适合**：月付年付定价切换、核心指标数据看板、账户余额与收益卡、实时倒计时与计数
- **避免**：高频毫秒跳动日志、百行表格批量数字、长串订单编号文本、静态版本号与日期

## AI Prompt Recipe（直接复制给开发 AI）
> 请为该价格/KPI 数字实现滚轮过渡（Number Ticker，禁直接替换致抖宽）：① 容器设 tabular-nums 与 line-height:1，按位拆 0-9 竖轨，外槽高 1em、overflow:clip 并叠上下 mask-image 羽化；② 更新仅动画 translate3d(0,-N*1em,0)，460ms cubic-bezier(0.22,1,0.36,1) 右到左错峰 28ms；③ 轨道标 aria-hidden，另用 sr-only + aria-live 报终值，减弱动效直显。
