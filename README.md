# ROUTE LAB 路由实验室

基于 **Nuxt 3 + TypeScript + 本地 Markdown + 原生 Web Platform API** 构建的网络接入与开放互联网独立研究工作台。

## 核心特性
- **双栏研究工作台视觉**：深松石绿 `#103D35`、柠檬黄 `#D8F451`、雾面白 `#F6F8F3`、墨绿 `#182621`，细线网格与 4–8px 小圆角，支持 `prefers-reduced-motion`、键盘导航与 320px 移动端抽屉。
- **合作席位与客观排序分离**：前三固定合作席位（极连云、光年梯、大佬云）与全库客观价格/倍率计算矩阵分离呈现；未核验或存在安全标记的服务商严格锁定外链 (`publishLink: false`)，已核验推广入口强制附带 `rel="sponsored noopener noreferrer"`。
- **静态预渲染与零 JS 可读**：全站所有规范路由、`sitemap.xml`、`rss.xml`、`robots.txt` 预渲染为纯静态 HTML，无需后端账户或数据库。
- **结构化研究与 189 项长尾问答**：涵盖 15 篇高证据研究报告、9 个高转化意图选购专题、9 款客户端矩阵、6 篇协议与线路分层研究及 189 项带独立锚点的长尾问答。

## 目录结构
- `assets/css/` — 设计 Token (`tokens.css`) 与工作台样式 (`main.css`)
- `components/` — 工作台壳层、需求分析器、FLIP 可排序表格、SVG 拓扑图、原生 `<dialog>` 搜索与对比抽屉
- `content/reports/` — 已完稿独立研究报告（Markdown + Frontmatter）
- `data/` — 清洗后的结构化数据（`providers.json`、`backlog.json`、`questions.json`、`logos.json` 等）
- `pages/` — 三组主路由（`/market/*`、`/lab/*`、`/world/*`）及 6 个治理页面
- `research/` — 原始输入归档、竞品去重报告、TLS/RDAP 审计日志与 SEO 映射 CSV
- `scripts/` — 数据构建、只读安全探针与端到端静态 HTML / 浏览器验收脚本
- `docs/` — Bing / IndexNow 配置说明与站点维护指南

## 常用命令
```bash
npm install               # 安装依赖
npm run dev               # 启动本地开发服务器
npm run build             # 服务端 SSR 生产构建
npm run generate          # 静态全站预渲染 (.output/public)
npm run preview           # 本地预览构建产物
npm test                  # 运行数据契约与安全门禁单元测试
npm run test:e2e          # 运行预渲染路由、HTML 可读性与浏览器交互验收
```
