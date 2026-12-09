<script setup lang="ts">
import { NAV_GROUPS, GOVERNANCE_LINKS } from '~/data/navigation'

const route = useRoute()
const emit = defineEmits<{ navigate: [] }>()

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path === to || (to.length > 8 && route.path.startsWith(to))
}
</script>

<template>
  <nav class="rail-nav" aria-label="研究索引导航">
    <div class="rail-brand">
      <NuxtLink to="/" class="rail-brand__link" @click="emit('navigate')">
        <span class="rail-brand__name">Clash机场导航</span>
      </NuxtLink>
      <p class="rail-brand__sub">clash-jichang.org · 2026 机场排行与 VPN 导航</p>
    </div>

    <div v-for="group in NAV_GROUPS" :key="group.id" class="rail-group">
      <div class="rail-group__head">
        <h2 class="rail-group__title">{{ group.title }}</h2>
      </div>
      <ul class="rail-list">
        <li v-for="item in group.items" :key="item.to">
          <NuxtLink
            :to="item.to"
            class="rail-link"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('navigate')"
          >
            <span class="rail-link__text">{{ item.label }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>

    <div class="rail-group rail-group--gov">
      <div class="rail-group__head">
        <h2 class="rail-group__title">透明与治理</h2>
      </div>
      <ul class="rail-gov-list">
        <li v-for="g in GOVERNANCE_LINKS" :key="g.to">
          <NuxtLink
            :to="g.to"
            class="rail-gov-link"
            :aria-current="isActive(g.to) ? 'page' : undefined"
            @click="emit('navigate')"
          >
            {{ g.label }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.rail-nav {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.rail-brand {
  padding-bottom: 14px;
  border-bottom: 1px solid var(--rl-mint-gray);
}

.rail-brand__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}

.rail-brand__name {
  font-size: 1rem;
  font-weight: 800;
  color: var(--rl-pine-deep);
}

.rail-brand__sub {
  margin: 6px 0 0;
  font-size: 0.75rem;
  color: var(--rl-ink-muted);
}

.rail-group__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.rail-group__code {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--rl-ink-muted);
}

.rail-group__title {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--rl-pine-deep);
}

.rail-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rail-link {
  display: flex;
  align-items: center;
  gap: 8px;
  min-block-size: 34px;
  padding: 5px 8px;
  border-radius: var(--radius-sm);
  text-decoration: none;
  font-size: 0.84375rem;
  font-weight: 500;
  color: var(--rl-ink);
  border-left: 3px solid transparent;
  transition: background-color var(--dur-fast) var(--ease-lab);
}

.rail-link:hover {
  background: var(--rl-surface-alt);
}

.rail-link[aria-current="page"] {
  background: var(--rl-pine-deep);
  color: var(--rl-mist);
  border-left-color: var(--rl-lemon);
  font-weight: 700;
}

.rail-link__code {
  font-size: 0.72rem;
  opacity: 0.78;
}

.rail-link[aria-current="page"] .rail-link__code {
  color: var(--rl-lemon);
  opacity: 1;
}

.rail-group--gov {
  padding-top: 12px;
  border-top: 1px solid var(--rl-mint-gray);
}

.rail-gov-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 8px;
}

.rail-gov-link {
  display: block;
  padding: 4px 6px;
  font-size: 0.78rem;
  color: var(--rl-ink-muted);
  text-decoration: none;
  border-radius: var(--radius-sm);
}

.rail-gov-link:hover,
.rail-gov-link[aria-current="page"] {
  background: var(--rl-mint-gray);
  color: var(--rl-pine-deep);
  font-weight: 700;
}
</style>
