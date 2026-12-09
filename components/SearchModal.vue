<script setup lang="ts">
import { FIT_INTENTS } from '~/data/fit-intents'
import { CLIENT_PROFILES } from '~/data/clients'
import { NETWORK_TOPICS } from '~/data/network-topics'
import questionsData from '~/data/questions.json'

const { allProviders } = useProviders()
const { searchOpen } = useLabWorkspaceState()
const { data: reports } = await useFetch('/api/reports', { default: () => [] })

const dialogEl = ref<HTMLDialogElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const query = ref('')

interface SearchEntry {
  kind: string
  title: string
  sub: string
  to: string
}

const searchCorpus = computed<SearchEntry[]>(() => {
  const list: SearchEntry[] = []
  for (const p of allProviders) {
    list.push({
      kind: p.placement === 'sponsored' ? '合作席位' : '机场档案',
      title: p.name,
      sub: `#${p.displayOrder} · ${p.lineArchitecture || '未标注线路'} · ${p.plans.length} 档参考套餐`,
      to: `/market/brand/${p.slug}/`
    })
  }
  for (const f of FIT_INTENTS) {
    list.push({
      kind: '选购匹配',
      title: f.h1,
      sub: f.targetKeywords.slice(0, 4).join(' / '),
      to: `/market/fit/${f.slug}/`
    })
  }
  for (const r of (reports.value || []) as { codeId: string; title: string; section: string; slug: string; charCount?: number }[]) {
    list.push({
      kind: r.section,
      title: r.title,
      sub: r.charCount ? `深度长文 · 约 ${r.charCount} 字` : r.section,
      to: `/market/reports/${r.slug}/`
    })
  }
  for (const c of CLIENT_PROFILES) {
    list.push({
      kind: '客户端',
      title: c.name,
      sub: c.platforms.join(', '),
      to: `/lab/clients/${c.slug}/`
    })
  }
  for (const n of NETWORK_TOPICS) {
    list.push({
      kind: '技术专题',
      title: n.title,
      sub: n.category,
      to: `/lab/network/${n.slug}/`
    })
  }
  for (const [topicSlug, items] of Object.entries(questionsData.groups)) {
    for (const [idx, q] of (items as { id: string; question: string }[]).entries()) {
      list.push({
        kind: 'FAQ',
        title: q.question,
        sub: `第 ${idx + 1} 问`,
        to: `/lab/questions/${topicSlug}/#${q.id}`
      })
    }
  }
  return list
})

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return searchCorpus.value.slice(0, 12)
  return searchCorpus.value
    .filter((item) => item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q))
    .slice(0, 24)
})

watch(searchOpen, (open) => {
  if (!dialogEl.value) return
  if (open && !dialogEl.value.open) {
    dialogEl.value.showModal()
    nextTick(() => inputEl.value?.focus())
  } else if (!open && dialogEl.value.open) {
    dialogEl.value.close()
  }
})

function onDialogClose() {
  searchOpen.value = false
}

function handleGlobalKeydown(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null
  const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  } else if (e.key === '/' && !isTyping && !searchOpen.value) {
    e.preventDefault()
    searchOpen.value = true
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})
</script>

<template>
  <dialog
    ref="dialogEl"
    id="global-search-dialog"
    class="search-dialog"
    aria-labelledby="search-dialog-title"
    closedby="any"
    @close="onDialogClose"
  >
    <div class="search-dialog__head">
      <h1 id="search-dialog-title" class="search-dialog__title">全局研究索引检索</h1>
      <form method="dialog">
        <button type="submit" class="btn btn--sm" aria-label="关闭搜索弹窗">关闭 (Esc)</button>
      </form>
    </div>

    <div class="search-dialog__body">
      <div class="field-group">
        <label for="global-search-input">搜索品牌、套餐关键词、客户端、协议或 189 项问答</label>
        <div style="display: flex; gap: 8px;">
          <input
            id="global-search-input"
            ref="inputEl"
            v-model="query"
            type="text"
            inputmode="search"
            role="searchbox"
            class="field-input"
            style="flex: 1;"
            placeholder="例如：极连云、IEPL、Shadowrocket、不限时、倍率..."
            autofocus
          />
          <button v-if="query" type="button" class="btn btn--sm" @click="query = ''; inputEl?.focus()">
            清空
          </button>
        </div>
      </div>

      <p class="muted" role="status">
        当前匹配 {{ results.length }} 条记录
      </p>

      <ul class="search-results">
        <li v-for="(item, idx) in results" :key="`${item.to}-${idx}`">
          <NuxtLink :to="item.to" class="search-result-link" @click="searchOpen = false">
            <span class="badge">{{ item.kind }}</span>
            <span class="search-result-title">{{ item.title }}</span>
            <span class="search-result-sub">{{ item.sub }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </dialog>
</template>

<style scoped>
.search-dialog {
  width: min(720px, calc(100vw - 24px));
  padding: 0;
}

.search-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: var(--rl-pine-deep);
  color: var(--rl-mist);
}

.search-dialog__title {
  margin: 0;
  font-size: 1rem;
  color: var(--rl-mist);
}

.search-dialog__body {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-block-size: 72svh;
  overflow-y: auto;
}

.search-results {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-result-link {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 10px;
  align-items: center;
  padding: 8px 10px;
  border: 1px solid var(--rl-mint-gray);
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: var(--rl-ink);
}

.search-result-link:hover {
  background: var(--rl-surface-alt);
  border-color: var(--rl-pine-deep);
}

.search-result-title {
  font-weight: 700;
  font-size: 0.9rem;
}

.search-result-sub {
  grid-column: 2;
  font-size: 0.78rem;
  color: var(--rl-ink-muted);
}
</style>
