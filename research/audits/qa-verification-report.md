# ROUTE LAB 路由实验室 — 阶段 6：QA 测试、验收日志与部署指南

- **验收日期**：2026-12-09
- **项目目录**：`/Users/macbook/Desktop/clash-jichang.org`
- **构建栈**：Nuxt 3.21.11 + Nitro 2.14.0 + Vite 7.3.8 + Vue 3.5.47 + TypeScript

## 1. 实测验证结果汇总

| 验证项目 | 命令 | 实际结果 |
| :--- | :--- | :--- |
| 数据契约与安全门禁单元测试 | `npm test` (Vitest 3.2.7) | **6 / 6 通过**：56 家入库校验、3 家合作席位固定、全量原始 `registrationUrl` 与邀请码无篡改、高危/跑路/异常 URL `publishLink=false`、16 条待授权 Logo、60 选题含 2027 草稿不索引、189 项长尾问答 100% 映射 |
| 全站静态预渲染 | `npm run generate` | **通过**：1.108s 内完成 **263 个路由**（含三大整合支柱页 `/guide/cross-border/`、`/guide/proxy-science/`、`/guide/accelerator-hub/`、`404.html`、`sitemap.xml`、`rss.xml`、`robots.txt`、56 个品牌页、15 篇研究报告、9 个 fit 页、9 个客户端页、6 个网络专题、7 个问答主题页、5 个开放互联网目录与 6 个治理页） |
| 生产 SSR 服务构建 | `npm run build` | **通过**：成功生成 `.output/server/index.mjs`（总构建产物 3.87 MB / 867 kB gzip） |
| 本地 Dev & Preview 验证 | `nuxt dev` / `nuxt preview` | **通过**：均实际启动并实测返回 `HTTP 200` |
| 静态 HTML 与无 JS 可读性扫描 | `node scripts/e2e-verify.mjs --static-only` | **通过**：验证 `<title>`、`<h1>`、`description`、无查询参数 `canonical`、JSON-LD 结构化数据、无 JS 状态下 `<main>` 正文与导航完整可读、合作链接 `rel="sponsored noopener noreferrer"` 完整、跑路/高危/异常品牌零可点击链接、`sitemap.xml` 不含 2027 草稿与 `?` 参数 |
| Playwright Chromium 端到端交互与 320px 验收 | `npm run test:e2e` | **通过（零控制台错误）**：桌面 1280×800 首页、表头排序（`aria-sort` 更新）、`/` 键盘唤醒搜索并 `Esc` 一次关闭、对比抽屉展开与移除、需求分析器预算过滤、404 页面返回状态码 `404`、减少动效 `reducedMotion: 'reduce'` 下诊断台 URL 脱敏、320×568 移动端零横向溢出及导航抽屉开关 |

## 2. 已保存真实渲染截图

- 桌面首页（1280×800）：`research/audits/screenshots/desktop-home.png`
- 对比抽屉弹窗：`research/audits/screenshots/desktop-compare.png`
- 极连云品牌参数与证据账本页：`research/audits/screenshots/desktop-brand-jilianyun.png`
- 移动端窄屏（320×568）：`research/audits/screenshots/mobile-320-home.png`

## 3. 未解决问题与阻塞项

1. **RDAP / WHOIS 域名注册年限**：外部 `rdap.org` 返回 `HTTP 403`，本地 `whois` 仅返回 IANA 根提示，域名注册年份保持 `null`，未做猜测。
2. **前两套站点（Network Atlas / SIGNAL）源码缺失**：工作区未附带前两套线上源码，因此去重审计以已提供的 `dedup-audit.csv`、全新双栏研究工作台架构与视觉色系、以及全新结构化模板完成；待两套旧站点上线地址与正文就绪后需补做跨站正文相似度复核。
3. **第三方套餐实测与官方结算确认**：当前套餐价格与流量规则全部援引 `2026-12-09` 参考资料整理（已标注“参考资料整理，非多地测速”），待人工登录官方核验及授权后方可对除前三合作席位之外的目录品牌解锁直达外链；`logo-candidates.json` 中 16 张候选图均为 `pending_permission`，全站暂用本地合规几何 SVG 标识。
4. **未在线部署**：未配置生产服务器凭据，当前仅在本地环境完成预览与验收。

## 4. 生产部署步骤（静态托管或 Node SSR）

1. 复制 `.env.example` 为 `.env`，确认并填写 `NUXT_PUBLIC_SITE_URL=https://你的正式域名`（以及可选的 `NUXT_PUBLIC_BING_VERIFICATION`、`NUXT_PUBLIC_INDEXNOW_KEY`）。
2. 执行 `npm install && npm test && npm run generate`。
3. **静态部署**：将 `.output/public/` 目录上传至 Cloudflare Pages / Vercel / Nginx / 对象存储静态托管（配置 `404.html` 作为错误回退页）。
4. **Node SSR 部署**（可选）：执行 `npm run build` 后，使用 `node .output/server/index.mjs`（默认监听 3000 端口）运行。
5. 上线后按 `docs/seo-bing-indexnow-guide.md` 向 Bing Webmaster Tools 提交 `sitemap.xml`。
