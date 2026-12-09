<script setup lang="ts">
const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const drawerEl = ref<HTMLDialogElement | null>(null)
const scrollerEl = ref<HTMLElement | null>(null)
const sheetEl = ref<HTMLElement | null>(null)

async function showDrawer() {
  const drawer = drawerEl.value
  const scroller = scrollerEl.value
  if (!drawer || !scroller) return
  if (!drawer.open) drawer.showModal()

  if (!CSS.supports('scroll-initial-target', 'nearest')) {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior })
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  }
  scroller.scrollTo({ left: 0, behavior: 'auto' })
}

function dismissDrawer() {
  const scroller = scrollerEl.value
  const drawer = drawerEl.value
  if (!drawer) return
  if (scroller) {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' })
  }
  setTimeout(() => {
    if (drawer.open) drawer.close()
    emit('close')
  }, 180)
}

watch(
  () => props.open,
  (val) => {
    if (val) showDrawer()
    else if (drawerEl.value?.open) dismissDrawer()
  }
)

function onBackdropClick(e: MouseEvent) {
  if (sheetEl.value && !sheetEl.value.contains(e.target as Node)) {
    dismissDrawer()
  }
}
</script>

<template>
  <dialog
    ref="drawerEl"
    id="mobile-nav-drawer"
    class="Drawer"
    aria-label="移动端研究索引导航"
    @click="onBackdropClick"
    @cancel.prevent="dismissDrawer"
  >
    <div ref="scrollerEl" class="Drawer-scroller">
      <div ref="sheetEl" class="Drawer-sheet">
        <div class="Drawer-sheet__top">
          <strong style="font-size: 0.9rem; color: var(--rl-pine-deep);">导航目录</strong>
          <button type="button" class="btn btn--sm" autofocus @click="dismissDrawer">
            关闭菜单
          </button>
        </div>
        <div class="Drawer-sheet__body">
          <LabSidebarNav @navigate="dismissDrawer" />
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.Drawer {
  --drawer-width: min(21em, 84dvw, 100dvw - 24px);
  inset: 0;
  width: auto;
  height: auto;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  background: transparent;
  border: 0;
  overflow: visible;
}

.Drawer::backdrop {
  background: rgba(16, 61, 53, 0.55);
}

.Drawer-scroller {
  position: relative;
  display: grid;
  grid-template-columns: var(--drawer-width) 100%;
  overflow-x: scroll;
  overscroll-behavior: none;
  scrollbar-width: none;
  scroll-snap-type: x mandatory;
}

@media (prefers-reduced-motion: no-preference) {
  .Drawer-scroller {
    scroll-behavior: smooth;
  }
}

.Drawer-scroller::after {
  content: '';
  scroll-snap-align: end;
  scroll-initial-target: nearest;
}

.Drawer-sheet {
  display: grid;
  grid-template-rows: auto 1fr;
  height: 100svh;
  background: var(--rl-mist);
  border-right: 2px solid var(--rl-pine-deep);
  overflow-y: auto;
  scroll-snap-align: start;
}

.Drawer-sheet__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--rl-border);
  background: var(--rl-surface);
}

.Drawer-sheet__body {
  padding: 16px;
}
</style>
