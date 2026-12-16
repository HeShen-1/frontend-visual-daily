# Frontend Visual Daily

每天早上 9:00 更新一期前端视觉质感、微交互与 B 端体验细节。

- **在线画廊（Cloudflare 主站）**：https://visual.riverkits.com/
- **备用镜像（GitHub Pages）**：https://heshen-1.github.io/frontend-visual-daily/（保持与 `main` 分支同步构建可访问）
- **内容节奏**：周二 / 四 B 端业务实战细节，其余日期通用视觉质感 / 微交互 / 布局轮换
- **四维视角**：UI（视觉） · UX（体验） · DX（原理与 AI Prompt Recipe） · AX（无障碍与兼容边界）

## 目录结构

```text
frontend-visual-daily/
├── index.html          # 在线画廊首页（自动读取 topics.json）
├── topics.json         # 已发布主题索引
└── issues/
    └── 001-<slug>/
        ├── README.md   # 讲解文档（术语、四维短评、AI Prompt Recipe）
        └── demo.html   # 零依赖可交互实时效果 Demo
```
