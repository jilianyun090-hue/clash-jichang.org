<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
    codeId: string
    logoUrl?: string | null
    riskLevel?: 'normal' | 'caution' | 'high_risk' | 'defunct'
    sponsored?: boolean
    size?: number
  }>(),
  {
    logoUrl: null,
    size: 40
  }
)

const imgFailed = ref(false)

const initials = computed(() => {
  const clean = props.name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')
  return clean.slice(0, 2).toUpperCase() || 'RL'
})

const palette = computed(() => {
  if (props.riskLevel === 'defunct' || props.riskLevel === 'high_risk') {
    return { bg: '#6E1010', fg: '#FDECEC', accent: '#FFF7D6' }
  }
  if (props.sponsored) {
    return { bg: '#103D35', fg: '#D8F451', accent: '#427F70' }
  }
  return { bg: '#182621', fg: '#F6F8F3', accent: '#D8F451' }
})
</script>

<template>
  <img
    v-if="logoUrl && !imgFailed"
    :src="logoUrl"
    :alt="`${name} 品牌标识`"
    :width="size"
    :height="size"
    class="brand-logo-img"
    loading="lazy"
    decoding="async"
    @error="imgFailed = true"
  />
  <svg
    v-else
    class="brand-monogram"
    :width="size"
    :height="size"
    viewBox="0 0 40 40"
    role="img"
    :aria-label="`${name} 技术标识 (${codeId})`"
  >
    <rect x="1" y="1" width="38" height="38" rx="6" :fill="palette.bg" stroke="#103D35" stroke-width="1.5" />
    <path d="M4 33 L36 33" :stroke="palette.accent" stroke-width="1.5" opacity="0.7" />
    <text
      x="20"
      y="22"
      text-anchor="middle"
      dominant-baseline="middle"
      :fill="palette.fg"
      font-size="13"
      font-weight="800"
      font-family="ui-monospace, Menlo, monospace"
    >
      {{ initials }}
    </text>
  </svg>
</template>

<style scoped>
.brand-monogram,
.brand-logo-img {
  flex-shrink: 0;
  display: block;
  border-radius: 6px;
}

.brand-logo-img {
  object-fit: cover;
  background: #ffffff;
  border: 1px solid var(--rl-border-strong);
}
</style>
