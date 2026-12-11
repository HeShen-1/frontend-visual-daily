# #001 玻璃拟态（Glassmorphism）

- **在线交互 Demo**：https://heshen-1.github.io/frontend-visual-daily/issues/001-glassmorphism/demo.html
- **分类**：视觉质感
- **日期**：2026-12-11

## 术语名片
- **玻璃拟态（Glassmorphism）**：模拟磨砂玻璃悬浮在彩色/图片背景之上的层次效果。
- **背景滤镜（`backdrop-filter`）**：只模糊元素**背后**透出来的画面，而不模糊元素自身文字的核心属性。
- **边缘高光描边（Specular Rim Highlight）**：卡片四周尤其是顶部 1px 的亮色半透明边框 + 内阴影高光，用来模拟玻璃切面反光，是区分「廉价半透明」和「高级磨砂玻璃」的分水岭。

## 核心原理一句话
高质量毛玻璃 = **半透明渐变底色** + **背后景深模糊与饱和度提亮（`blur` + `saturate`）** + **1px 顶部高光描边（Specular Rim）** + **柔和环境投影**；缺了 `saturate()` 会发灰，缺了 1px 高光边会显得糊成一团。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：底层背景必须有明暗或色彩变化（光斑、渐变、图片），毛玻璃才显出景深；纯白或纯黑死板底色上做毛玻璃几乎看不出质感。
- **UX（体验）**：特别适合浮层元素（顶部吸顶导航 Sticky Header、弹窗 Modal、悬浮工具条 Floating Bar），让用户在看到浮层的同时仍能感知下方页面的空间上下文，减少割裂感。
- **DX（实现要点，点到为止）**：核心只靠 CSS 的 `backdrop-filter: blur(16px~20px) saturate(150%~180%)`、半透明渐变背景和 `inset 0 1px 0` 内高光；无需引入任何第三方库。
- **AX（无障碍与性能边界）**：
  - 文本与背景对比度仍需满足 **WCAG AA（≥ 4.5:1）**，高饱和花哨背景上要适当提高玻璃不透明度；
  - 大面积列表卡片同时开 `backdrop-filter` 会增加 GPU 合成开销，滚动容易掉帧，只用在少量关键浮层；
  - 需考虑不支持 `backdrop-filter` 时的降级底色（`@supports` fallback）。

## 使用边界
- **适合**：吸顶导航栏、快捷命令面板（Command Palette）、营销页关键数据卡、浮层气泡。
- **避免**：大段正文阅读区、高密度 B 端数据表格主体、纯白无纹理背景。

## AI Prompt Recipe（直接复制给开发 AI）
> 请给这个浮层卡片实现高级的玻璃拟态（Glassmorphism）视觉风格：使用 `backdrop-filter: blur(18px) saturate(165%)` 搭配斜向微透明渐变底色，加上 1px 半透明边框与 `inset 0 1px 0` 的顶部内高光描边（Specular Rim）以及柔和的环境投影；同时保证文字对比度满足 WCAG AA 可读性，并为不支持 `backdrop-filter` 的环境提供更高不透明度的降级背景。
