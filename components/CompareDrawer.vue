<script setup lang="ts">
const { comparedProviders, compareOpen, toggleCompare } = useLabWorkspaceState()

const dialogEl = ref<HTMLDialogElement | null>(null)

watch(compareOpen, (open) => {
  if (!dialogEl.value) return
  if (open && !dialogEl.value.open) {
    dialogEl.value.showModal()
  } else if (!open && dialogEl.value.open) {
    dialogEl.value.close()
  }
})
</script>

<template>
  <dialog
    ref="dialogEl"
    id="compare-drawer-dialog"
    class="compare-dialog"
    aria-labelledby="compare-dialog-title"
    closedby="any"
    @close="compareOpen = false"
  >
    <div class="compare-dialog__head">
      <div>
        <h1 id="compare-dialog-title" class="compare-dialog__title">
          服务对比抽屉（{{ comparedProviders.length }}/4）
        </h1>
      </div>
      <form method="dialog">
        <button type="submit" class="btn btn--sm">关闭 (Esc)</button>
      </form>
    </div>

    <div class="compare-dialog__body">
      <p v-if="comparedProviders.length === 0" class="muted">
        当前对比列表为空，请在服务目录或套餐表格中点击「加入对比」（最多同时对比 4 家）。
      </p>

      <div v-else class="table-wrapper" tabindex="0" role="region" aria-labelledby="compare-table-cap">
        <table class="data-table">
          <caption id="compare-table-cap">已选服务商关键指标并排对照（未知保留为 null / 暂缺）</caption>
          <thead>
            <tr>
              <th scope="col">对比项</th>
              <th v-for="p in comparedProviders" :key="p.slug" scope="col">
                <div class="cmp-col-head">
                  <NuxtLink :to="`/market/brand/${p.slug}/`" @click="compareOpen = false">
                    {{ p.name }}
                  </NuxtLink>
                  <button
                    type="button"
                    class="btn btn--sm"
                    :aria-label="`从对比移除 ${p.name}`"
                    @click="toggleCompare(p.slug)"
                  >
                    移除
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">排行 / 席位</th>
              <td v-for="p in comparedProviders" :key="p.slug" class="mono">
                {{ p.displayOrder }} · {{ p.placement === 'sponsored' ? '合作席位' : '目录索引' }}
              </td>
            </tr>
            <tr>
              <th scope="row">最低月付报价</th>
              <td v-for="p in comparedProviders" :key="p.slug" class="mono">
                {{ p.lowestMonthlyPrice !== null ? `¥${p.lowestMonthlyPrice}/月` : '暂缺 (null)' }}
              </td>
            </tr>
            <tr>
              <th scope="row">最低年付折合月均</th>
              <td v-for="p in comparedProviders" :key="p.slug" class="mono">
                {{ p.lowestAnnualMonthlyEquivalent !== null ? `¥${p.lowestAnnualMonthlyEquivalent}/月` : '暂缺 (null)' }}
              </td>
            </tr>
            <tr>
              <th scope="row">不限时包 / 试用</th>
              <td v-for="p in comparedProviders" :key="p.slug">
                {{ p.hasOneTimePack ? '有不限时包' : '无记录' }} / {{ p.hasTrial ? '有试用' : '无试用标注' }}
              </td>
            </tr>
            <tr>
              <th scope="row">参考线路与协议</th>
              <td v-for="p in comparedProviders" :key="p.slug">
                <div>{{ p.lineArchitecture || '暂缺 (null)' }}</div>
                <div class="muted">{{ p.protocols.length ? p.protocols.join(', ') : '协议未注明' }}</div>
              </td>
            </tr>
            <tr>
              <th scope="row">默认倍率 / 优惠码</th>
              <td v-for="p in comparedProviders" :key="p.slug" class="mono">
                {{ p.multiplierDefault ? `${p.multiplierDefault}x` : '未注明' }} / {{ p.couponCode || '无' }}
              </td>
            </tr>
            <tr>
              <th scope="row">安全与外链门禁</th>
              <td v-for="p in comparedProviders" :key="p.slug">
                <SafeAffiliateLink :provider="p" compact />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.compare-dialog {
  width: min(920px, calc(100vw - 24px));
  max-inline-size: min(920px, calc(100vw - 24px));
}

.compare-dialog__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  background: var(--rl-pine-deep);
  color: var(--rl-mist);
}

.compare-dialog__title {
  margin: 4px 0 0;
  font-size: 1.05rem;
  color: var(--rl-mist);
}

.compare-dialog__body {
  padding: 16px 18px;
  overflow-y: auto;
  max-block-size: 74svh;
}

.cmp-col-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
</style>
