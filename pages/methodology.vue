<script setup lang="ts">
usePageSeo({
  title: '核验与测试方法论 | Clash机场导航 (clash-jichang.org)',
  description: '严格界定“参考资料整理”“URL 静态格式核验”与“多运营商长期实测”三类证据等级，避免将参考报价包装为实测结论。',
  canonicalPath: '/methodology/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '测试方法', path: '/methodology/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">测试方法</li>
      </ol>
    </nav>

    <article class="lab-panel prose">
      <h1 style="margin-top: 0;">证据分级、核验口径与实测标准</h1>

      <h2>一、三类证据等级严格区分</h2>
      <table>
        <thead>
          <tr>
            <th>证据等级标识</th>
            <th>实际含义与核查方式</th>
            <th>允许的表述边界</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>tls_and_source_checked</code></td>
            <td>已完成 HTTPS HEAD 与 TLS 证书真实探测（2026-12-09），且与多源公开名称匹配</td>
            <td>可说明网站在线及证书有效，但套餐价格与性能仍标明“援引参考快照，未实测速度”</td>
          </tr>
          <tr>
            <td><code>source_record_only</code></td>
            <td>仅依据参考站（clash-jichang.com/airport/）提取结构化价格与声明字段</td>
            <td>须明确标注“参考资料整理”，未知协议、设备限制等保留为 <code>null</code></td>
          </tr>
          <tr>
            <td><code>flagged_security / defunct / high_risk</code></td>
            <td>含 HTTP、裸 IP、异常端口、同域名疑似重复或已跑路/高危警告</td>
            <td>锁定可点击跳转，仅展示审计告警与历史记录</td>
          </tr>
        </tbody>
      </table>

      <h2>二、未来真实测速纳入标准（未实测绝不虚报）</h2>
      <p>
        本站若后续发布真实节点测速数据，必须完整附带：测试日期与时段（区分闲时与晚高峰 20:00–23:00）、地区、基础运营商、物理接入方式（有线/5GHz/5G）、客户端与内核版本、样本量（$N \ge 30$）、本地基线及 P50/P95 分位数统计。当前所有未运行下单测速的页面均诚实标注为资料整理。
      </p>

      <h2>三、性能目标（Core Web Vitals 目标 vs 实测）</h2>
      <p>
        工程架构以 <strong>LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1</strong> 为优化目标（静态预渲染 + 零外部大字体包 + 零侵入式第三方脚本）。该指标为架构设计目标，实际数值以具体部署环境与真实设备测算报告为准。
      </p>
    </article>
  </div>
</template>
