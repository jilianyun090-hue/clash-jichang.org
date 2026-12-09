<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    initialLayer?: 'app' | 'proxy' | 'tls' | 'transport' | 'exit'
  }>(),
  {
    initialLayer: 'transport'
  }
)

type LayerId = 'app' | 'proxy' | 'tls' | 'transport' | 'exit'

const activeLayer = ref<LayerId>(props.initialLayer)
const flowAnimated = ref(true)

const LAYERS: Record<
  LayerId,
  {
    code: string
    name: string
    role: string
    latencyImpact: string
    auditTip: string
    link: string
  }
> = {
  app: {
    code: 'L1 · APP/LOCAL',
    name: '本地应用与 Wi-Fi/DNS 入口',
    role: '发起 HTTP/HTTPS 或 QUIC 请求，本地网关与 DNS 解析策略决定请求是否先进入客户端规则引擎。',
    latencyImpact: '若本地 2.4GHz Wi-Fi 丢包或 Fake-IP 缓存错乱，在出墙前即已产生 10–100ms 额外抖动。',
    auditTip: '测速前先保证主路由网关 Ping < 3ms、0% 丢包；关闭浏览器非预期异步 DNS 冲突。',
    link: '/market/reports/exclude-local-wifi-interference/'
  },
  proxy: {
    code: 'L2 · CLIENT/RULE',
    name: '代理客户端规则命中与封装',
    role: '按自上而下「首命中原则」判断走 DIRECT 还是代理，并执行 Shadowsocks / Trojan / VLESS / Hy2 协议打包。',
    latencyImpact: 'TUN 模式增加一次虚拟网卡封包；规则顺序错误会导致内网地址误进代理或订阅域死锁。',
    auditTip: '将机场订阅面板域名设为前置 DIRECT，避免节点失效时订阅更新也同时失灵。',
    link: '/market/reports/rule-matching-order/'
  },
  tls: {
    code: 'L3 · TLS/HANDSHAKE',
    name: 'TLS 加密层与传输握手',
    role: '承担密钥协商、证书校验及伪装防探测职责（与代理协议内部的鉴权计费相互独立）。',
    latencyImpact: '标准 TLS 1.3 需 1 RTT 握手；Hysteria2 基于 UDP/QUIC 可减少首包往返，但需留意运营商 UDP 限速。',
    auditTip: '确认客户端支持服务商下发的新协议（如 VLESS Reality 需 Mihomo 或 Xray >= 1.8）。',
    link: '/lab/network/protocols-tls/'
  },
  transport: {
    code: 'L4 · LINE/BACKBONE',
    name: '直连 / BGP 中转 / IEPL·IPLC 专线',
    role: '决定流量如何跨越国际边界：直连走公网出口；BGP 走境内多线中转；IPLC/IEPL 走点对点内网电路。',
    latencyImpact: '决定晚高峰 20:00–23:00 的 P95 抖动幅度与丢包率核心差异。',
    auditTip: '无法仅靠面板文字验证专线真伪，需跨运营商对比闲时与晚高峰 P95 分位数与丢包。',
    link: '/lab/network/iplc-iepl/'
  },
  exit: {
    code: 'L5 · EXIT/ASN',
    name: '落地出口 IP 与 ASN 归属',
    role: '以节点所在地区公网 IP 向目标平台（Netflix / ChatGPT / GitHub）发起最终连接。',
    latencyImpact: '共享出口并发过高会触发平台人机验证、403 拦截或限频，即使传输延迟很低亦无法使用。',
    auditTip: '通过公开 ASN 查询核对是数据中心 IP 还是住宅/原生 IP，高敏感账号开启 2FA。',
    link: '/lab/network/ip-asn/'
  }
}

const current = computed(() => LAYERS[activeLayer.value])
</script>

<template>
  <section class="lab-panel" aria-labelledby="topology-title">
    <div class="lab-panel__header">
      <div>
        <h2 id="topology-title" style="margin: 0;">代理连接分层协议与流量流向示意（示意模型）</h2>
      </div>
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <span class="badge">点击节点切换层析说明</span>
        <button type="button" class="btn btn--sm" @click="flowAnimated = !flowAnimated">
          {{ flowAnimated ? '暂停流向动画' : '开启流向动画' }}
        </button>
      </div>
    </div>

    <div class="topo-svg-wrap">
      <svg
        viewBox="0 0 820 138"
        class="topo-svg"
        :class="{ 'topo-svg--animated': flowAnimated }"
        role="img"
        aria-label="代理连接五层结构示意图：本地应用、客户端规则、TLS加密、跨境线路、出口ASN"
      >
        <defs>
          <marker id="rl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#427F70" />
          </marker>
        </defs>

        <!-- 连接线 -->
        <line class="topo-flow-line" x1="146" y1="68" x2="178" y2="68" stroke="#427F70" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#rl-arrow)" />
        <line class="topo-flow-line" x1="306" y1="68" x2="338" y2="68" stroke="#427F70" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#rl-arrow)" />
        <line class="topo-flow-line" x1="466" y1="68" x2="498" y2="68" stroke="#427F70" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#rl-arrow)" />
        <line class="topo-flow-line" x1="626" y1="68" x2="658" y2="68" stroke="#427F70" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#rl-arrow)" />

        <!-- 5 个分层节点 -->
        <g
          v-for="(item, idx) in [
            { id: 'app', x: 16, label: '01 本地/DNS', sub: 'Wi-Fi · 系统路由' },
            { id: 'proxy', x: 178, label: '02 规则/协议', sub: '分流 · TUN · 封包' },
            { id: 'tls', x: 340, label: '03 TLS 握手', sub: '证书 · QUIC/TCP' },
            { id: 'transport', x: 502, label: '04 跨境线路', sub: 'IPLC/IEPL/BGP' },
            { id: 'exit', x: 664, label: '05 出口 ASN', sub: '原生/共享 IP' }
          ]"
          :key="item.id"
          class="topo-node"
          style="cursor: pointer"
          @click="activeLayer = item.id as LayerId"
        >
          <rect
            :x="item.x"
            y="24"
            width="130"
            height="88"
            rx="6"
            :fill="activeLayer === item.id ? '#103D35' : '#F6F8F3'"
            :stroke="activeLayer === item.id ? '#D8F451' : '#103D35'"
            :stroke-width="activeLayer === item.id ? '2.5' : '1.5'"
          />
          <text
            :x="item.x + 65"
            y="58"
            text-anchor="middle"
            :fill="activeLayer === item.id ? '#D8F451' : '#103D35'"
            font-size="13"
            font-weight="700"
          >
            {{ item.label }}
          </text>
          <text
            :x="item.x + 65"
            y="84"
            text-anchor="middle"
            :fill="activeLayer === item.id ? '#DDE7DF' : '#2B5248'"
            font-size="11"
          >
            {{ item.sub }}
          </text>
        </g>
      </svg>
    </div>

    <div class="topo-tabs" role="tablist" aria-label="选择连接分层查看说明">
      <button
        v-for="(layer, key) in LAYERS"
        :key="key"
        type="button"
        role="tab"
        class="btn btn--sm"
        :class="{ 'btn--primary': activeLayer === key }"
        :aria-selected="activeLayer === key"
        @click="activeLayer = key"
      >
        {{ layer.name }}
      </button>
    </div>

    <div class="lab-panel lab-panel--tinted" style="margin-top: 12px;" role="tabpanel">
      <h3 style="margin-bottom: 6px;">{{ current.name }}</h3>
      <p><strong>协议与架构职责：</strong>{{ current.role }}</p>
      <p><strong>延迟与抖动成因：</strong>{{ current.latencyImpact }}</p>
      <p style="margin-bottom: 10px;"><strong>核查提示：</strong>{{ current.auditTip }}</p>
      <NuxtLink :to="current.link" class="btn btn--sm btn--primary">深入阅读该层研究报告 →</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.topo-svg-wrap {
  overflow-x: auto;
  padding-bottom: 6px;
}

.topo-svg {
  width: 100%;
  min-inline-size: 620px;
  height: auto;
  display: block;
}

.topo-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

@media (prefers-reduced-motion: no-preference) {
  @keyframes rl-dash-flow {
    to {
      stroke-dashoffset: -20;
    }
  }
  .topo-svg--animated .topo-flow-line {
    animation: rl-dash-flow 1.2s linear infinite;
  }
}
</style>
