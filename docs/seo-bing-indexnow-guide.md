# Bing Webmaster Tools 与 IndexNow 部署指南

## 1. 域名确认与绝对 URL 配置
本项目所有页面的 `<link rel="canonical">`、`og:url`、`BreadcrumbList` 结构化数据、`/sitemap.xml`、`/rss.xml` 与 `/robots.txt` 均读取环境变量 `NUXT_PUBLIC_SITE_URL`。
- 确认正式上线域名后，请在生产环境变量（或 `.env`）设置：`NUXT_PUBLIC_SITE_URL=https://你的正式域名`
- 重新执行 `npm run generate` 或 `npm run build` 即可将全部静态预渲染文件的绝对 URL 切换为确认域名。

## 2. Bing Webmaster Tools 接入步骤
1. 登录 Bing Webmaster Tools（https://www.bing.com/webmasters）。
2. 添加站点属性并选择「HTML Meta 标签验证」，复制 `content` 值写入环境变量 `NUXT_PUBLIC_BING_VERIFICATION`。
3. 重新构建后，提交站点地图：`https://你的正式域名/sitemap.xml`。
4. 切勿提交带筛选参数的 URL（`robots.txt` 已配置 `Disallow: /*?*`，全站筛选仅前端态运行）。

## 3. IndexNow 主动推送说明
1. 生成 32 位十六进制随机密钥，设置 `NUXT_PUBLIC_INDEXNOW_KEY=<你的密钥>`。
2. 在 `public/<你的密钥>.txt` 放置与文件名同内容的纯文本校验文件。
3. 每次仅针对新增或实质变更的规范 URL（例如新核验的品牌档案、新发布的年度报告）向 `https://api.indexnow.org/indexnow` 发送 POST 请求：
```json
{
  "host": "你的正式域名",
  "key": "<你的密钥>",
  "keyLocation": "https://你的正式域名/<你的密钥>.txt",
  "urlList": [
    "https://你的正式域名/",
    "https://你的正式域名/market/brand/jilianyun/"
  ]
}
```
4. 严禁高频批量重复提交未变更 URL，或提交草稿/高危 `noindex` 页面。
