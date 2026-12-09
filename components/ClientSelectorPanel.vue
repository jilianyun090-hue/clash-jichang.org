<script setup lang="ts">
import { CLIENT_PROFILES } from '~/data/clients'

const platforms = ['全部平台', 'Windows', 'macOS', 'iOS', 'Android', 'Linux'] as const
const selectedPlatform = ref<(typeof platforms)[number]>('全部平台')

const filteredClients = computed(() => {
  if (selectedPlatform.value === '全部平台') return CLIENT_PROFILES
  return CLIENT_PROFILES.filter((c) => c.platforms.some((p) => p.includes(selectedPlatform.value)))
})
</script>

<template>
  <section class="lab-panel" aria-labelledby="client-selector-heading">
    <div class="lab-panel__header">
      <div>
        <h2 id="client-selector-heading" style="margin: 0;">多端客户端协议支持与配置入口</h2>
      </div>
      <div class="platform-pills" role="group" aria-label="按操作系统筛选客户端">
        <button
          v-for="pf in platforms"
          :key="pf"
          type="button"
          class="btn btn--sm"
          :class="{ 'btn--primary': selectedPlatform === pf }"
          :aria-pressed="selectedPlatform === pf"
          @click="selectedPlatform = pf"
        >
          {{ pf }}
        </button>
      </div>
    </div>

    <div class="grid-3">
      <article v-for="(cli, idx) in filteredClients" :key="cli.slug" class="lab-panel lab-panel--tinted client-card">
        <div class="client-card__head">
          <span class="mono badge">{{ idx + 1 }}</span>
          <span class="badge">{{ cli.licenseType }}</span>
        </div>
        <h3 style="margin-top: 8px; margin-bottom: 4px;">
          <NuxtLink :to="`/lab/clients/${cli.slug}/`">{{ cli.name }}</NuxtLink>
        </h3>
        <p class="muted" style="margin-bottom: 6px;">平台：{{ cli.platforms.join(' / ') }}</p>
        <p style="font-size: 0.84rem; margin-bottom: 10px;">
          协议：{{ cli.supportedProtocols.slice(0, 5).join(', ') }}
        </p>
        <NuxtLink :to="`/lab/clients/${cli.slug}/`" class="btn btn--sm">查看配置与排障记录</NuxtLink>
      </article>
    </div>
  </section>
</template>

<style scoped>
.platform-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.client-card {
  padding: 14px;
  display: flex;
  flex-direction: column;
}

.client-card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>
