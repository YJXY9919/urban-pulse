<!-- ============================================
  Urban Pulse — SpatialDistribution.vue
  空间分布页面：商业在哪里？
  ============================================ -->
<template>
  <div class="dashboard-wrapper" ref="wrapperRef">
    <div class="dashboard" :class="{ 'dashboard--ready': ready }">
      <Header class="dashboard__header" />
      <div class="dashboard__main">
        <!-- 左侧面板 -->
        <aside class="side-panel">
          <!-- 类别筛选 -->
          <div class="p-card">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>商业类别筛选<span class="p-card__decor"></span></div>
            <div class="p-card__bd">
              <div class="filter-grid">
                <button v-for="f in filters" :key="f.key"
                  class="filter-btn" :class="{ 'filter-btn--active': activeFilter === f.key }"
                  @click="activeFilter = f.key">{{ f.label }}</button>
              </div>
            </div>
          </div>
          <!-- 区排行 -->
          <div class="p-card p-card--flex">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>各行政区商业数量<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--chart"><RankingBar /></div>
          </div>
          <!-- 类型占比 -->
          <div class="p-card p-card--flex">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>商业类型占比<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--chart"><CategoryPie /></div>
          </div>
        </aside>

        <!-- 中央地图 -->
        <div class="center-map">
          <Map3D geojson-url="/data/wuhan_districts.geojson" :layer="activeLayer" :show-poi-dots="true" :poi-filter="activeFilter"
            @region-change="onRegionChange" @ready="onMapReady" />
          <div class="map-overlay-btns">
            <button v-for="l in mapLayers" :key="l.key"
              class="mo-btn" :class="{ 'mo-btn--active': activeLayer === l.key }"
              @click="activeLayer = l.key">{{ l.label }}</button>
          </div>
          <div v-if="activeLayer === 'heat'" class="heat-scale">
            <span class="heat-scale-label">高</span>
            <div class="heat-scale-bar"></div>
            <span class="heat-scale-label">低</span>
          </div>
        </div>
      </div>
      <!-- 底部 -->
      <div class="bottom-bar">
        <span>当前图层：<b>{{ activeLayerLabel }}</b></span>
        <span>|</span>
        <span>区域：<b>{{ currentRegion }}</b></span>
        <span>|</span>
        <span>更新时间：2026-06-28</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Header from '@/components/Header.vue'
import Map3D from '@/three/Map3D.vue'
import RankingBar from '@/charts/RankingBar.vue'
import CategoryPie from '@/charts/CategoryPie.vue'

const wrapperRef = ref(null)
const ready = ref(false)
const activeLayer = ref('poi')
const activeFilter = ref('all')
const currentRegion = ref('武汉市')

const filters = [
  { key: 'all', label: '全部' },
  { key: '专卖店', label: '专卖店' },
  { key: '便利店', label: '便利店' },
  { key: '服装鞋帽', label: '服装鞋帽' },
  { key: '超市', label: '超市' },
  { key: '商场', label: '商场' },
  { key: '家电电子', label: '家电电子' },
  { key: '文体用品', label: '文体用品' },
  { key: '特色商业街', label: '特色商业街' }
]

const mapLayers = [
  { key: 'poi', label: '商业POI' },
  { key: 'heat', label: '热力图' },
  { key: 'district', label: '行政区' }
]

const activeLayerLabel = computed(() => {
  const f = mapLayers.find(l => l.key === activeLayer.value)
  return f ? f.label : '商业POI'
})

function onRegionChange(n) { currentRegion.value = n || '武汉市' }
function onMapReady() {}

const PAGE_W = 1920, PAGE_H = 1080
function handleResize() {
  if (!wrapperRef.value) return
  const s = Math.min(window.innerWidth / PAGE_W, window.innerHeight / PAGE_H)
  wrapperRef.value.style.transform = `scale(${s})`
}
onMounted(() => { handleResize(); window.addEventListener('resize', handleResize); requestAnimationFrame(() => ready.value = true) })
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>

<style scoped>
.dashboard-wrapper { width:1920px; height:1080px; transform-origin:center; overflow:hidden; }
.dashboard { width:100%; height:100%; display:flex; flex-direction:column; background:var(--bg-deep); }
.dashboard__header, .dashboard__main > *, .bottom-bar { opacity:0; }
.dashboard--ready .dashboard__header { animation: fd .5s .05s forwards; }
.dashboard--ready .dashboard__main > :first-child { animation: fl .45s .2s forwards; }
.dashboard--ready .dashboard__main > :last-child { animation: fr .45s .35s forwards; }
.dashboard--ready .center-map { animation: fs .6s .5s forwards; }
.dashboard--ready .bottom-bar { animation: fu .4s .65s forwards; }
@keyframes fd { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }
@keyframes fl { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
@keyframes fr { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
@keyframes fs { from{opacity:0;transform:scale(.97)} to{opacity:1;transform:scale(1)} }
@keyframes fu { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

.dashboard__main { flex:1; display:flex; min-height:0; }
.side-panel { width:380px; flex-shrink:0; display:flex; flex-direction:column; gap:10px; padding:10px; overflow-y:auto; }
.center-map { flex:1; min-width:0; position:relative; border-left:1px solid var(--border-light); border-right:1px solid var(--border-light); }

.p-card { background:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-lg); backdrop-filter:blur(12px); overflow:hidden; transition:border-color var(--duration),box-shadow var(--duration),transform var(--duration); }
.p-card:hover { border-color:var(--border); box-shadow:var(--shadow-glow),var(--shadow-lg); transform:translateY(-2px); }
.p-card--flex { flex:1; min-height:0; display:flex; flex-direction:column; }
.p-card--scroll { min-height:0; }
.p-card__hd { display:flex; align-items:center; gap:8px; padding:14px 16px 0; flex-shrink:0; font-size:13px; font-weight:600; color:var(--text-title); letter-spacing:1px; }
.p-card__icon { font-size:10px; color:var(--blue); }
.p-card__decor { flex:1; height:1px; background:linear-gradient(90deg,var(--border-light),transparent); }
.p-card__bd { padding:12px 16px 16px; }
.p-card__bd--chart { flex:1; min-height:0; position:relative; padding:6px 12px 6px 4px; }
.p-card__bd--scroll { flex:1; min-height:0; overflow-y:auto; padding:8px 16px 12px; }
.p-card__bd--scroll::-webkit-scrollbar { width:3px; }
.p-card__bd--scroll::-webkit-scrollbar-track { background:transparent; }
.p-card__bd--scroll::-webkit-scrollbar-thumb { background:rgba(58,160,255,.18); border-radius:3px; }

.kpi-r { display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid rgba(58,160,255,.05); font-size:12px; color:var(--text-desc); }
.kpi-r:last-child { border-bottom:none; }
.kpi-v { font-family:var(--font-number); font-size:15px; font-weight:600; color:var(--blue); }
n.filter-grid { display:flex; flex-wrap:wrap; gap:6px; }
.filter-btn { padding:5px 14px; border:1px solid var(--border-light); border-radius:var(--radius-sm); background:transparent; color:var(--text-desc); font-family:var(--font-family); font-size:11px; cursor:pointer; transition:all var(--duration); letter-spacing:.5px; }
.filter-btn:hover { border-color:var(--blue); color:var(--text-body); }
.filter-btn--active { background:var(--blue-soft); border-color:var(--blue); color:var(--text-title); }

.map-overlay-btns { position:absolute; top:10px; left:50%; transform:translateX(-50%); z-index:15; display:flex; gap:4px; }
.mo-btn { padding:4px 14px; border:1px solid rgba(80,140,210,.2); border-radius:var(--radius-sm); background:rgba(10,20,40,.75); color:rgba(150,200,240,.7); font-size:11px; cursor:pointer; backdrop-filter:blur(6px); transition:all .15s; letter-spacing:.5px; }
.mo-btn:hover { background:rgba(25,50,100,.6); border-color:rgba(80,140,210,.5); color:#e0f2fe; }
.mo-btn--active { background:rgba(59,130,246,.25); border-color:rgba(59,130,246,.45); color:var(--blue); }


.bottom-bar { height:32px; display:flex; align-items:center; justify-content:center; gap:18px; border-top:1px solid var(--border-light); background:rgba(7,17,31,.72); font-size:11px; color:var(--text-muted); flex-shrink:0; }
.bottom-bar b { color:var(--text-body); font-weight:500; }

.heat-scale { position:absolute; right:16px; bottom:16px; z-index:16; display:flex; align-items:center; gap:6px; background:rgba(10,20,40,.8); border:1px solid rgba(60,120,200,.12); border-radius:var(--radius-sm); padding:6px 10px; }
.heat-scale-label { font-size:10px; color:var(--text-muted); }
.heat-scale-bar { width:120px; height:10px; border-radius:5px; background:linear-gradient(90deg, #fff, #ff0, #f00); }
</style>
