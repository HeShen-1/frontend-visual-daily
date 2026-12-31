# #022 微噪点薄膜质感（Noise Grain Texture）

- **在线交互 Demo**：https://visual.riverkits.com/issues/022-noise-grain-texture/demo.html
- **分类**：视觉质感
- **日期**：2027-01-01

## 术语名片
- **微噪点薄膜质感（Film Grain / Noise Texture）**：在渐变卡片、深色头图或磨砂玻璃表面叠加一层极低透明度的细腻随机颗粒膜，消除纯数码渐变带来的廉价塑料感，模拟纸张、胶片与阳极氧化金属的温润触感。
- **抖动防色带（Anti-Banding Dithering）**：人眼在暗色或低饱和大跨度渐变上容易看出 8-bit 阶梯状色块断层（Color Banding）；加入 `3%~5%` 极微随机噪点即可自然打散色阶边界。
- **内联分形噪点（SVG `feTurbulence` · `fractalNoise`）**：无需下载高体积 PNG 噪点图，直接用不足 300 字节的内联 SVG 滤镜生成可无缝平铺（`stitchTiles="stitch"`）的 200px 微粒贴图，零 HTTP 请求复用整站。

## 核心原理一句话
高级材质 = **`SVG` 细噪点** + **`overlay` 混合** + **`3~5%` 低透明**；切忌高透明糊字发脏，或直接引入大图噪点。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：**微粒抖动打散渐变色带与塑料感**
  - 设 `overlay` 混合配 `3~5%` 低透明（浅色纸面推荐 `soft-light`）；
  - 模拟纸张与磨砂金属的温润表面触感，显著提升大面积深色块完成度。
- **UX（体验）**：**提升画面高级感且不干扰阅读视线**
  - 噪点层置于文字层下方（`z-index` 隔离），防止正文与图标边缘发糊；
  - 仅点缀头图、品牌海报与重点卡片，避免整页铺满带来视觉噪杂。
- **DX（实现要点，点到为止）**：**内联 SVG 零请求复用整站材质**
  - 用 `fractalNoise`（`baseFrequency="0.8"`、`numOctaves="3"`）转内联 `data URI` 贴图平铺；
  - 配 `200px` 静态瓷砖与 `pointer-events: none`，严禁逐帧动画重算滤镜拖垮帧率。
- **AX（无障碍与键盘体验）**：**轻透颗粒稳守文字对比度与流畅度**
  - 前景正文稳守 `WCAG AA (>=4.5:1)` 对比度，避免底噪过重侵蚀可读性；
  - 装饰伪元素标 `aria-hidden="true"`，并在 `prefers-contrast: more` 高对比度模式下自动隐藏。

## 使用边界
- **适合**：暗色渐变头图、品牌海报卡片、磨砂玻璃叠层、深色仪表盘底
- **避免**：大段正文底纹、高密度数据表、逐帧重绘噪点、高透明脏噪层

## AI Prompt Recipe（直接复制给开发 AI）
> 请为该渐变卡片叠加微噪点薄膜（Film Grain，禁大图与逐帧动画）：① 内联 SVG feTurbulence（fractalNoise、baseFrequency="0.8"、numOctaves="3"）转 200px data URI 伪元素平铺；② 设 overlay（浅底 soft-light）配 opacity:0.04，置文字下防糊字；③ 加 pointer-events:none 与 aria-hidden="true"；④ 守 WCAG AA(>=4.5:1)，高对比隐藏。
