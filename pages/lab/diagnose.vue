<script setup lang="ts">
usePageSeo({
  title: '连接故障诊断台与订阅令牌保护 | Clash机场导航 (clash-jichang.org)',
  description: '交互式代理故障排查树：逐级定位订阅更新失败、节点全红超时、DNS 污染与系统代理/TUN 冲突，并提供纯本地订阅 URL 脱敏自检工具。',
  canonicalPath: '/lab/diagnose/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '连接实验室', path: '/lab/network/iplc-iepl/' },
    { name: '连接诊断台', path: '/lab/diagnose/' }
  ]
})

const symptom = ref<'sub_fail' | 'all_red' | 'dns_fail' | 'slow_evening'>('sub_fail')

const DIAG_TREE = {
  sub_fail: {
    title: '订阅导入或更新失败（HTTP 403 / Timeout / 格式错误）',
    steps: [
      '先暂时关闭现有系统代理，确认直连或备用线路下能否访问机场最新备用面板域名。',
      '核对客户端是否开启了 User-Agent 匹配：若订阅要求 Clash YAML 而误在 v2rayN 直接粘贴，需切换解析类型或使用原生兼容客户端。',
      '切勿把报错的完整订阅链接粘贴给未知在线转换站或公共社群截图！'
    ],
    faqLink: '/lab/questions/troubleshooting/#q-043'
  },
  all_red: {
    title: '节点测速全红 / 连接超时（Timeout）',
    steps: [
      '检查设备系统时钟偏差是否超过 60 秒（Trojan / VMess / TLS 证书对时间极为敏感）。',
      '先 Ping 本地路由器网关（要求 < 3ms、0% 丢包），排除家里 Wi-Fi 断线或 2.4GHz 干扰。',
      '先手动更新一次订阅（避免使用已过期端口），若仍全灭请核实服务商是否更换域名或处于公告维护中。'
    ],
    faqLink: '/lab/questions/troubleshooting/#q-044'
  },
  dns_fail: {
    title: '节点延迟显示绿色，但浏览器网页无法打开或 AI 报错',
    steps: [
      '清理客户端与浏览器 DNS 缓存，排查是否出现 Fake-IP 网段残留或本地自定义 DNS 回环。',
      '检查规则顺序：是否将 `MATCH,DIRECT` 或 `GEOIP,CN,DIRECT` 错误放到了目标域名前方。',
      '检查是否同时开启了多个 VPN / TUN 工具或浏览器内置 DoH 导致路由抢占。'
    ],
    faqLink: '/lab/questions/troubleshooting/#q-041'
  },
  slow_evening: {
    title: '白天流畅，晚高峰 20:00–23:00 卡顿丢包',
    steps: [
      '按「跨运营商采样法」切换手机 5G 热点做对照，验证是否为家庭宽带国际出口拥塞。',
      '避免仅看单次 Ping 数值，改查连续 30 次请求的 P95 抖动与丢包率。',
      '优先切换到标明 BGP 中转优化或 IPLC/IEPL 专线节点，并避开高并发热门单节点。'
    ],
    faqLink: '/lab/questions/troubleshooting/#q-038'
  }
}

// 本地纯前端 URL 脱敏演示器（不发送任何网络请求）
const rawSubInput = ref('')
const redactedOutput = computed(() => {
  const val = rawSubInput.value.trim()
  if (!val) return ''
  try {
    const u = new URL(val)
    const maskedParams = new URLSearchParams()
    for (const [k] of u.searchParams.entries()) {
      maskedParams.set(k, '***REDACTED***')
    }
    const qs = maskedParams.toString()
    return `${u.protocol}//${u.host}${u.pathname}${qs ? `?${qs}` : ''}`
  } catch {
    return val.replace(/([?&](?:token|code|key|flag|auth)=)[^&\s]+/gi, '$1***REDACTED***')
  }
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li>连接实验室</li>
        <li aria-current="page">连接故障诊断台</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <h1 style="margin-top: 0;">代理连接故障树与订阅安全脱敏工具</h1>
      <p class="muted" style="margin-bottom: 0;">
        选择您遇到的连接现象查看分步排查路线；下方脱敏器完全在本地浏览器内存运行，不会向任何服务器上传输入内容。
      </p>
    </header>

    <section class="lab-panel" aria-labelledby="tree-heading">
      <h2 id="tree-heading">第一步：选择故障现象</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;">
        <button
          v-for="(item, key) in DIAG_TREE"
          :key="key"
          type="button"
          class="btn btn--sm"
          :class="{ 'btn--primary': symptom === key }"
          :aria-pressed="symptom === key"
          @click="symptom = key as typeof symptom"
        >
          {{ item.title.split('（')[0] }}
        </button>
      </div>

      <div class="lab-panel lab-panel--tinted">
        <h3>{{ DIAG_TREE[symptom].title }}</h3>
        <ol style="margin: 0 0 12px; padding-left: 20px;">
          <li v-for="(step, idx) in DIAG_TREE[symptom].steps" :key="idx" style="margin-bottom: 6px;">
            {{ step }}
          </li>
        </ol>
        <NuxtLink :to="DIAG_TREE[symptom].faqLink" class="btn btn--sm btn--primary">
          查看对应详细问答锚点 →
        </NuxtLink>
      </div>
    </section>

    <section class="lab-panel" aria-labelledby="redact-heading">
      <h2 id="redact-heading" style="margin-top: 0;">求助日志 / 订阅链接参数脱敏器</h2>
      <p class="muted">
        在社区提问或提交工单截图前，可在此去除 URL 中的敏感令牌参数（<code>token</code>、<code>code</code>、<code>auth</code>），防止流量被他人盗刷。
      </p>
      <div class="field-group">
        <label for="raw-sub-input">粘贴需要分享排障的链接（仅本地处理，请勿使用真实密码）</label>
        <input
          id="raw-sub-input"
          v-model="rawSubInput"
          type="text"
          class="field-input mono"
          placeholder="示例：https://example.com/api/v1/client/subscribe?token=secret12345"
        />
      </div>
      <div v-if="redactedOutput" class="lab-panel lab-panel--tinted" style="margin-top: 10px;">
        <span class="muted">安全脱敏结果：</span>
        <pre class="mono" style="margin: 4px 0 0; white-space: pre-wrap; word-break: break-all;">{{ redactedOutput }}</pre>
      </div>
    </section>
  </div>
</template>
