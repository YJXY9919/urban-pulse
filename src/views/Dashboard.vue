<!-- ============================================
  Urban Pulse — Dashboard.vue
  Main layout: Header | Left | Center | Right | Bottom
  Fixed 1920×1080 with auto-scale to viewport
  Staggered entrance animation on load
  ============================================ -->
<template>
  <div class="dashboard-wrapper" ref="wrapperRef">
    <div class="dashboard" :class="{ 'dashboard--ready': ready }">
      <!-- ======== Header ======== -->
      <Header class="dashboard__header" />

      <!-- ======== Main Content ======== -->
      <div class="dashboard__main">
        <LeftPanel class="dashboard__left" />
        <MapPanel class="dashboard__center" />
        <RightPanel class="dashboard__right" />
      </div>

      <!-- ======== Bottom ======== -->
      <BottomPanel class="dashboard__bottom" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Header from '@/components/Header.vue'
import LeftPanel from '@/components/LeftPanel.vue'
import RightPanel from '@/components/RightPanel.vue'
import BottomPanel from '@/components/BottomPanel.vue'
import MapPanel from '@/components/MapPanel.vue'

/* ---- 自适应缩放逻辑 ---- */
const wrapperRef = ref(null)
const ready = ref(false)

const PAGE_W = 1920
const PAGE_H = 1080

function handleResize() {
  if (!wrapperRef.value) return
  const scaleX = window.innerWidth / PAGE_W
  const scaleY = window.innerHeight / PAGE_H
  const scale = Math.min(scaleX, scaleY)
  wrapperRef.value.style.transform = `scale(${scale})`
}

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  /* 触发入场动画 */
  requestAnimationFrame(() => {
    ready.value = true
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* ---- Wrapper: 居中 1920×1080 画布 ---- */
.dashboard-wrapper {
  width: var(--page-w);
  height: var(--page-h);
  transform-origin: center center;
  overflow: hidden;
}

/* ---- 主画布 ---- */
.dashboard {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-deep);
  position: relative;
}

/* ---- 区域：Hidden → 动画显现 ---- */
.dashboard__header,
.dashboard__left,
.dashboard__center,
.dashboard__right,
.dashboard__bottom {
  opacity: 0;
}

/* ---- 入场动画序列 ---- */
.dashboard--ready .dashboard__header  { animation: fadeInDown  0.65s var(--ease) 0.05s forwards; }
.dashboard--ready .dashboard__left    { animation: fadeInLeft  0.55s var(--ease) 0.20s forwards; }
.dashboard--ready .dashboard__right   { animation: fadeInRight 0.55s var(--ease) 0.35s forwards; }
.dashboard--ready .dashboard__center  { animation: fadeInScale 0.70s var(--ease) 0.50s forwards; }
.dashboard--ready .dashboard__bottom  { animation: fadeInUp    0.55s var(--ease) 0.65s forwards; }

/* ---- Main 区域: Left + Center + Right ---- */
.dashboard__main {
  flex: 1;
  display: flex;
  min-height: 0;
}

.dashboard__left {
  width: var(--side-w);
  flex-shrink: 0;
}

.dashboard__center {
  flex: 1;
  min-width: 0;
}

.dashboard__right {
  width: var(--side-w);
  flex-shrink: 0;
}

.dashboard__bottom {
  height: var(--bottom-h);
  flex-shrink: 0;
}

/* =============================================
   Keyframes — 入场动画
   ============================================= */
@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-18px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeInLeft {
  from { opacity: 0; transform: translateX(-22px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes fadeInRight {
  from { opacity: 0; transform: translateX(22px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes fadeInScale {
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
}
</style>
