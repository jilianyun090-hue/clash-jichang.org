# ROUTE LAB 路由实验室 — 维护与更新指南

## 1. 数据更新与安全门禁流程
1. 更新原始合作列表 `research/inputs/providers.json` 或新增参考套餐记录 `research/inputs/reference-catalog-47.md` 后，先执行只读安全核验：
   ```bash
   node scripts/audit-providers.mjs --live
   ```
2. 检查 `research/audits/provider-verification-log.json` 中的 `staticFlags` 与 `liveProbe`：
   - 凡出现 `NON_HTTPS`、`BARE_IP`、`UNUSUAL_PORT`、`DUPLICATE_HOST` 或高危/跑路标记，严禁在 `scripts/build-dataset.mjs` 放行 `publishLink: true`。
   - 必须人工核对官网注册界面身份与当前结算价格后，再在发布控制中解锁。
3. 重新生成规范化数据与冲突报告：
   ```bash
   npm run dataset:build
   ```

## 2. Logo 授权替换步骤
- `data/logos.json` 中所有 16 项候选项当前均为 `pending_permission`。
- 收到品牌方书面或明确授权后：将图像下载、压缩裁剪为本地 `public/logos/<slug>.webp`（建议 ≤ 20KB），更新 `data/logos.json` 状态为 `approved_local`，并在 `BrandMonogram.vue` 按条件优先加载本地已授权资源。

## 3. 2027 年度与待审核选题解锁
- 当前 `data/backlog.json` 中有 11 篇选题标记为 `draft_unindexed`（含《机场推荐2027：以可核查套餐为基础的服务索引》）。
- 仅在进入 2027 年且完成对应核验快照后，才可将新 Markdown 报告写入 `content/reports/` 并设 `status: published`，切勿提前发布年份跨期页面。

## 4. 全链路回归检查
每次数据或内容变更后执行：
```bash
npm test && npm run generate && npm run test:e2e
```
