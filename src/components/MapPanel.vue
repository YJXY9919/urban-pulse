<!-- ============================================
  Urban Pulse — MapPanel.vue
  Central 3D map area with Three.js scene
  + layer toggle bar + map status info bar
  ============================================ -->
<template>
  <div class="map-panel">
    <!-- ======== 3D 场景区 ======== -->
    <div class="map-panel__canvas">
      <Map3D
        geojson-url="/data/wuhan_districts.geojson"
        :layer="activeLayer"
        @region-change="onRegionChange"
        @region-hover="onRegionHover"
        @ready="onMapReady"
        @load-error="onLoadError"
      />
    </div>

    <!-- ======== 图层切换栏 ======== -->
    <div class="map-panel__layers">
      <button
        v-for="layer in layers"
        :key="layer.key"
        class="map-panel__layer-btn"
        :class="{ 'map-panel__layer-btn--active': activeLayer === layer.key }"
        @click="switchLayer(layer.key)"
      >
        <span class="map-panel__layer-dot" :class="'map-panel__layer-dot--' + layer.key"></span>
        {{ layer.label }}
      </button>
    </div>

    <!-- ======== 地图状态信息栏 ======== -->
    <div class="map-panel__statusbar">
      <div class="map-panel__statusbar-item">
        <span class="map-panel__statusbar-label">当前区域</span>
        <span class="map-panel__statusbar-value">{{ currentRegion }}</span>
      </div>
      <div class="map-panel__statusbar-item">
        <span class="map-panel__statusbar-label">当前图层</span>
        <span class="map-panel__statusbar-value map-panel__statusbar-value--active">
          {{ activeLayerLabel }}
        </span>
      </div>
      <div class="map-panel__statusbar-item">
        <span class="map-panel__statusbar-label">行政区</span>
        <span class="map-panel__statusbar-value">13</span>
      </div>
      <div class="map-panel__statusbar-item">
        <span class="map-panel__statusbar-label">更新时间</span>
        <span class="map-panel__statusbar-value">2026-06-28</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Map3D from '@/three/Map3D.vue'

/* ---- 图层数据 ---- */
const layers = [
  { key: 'poi', label: '商业POI' }
]

const activeLayer = ref('')
const currentRegion = ref('武汉市')

const activeLayerLabel = computed(() => {
  const found = layers.find(l => l.key === activeLayer.value)
  return found ? found.label : '商业POI'
})

/* ---- 图层切换 (预留接口) ---- */
function switchLayer(key) {
  activeLayer.value = key
  // TODO: 后续接入 Three.js 图层控制
}

/* ---- Three.js 事件 ---- */
function onRegionChange(name) {
  currentRegion.value = name || '武汉市'
}

function onRegionHover(name, data) {
  // 预留: 可联动 LeftPanel / RightPanel 更新数据
}

function onMapReady() {
  console.log('[MapPanel] Three.js scene ready')
}

function onLoadError(err) {
  console.error('[MapPanel] GeoJSON load error:', err)
}
</script>

<style scoped>
/* ---- 地图面板 ---- */
.map-panel {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* ---- 3D 画布区 ---- */
.map-panel__canvas {
  flex: 1;
  position: relative;
  min-height: 0;
  overflow: hidden;
}

/* ==================== 图层切换栏 ==================== */
.map-panel__layers {
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-top: 1px solid var(--border-light);
  background: rgba(7, 17, 31, 0.65);
  flex-shrink: 0;
}

.map-panel__layer-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 18px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--text-desc);
  font-family: var(--font-family);
  font-size: 12px;
  cursor: pointer;
  letter-spacing: 1px;
  transition:
    color        var(--duration) var(--ease),
    background   var(--duration) var(--ease),
    border-color var(--duration) var(--ease);
}

.map-panel__layer-btn:hover {
  color: var(--text-body);
  border-color: var(--border-light);
  background: var(--bg-card);
}

.map-panel__layer-btn--active {
  color: var(--text-title);
  border-color: var(--border);
  background: var(--bg-hover);
}

.map-panel__layer-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.map-panel__layer-dot--poi    { background: var(--blue); }
.map-panel__layer-dot--heat   { background: var(--yellow); }
.map-panel__layer-dot--metro  { background: var(--green); }
.map-panel__layer-dot--buffer { background: var(--blue); }

/* ==================== 状态栏 ==================== */
.map-panel__statusbar {
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 36px;
  border-top: 1px solid var(--border-light);
  background: rgba(7, 17, 31, 0.72);
  flex-shrink: 0;
}

.map-panel__statusbar-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.map-panel__statusbar-label {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.5px;
}

.map-panel__statusbar-value {
  font-size: 12px;
  color: var(--text-body);
  letter-spacing: 0.5px;
}

.map-panel__statusbar-value--active {
  color: var(--blue);
  font-weight: 500;
}
</style>
