<script setup lang="ts">
import type { ProviderRecord } from '~/types/domain'

const props = defineProps<{
  provider: ProviderRecord
  label?: string
  compact?: boolean
}>()

const isAllowed = computed(
  () =>
    props.provider.publishLink === true &&
    props.provider.safetyFlags.length === 0 &&
    props.provider.riskLevel === 'normal'
)

const blockedReason = computed(() => {
  if (props.provider.riskLevel === 'defunct') return '已确认跑路失联 · 禁止导流'
  if (props.provider.riskLevel === 'high_risk') return '高危主体预警 · 禁止导流'
  if (props.provider.safetyFlags.length > 0) {
    return `安全复核拦截 (${props.provider.safetyFlags.join(', ')})`
  }
  return '待官方核验 · 暂不开放直达外链'
})
</script>

<template>
  <a
    v-if="isAllowed"
    :href="provider.registrationUrl"
    target="_blank"
    rel="sponsored noopener noreferrer"
    class="btn btn--accent"
    :class="{ 'btn--sm': compact }"
  >
    <span>{{ label || '访问注册入口' }}</span>
    <span aria-hidden="true">↗</span>
  </a>
  <span
    v-else
    class="locked-entry"
    :class="{
      'locked-entry--danger': provider.riskLevel === 'defunct' || provider.riskLevel === 'high_risk',
      'locked-entry--compact': compact
    }"
    :title="blockedReason"
  >
    <span class="mono">[LOCKED]</span> {{ blockedReason }}
  </span>
</template>

<style scoped>
.locked-entry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-block-size: 36px;
  padding: 5px 10px;
  font-size: 0.8125rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--rl-border-strong);
  background: var(--rl-surface-alt);
  color: var(--rl-ink-muted);
}

.locked-entry--compact {
  min-block-size: 30px;
  padding: 3px 8px;
  font-size: 0.75rem;
}

.locked-entry--danger {
  border-style: solid;
  border-color: var(--rl-danger-border);
  background: var(--rl-danger-bg);
  color: var(--rl-danger-ink);
}
</style>
