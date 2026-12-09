import providersRaw from '~/data/providers.json'
import type { ProviderRecord } from '~/types/domain'

const allProviders = providersRaw as ProviderRecord[]

export function useProviders() {
  return {
    allProviders,
    sponsoredTop3: allProviders.filter((p) => p.placement === 'sponsored').slice(0, 3),
    directoryProviders: allProviders.filter((p) => p.placement !== 'sponsored'),
    getBySlug: (slug: string) => allProviders.find((p) => p.slug === slug) || null
  }
}

export function useLabWorkspaceState() {
  const compareSlugs = useState<string[]>('rl-compare-slugs', () => ['jilianyun', 'guangnianti', 'dalaoyun'])
  const compareOpen = useState<boolean>('rl-compare-open', () => false)
  const searchOpen = useState<boolean>('rl-search-open', () => false)

  function toggleCompare(slug: string) {
    const idx = compareSlugs.value.indexOf(slug)
    if (idx >= 0) {
      compareSlugs.value.splice(idx, 1)
    } else if (compareSlugs.value.length < 4) {
      compareSlugs.value.push(slug)
    }
  }

  function isCompared(slug: string) {
    return compareSlugs.value.includes(slug)
  }

  const comparedProviders = computed(() =>
    compareSlugs.value
      .map((s) => allProviders.find((p) => p.slug === s))
      .filter((p): p is ProviderRecord => Boolean(p))
  )

  return {
    compareSlugs,
    comparedProviders,
    compareOpen,
    searchOpen,
    toggleCompare,
    isCompared
  }
}
