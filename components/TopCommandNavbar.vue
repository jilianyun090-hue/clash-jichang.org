<script setup lang="ts">
import { TOP_NAV_GROUPS, type NavGroup } from '~/data/navigation'

const route = useRoute()
const { comparedProviders, compareOpen, searchOpen } = useLabWorkspaceState()

const emit = defineEmits<{
  openMobileMenu: []
}>()

const isScrolled = ref(false)
const activeGroupId = ref<NavGroup['id'] | null>(null)
const openedByHover = ref(false)
const hoveredIndex = ref<number | null>(null)
const pillStyle = ref<{ left: number; width: number; opacity: number }>({
  left: 0,
  width: 0,
  opacity: 0
})

const trackEl = ref<HTMLElement | null>(null)
const triggerEls = ref<HTMLElement[]>([])
const headerEl = ref<HTMLElement | null>(null)
const progressEl = ref<HTMLElement | null>(null)

function isGroupCurrent(group: NavGroup) {
  return group.items.some((it) => route.path === it.to || (it.to.length > 8 && route.path.startsWith(it.to)))
}

function updatePillForIndex(idx: number | null) {
  if (idx === null || !triggerEls.value[idx] || !trackEl.value) {
    const currentIdx = TOP_NAV_GROUPS.findIndex(isGroupCurrent)
    if (currentIdx >= 0 && triggerEls.value[currentIdx]) {
      const btn = triggerEls.value[currentIdx]
      pillStyle.value = { left: btn.offsetLeft, width: btn.offsetWidth, opacity: 1 }
    } else {
      pillStyle.value = { ...pillStyle.value, opacity: 0 }
    }
    return
  }
  const btn = triggerEls.value[idx]
  pillStyle.value = { left: btn.offsetLeft, width: btn.offsetWidth, opacity: 1 }
}

function openGroup(idx: number, groupId: NavGroup['id'], viaHover = false) {
  hoveredIndex.value = idx
  activeGroupId.value = groupId
  openedByHover.value = viaHover
  updatePillForIndex(idx)
}

function toggleGroupClick(idx: number, groupId: NavGroup['id']) {
  if (activeGroupId.value === groupId) {
    if (openedByHover.value) {
      // 由悬停展开时点击触发按钮，改为固定打开状态而非立即关闭
      openedByHover.value = false
    } else {
      activeGroupId.value = null
    }
  } else {
    openGroup(idx, groupId, false)
  }
}

function closeMegaMenu() {
  activeGroupId.value = null
  openedByHover.value = false
  hoveredIndex.value = null
  updatePillForIndex(null)
}

const activeGroup = computed(
  () => TOP_NAV_GROUPS.find((g) => g.id === activeGroupId.value) || null
)

function onDocClick(e: MouseEvent) {
  if (headerEl.value && !headerEl.value.contains(e.target as Node)) {
    closeMegaMenu()
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeGroupId.value) {
    closeMegaMenu()
  }
}

function onScroll() {
  isScrolled.value = window.scrollY > 36
  if (!CSS.supports('animation-timeline', 'scroll()') && progressEl.value) {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    progressEl.value.style.transform = `scaleX(${pct})`
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMegaMenu()
    nextTick(() => updatePillForIndex(null))
  }
)

onMounted(() => {
  nextTick(() => updatePillForIndex(null))
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="headerEl" class="nav-shell">
    <div ref="progressEl" class="scroll-progress-bar" aria-hidden="true" />

    <header class="cmd-header" :class="{ 'cmd-header--scrolled': isScrolled }">
      <div class="cmd-header__inner">
        <!-- 品牌区 -->
        <div class="cmd-brand">
          <button
            type="button"
            class="btn btn--sm mobile-trigger"
            aria-controls="mobile-nav-drawer"
            aria-label="打开导航抽屉"
            @click="emit('openMobileMenu')"
          >
            目录
          </button>
          <NuxtLink to="/" class="cmd-logo">
            <span class="cmd-logo__mark" aria-hidden="true">CJ</span>
            <span class="cmd-logo__text">
              <strong>CLASH 机场导航</strong>
              <small>clash-jichang.org · 2026-12-09</small>
            </span>
          </NuxtLink>
        </div>

        <!-- 桌面四区分区滑动轨道导航 -->
        <nav class="cmd-nav" aria-label="主分区导航" @mouseleave="openedByHover && closeMegaMenu()">
          <div ref="trackEl" class="cmd-track">
            <span
              class="cmd-track__pill"
              aria-hidden="true"
              :style="{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity
              }"
            />
            <div
              v-for="(group, idx) in TOP_NAV_GROUPS"
              :key="group.id"
              class="cmd-item"
              @mouseenter="openGroup(idx, group.id, true)"
            >
              <button
                :ref="(el) => { if (el) triggerEls[idx] = el as HTMLElement }"
                type="button"
                class="cmd-trigger"
                :class="{
                  'cmd-trigger--active': activeGroupId === group.id,
                  'cmd-trigger--current': isGroupCurrent(group)
                }"
                :aria-expanded="activeGroupId === group.id ? 'true' : 'false'"
                :aria-controls="`mega-panel-${group.id}`"
                @click="toggleGroupClick(idx, group.id)"
              >
                <span>{{ group.title }}</span>
                <span class="cmd-trigger__chev" aria-hidden="true">▾</span>
              </button>
            </div>
          </div>

          <!-- 分区展开 MegaMenu 面板 -->
          <div
            v-if="activeGroup"
            :id="`mega-panel-${activeGroup.id}`"
            class="mega-panel"
            role="region"
            :aria-label="`${activeGroup.title} 子导航区`"
          >
            <div class="mega-panel__header">
              <div>
                <strong style="font-size: 1rem;">{{ activeGroup.title }}</strong>
                <span class="muted" style="margin-left: 10px;">{{ activeGroup.subtitle }}</span>
              </div>
              <NuxtLink :to="activeGroup.primaryTo" class="btn btn--sm btn--accent" @click="closeMegaMenu">
                进入专区主门户 →
              </NuxtLink>
            </div>

            <div class="mega-panel__grid">
              <NuxtLink
                v-for="item in activeGroup.items"
                :key="item.to"
                :to="item.to"
                class="mega-link"
                @click="closeMegaMenu"
              >
                <div class="mega-link__top">
                  <strong class="mega-link__title">{{ item.label }}</strong>
                  <span v-if="item.badge" class="badge badge--sponsored">{{ item.badge }}</span>
                </div>
                <span class="mega-link__desc">{{ item.description }}</span>
              </NuxtLink>
            </div>
          </div>
        </nav>

        <!-- 无 JS 静态后备可达导航（屏幕阅读器与纯 HTML 爬虫直接读取） -->
        <nav class="visually-hidden" aria-label="研究索引导航">
          <div v-for="group in TOP_NAV_GROUPS" :key="group.id">
            <NuxtLink :to="group.primaryTo">{{ group.title }}</NuxtLink>
            <ul>
              <li v-for="item in group.items" :key="item.to">
                <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
              </li>
            </ul>
          </div>
        </nav>

        <!-- 右侧全局交互台 -->
        <div class="cmd-actions">
          <button
            type="button"
            class="cmd-action-btn"
            aria-controls="global-search-dialog"
            @click="searchOpen = true"
          >
            <span>检索</span>
            <kbd class="kbd-hint">/</kbd>
          </button>
          <button
            type="button"
            class="btn btn--sm btn--accent"
            aria-controls="compare-drawer-dialog"
            @click="compareOpen = true"
          >
            对比 ({{ comparedProviders.length }})
          </button>
        </div>
      </div>
    </header>
  </div>
</template>

<style scoped>
.nav-shell {
  position: sticky;
  top: 0;
  z-index: 40;
}

.cmd-header {
  background: rgba(16, 61, 53, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(216, 244, 81, 0.32);
  color: var(--rl-mist);
  transition:
    padding 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 200ms ease,
    box-shadow 200ms ease;
  padding-block: 10px;
}

.cmd-header--scrolled {
  padding-block: 5px;
  background: rgba(12, 46, 40, 0.97);
  box-shadow: 0 12px 32px -12px rgba(8, 28, 24, 0.55);
  border-bottom-color: var(--rl-lemon);
}

.cmd-header__inner {
  max-inline-size: 1260px;
  margin-inline: auto;
  padding-inline: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  position: relative;
}

.cmd-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.cmd-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--rl-mist);
}

.cmd-logo__mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: var(--rl-lemon);
  color: var(--rl-lemon-ink);
  font-family: var(--font-mono);
  font-weight: 900;
  font-size: 0.85rem;
  letter-spacing: -0.02em;
  box-shadow: 0 0 0 2px rgba(216, 244, 81, 0.25);
}

.cmd-logo__text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.cmd-logo__text strong {
  font-size: 0.96rem;
  letter-spacing: 0.02em;
}

.cmd-logo__text small {
  font-size: 0.7rem;
  color: var(--rl-mint-gray);
}

.cmd-nav {
  display: none;
}

.cmd-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 8px;
  background: rgba(24, 38, 33, 0.55);
  border: 1px solid rgba(221, 231, 223, 0.16);
}

.cmd-track__pill {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 6px;
  background: rgba(216, 244, 81, 0.18);
  border: 1px solid rgba(216, 244, 81, 0.55);
  pointer-events: none;
  transition:
    transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1),
    width 220ms cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 160ms ease;
}

.cmd-trigger {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-block-size: 36px;
  padding: 5px 12px;
  border: 0;
  background: transparent;
  color: var(--rl-mist);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
}

.cmd-trigger__code {
  font-size: 0.7rem;
  color: var(--rl-lemon);
}

.cmd-trigger__chev {
  font-size: 0.7rem;
  opacity: 0.75;
  transition: transform 160ms ease;
}

.cmd-trigger--active .cmd-trigger__chev {
  transform: rotate(180deg);
}

.cmd-trigger--current {
  color: var(--rl-lemon);
}

.mega-panel {
  position: absolute;
  left: 16px;
  right: 16px;
  top: calc(100% + 8px);
  background: var(--rl-surface);
  color: var(--rl-ink);
  border: 1px solid var(--rl-pine-deep);
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 24px 48px -12px rgba(16, 61, 53, 0.35);
  animation: megaIn 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes megaIn {
  from {
    opacity: 0.92;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.mega-panel__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--rl-mint-gray);
}

.mega-panel__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
}

.mega-link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid var(--rl-mint-gray);
  background: var(--rl-mist);
  text-decoration: none;
  color: var(--rl-ink);
  transition: border-color 140ms ease, background-color 140ms ease, transform 140ms ease;
}

.mega-link:hover {
  border-color: var(--rl-pine-deep);
  background: var(--rl-surface-alt);
  transform: translateY(-1px);
}

.mega-link__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.mega-link__code {
  font-size: 0.72rem;
  color: var(--rl-ink-muted);
  font-weight: 700;
}

.mega-link__title {
  font-size: 0.9rem;
  color: var(--rl-pine-deep);
}

.mega-link__desc {
  font-size: 0.78rem;
  color: var(--rl-ink-muted);
}

.cmd-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.cmd-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-block-size: 34px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(221, 231, 223, 0.35);
  background: rgba(24, 38, 33, 0.5);
  color: var(--rl-mist);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.cmd-action-btn:hover {
  border-color: var(--rl-lemon);
}

.kbd-hint {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 1px 5px;
  border-radius: 3px;
  background: rgba(246, 248, 243, 0.14);
  color: var(--rl-lemon);
}

@media (min-width: 1024px) {
  .mobile-trigger {
    display: none;
  }

  .cmd-nav {
    display: block;
  }
}

@media (max-width: 480px) {
  .cmd-logo__text small {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cmd-header,
  .cmd-track__pill,
  .cmd-trigger__chev,
  .mega-panel,
  .mega-link {
    transition: none !important;
    animation: none !important;
  }
}
</style>
