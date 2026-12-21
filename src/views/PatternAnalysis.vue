<!-- ============================================
  Urban Pulse — PatternAnalysis.vue
  规律分析页面：商业为什么这样分布？
  ============================================ -->
<template>
  <div class="dashboard-wrapper" ref="wrapperRef">
    <div class="dashboard" :class="{ 'dashboard--ready': ready }">
      <Header class="dashboard__header" />
      <div class="dashboard__main">
        <!-- 左侧 -->
        <aside class="side-panel">
          <div class="p-card p-card--flex">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>ANN 最近邻分析<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--chart"><AnnScatter /></div>
          </div>
          <div class="p-card">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>ANN 统计指标<span class="p-card__decor"></span></div>
            <div class="p-card__bd">
              <div class="kpi-r"><span>观测平均距离</span><span class="kpi-v">{{ overallStats.observedDist }}m</span></div>
              <div class="kpi-r"><span>期望平均距离</span><span class="kpi-v">{{ overallStats.expectedDist }}m</span></div>
              <div class="kpi-r"><span>最近邻比率</span><span class="kpi-v kpi-v--green">{{ overallStats.nnRatio }}</span></div>
              <div class="kpi-r"><span>Z 得分</span><span class="kpi-v">{{ overallStats.zScore }}</span></div>
              <div class="kpi-r"><span>P 值</span><span class="kpi-v">{{ overallStats.pValue }}</span></div>
              <div class="kpi-r"><span>聚集模式</span><span class="kpi-v kpi-v--sm kpi-v--green">{{ overallStats.pattern }}</span></div>
              <div class="kpi-r"><span>POI 总量</span><span class="kpi-v">{{ overallStats.totalPOI.toLocaleString() }}</span></div>
            </div>
          </div>
        </aside>
        <!-- 中央地图 -->
        <div class="center-map">
          <Map3D geojson-url="/data/wuhan_districts.geojson" :layer="mappedLayer"
            @region-change="onRegionChange" @ready="onMapReady" />
          <div class="map-overlay-btns">
            <button v-for="l in analysisModes" :key="l.key"
              class="mo-btn" :class="{ 'mo-btn--active': activeMode === l.key }"
              @click="activeMode = l.key">{{ l.label }}</button>
          </div>
        </div>
        <!-- 右侧 -->
        <aside class="side-panel">
          <div class="p-card">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>莫兰指数分析<span class="p-card__decor"></span></div>
            <div class="p-card__bd">
              <div class="kpi-r"><span>全局莫兰指数</span><span class="kpi-v kpi-v--yellow">{{ moranAnalysis.global_i }}</span></div>
              <div class="kpi-r"><span>Z 得分</span><span class="kpi-v">{{ moranAnalysis.z_score.toFixed(1) }}</span></div>
              <div class="kpi-r"><span>P 值</span><span class="kpi-v">0.001</span></div>
            </div>
          </div>
          <div class="p-card p-card--flex p-card--scroll">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>LISA 热点分析<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--scroll">
              <div v-for="h in lisaHotspots" :key="h.name" class="lisa-item">
                <span class="lisa-dot" :style="{ background: h.color }"></span>
                <span class="lisa-name">{{ h.name }}</span>
                <span class="lisa-badge" :style="{ color: h.color, borderColor: h.color }">{{ h.label }}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
      <!-- 底部 -->
      <div class="bottom-panel">
        <div class="bp-chart">
          <div class="bp-hd"><span class="bp-icon">◆</span>轨道交通缓冲区分析<span class="bp-decor"></span></div>
          <div class="bp-bd"><BufferBar /></div>
        </div>
        <div class="bp-conclusions">
          <div class="bp-hd"><span class="bp-icon">◆</span>分析结论<span class="bp-decor"></span></div>
          <div class="bp-bd">
            <div class="conc-item"><span class="conc-num">01</span><p>{{ moranAnalysis.interpretation }}</p></div>
            <div class="conc-item"><span class="conc-num">02</span><p>轨道交通对商业布局具有明显促进作用，500m缓冲区覆盖约40%商业网点</p></div>
            <div class="conc-item"><span class="conc-num">03</span><p>核心商圈形成多中心聚集结构，外围区域商业发展潜力较大</p></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Header from '@/components/Header.vue'
import Map3D from '@/three/Map3D.vue'
import AnnScatter from '@/charts/AnnScatter.vue'
import BufferBar from '@/charts/BufferBar.vue'
import annData from '@/data/ann.json'
import { moranAnalysis, lisaHotspots } from '@/data/mockData.js'

const wrapperRef = ref(null)
const ready = ref(false)
const activeMode = ref('hotspot')
const currentRegion = ref('武汉市')

// 从 ann.json 提取总体统计（取第一条分类数据作为参考）
const firstCat = annData.categories[0]
const overallStats = computed(() => ({
  observedDist: firstCat.observed_distance_m.toFixed(1),
  expectedDist: firstCat.expected_distance_m.toFixed(1),
  nnRatio: firstCat.r_value.toFixed(4),
  zScore: firstCat.z_score.toFixed(1),
  pValue: '< 0.001',
  pattern: firstCat.pattern,
  totalPOI: annData.categories.reduce((s, c) => s + c.count, 0)
}))

const analysisModes = [
  { key: 'hotspot', label: '热点分析' }
]

// 分析模式 → 图层键映射
const mappedLayer = computed(() => 'analysis')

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
.dashboard__header,.dashboard__main>*,.bottom-panel { opacity:0; }
.dashboard--ready .dashboard__header { animation:fd .5s .05s forwards; }
.dashboard--ready .dashboard__main>:first-child { animation:fl .45s .2s forwards; }
.dashboard--ready .dashboard__main>:last-child { animation:fr .45s .35s forwards; }
.dashboard--ready .center-map { animation:fs .6s .5s forwards; }
.dashboard--ready .bottom-panel { animation:fu .4s .65s forwards; }
@keyframes fd{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:translateY(0)}}
@keyframes fl{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
@keyframes fr{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes fs{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
@keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}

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
.kpi-v--green { color:var(--green); }
.kpi-v--yellow { color:var(--yellow); }
.kpi-v--sm { font-size:12px; font-family:var(--font-family); }

.lisa-item { display:flex; align-items:center; gap:8px; padding:5px 0; border-bottom:1px solid rgba(58,160,255,.05); }
.lisa-item:last-child { border-bottom:none; }
.lisa-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
.lisa-name { flex:1; font-size:12px; color:var(--text-body); }
.lisa-badge { font-size:10px; padding:1px 8px; border-radius:var(--radius-sm); border:1px solid; background:transparent; flex-shrink:0; }

.map-overlay-btns { position:absolute; top:10px; left:50%; transform:translateX(-50%); z-index:15; display:flex; gap:4px; }
.mo-btn { padding:4px 14px; border:1px solid rgba(80,140,210,.2); border-radius:var(--radius-sm); background:rgba(10,20,40,.75); color:rgba(150,200,240,.7); font-size:11px; cursor:pointer; backdrop-filter:blur(6px); transition:all .15s; letter-spacing:.5px; }
.mo-btn:hover { background:rgba(25,50,100,.6); border-color:rgba(80,140,210,.5); color:#e0f2fe; }
.mo-btn--active { background:rgba(59,130,246,.25); border-color:rgba(59,130,246,.45); color:var(--blue); }

.bottom-panel { height:240px; display:flex; gap:10px; padding:0 10px 10px; flex-shrink:0; }
.bp-chart { flex:1.4; min-width:0; display:flex; flex-direction:column; background:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-lg); overflow:hidden; }
.bp-conclusions { flex:1; min-width:0; display:flex; flex-direction:column; background:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-lg); overflow:hidden; }
.bp-hd { display:flex; align-items:center; gap:8px; padding:12px 16px; border-bottom:1px solid var(--border-light); flex-shrink:0; font-size:13px; font-weight:600; color:var(--text-title); letter-spacing:1px; }
.bp-icon { font-size:10px; color:var(--blue); }
.bp-decor { flex:1; height:1px; background:linear-gradient(90deg,var(--border-light),transparent); }
.bp-bd { flex:1; min-height:0; position:relative; padding:8px 12px 8px 4px; }

.conc-item { display:flex; gap:8px; align-items:flex-start; padding:10px 16px; border-bottom:1px solid rgba(58,160,255,.05); }
.conc-item:last-child { border-bottom:none; }
.conc-num { font-family:var(--font-number); font-size:12px; font-weight:600; color:var(--blue); flex-shrink:0; opacity:.7; }
.conc-item p { font-size:12px; color:var(--text-desc); line-height:1.6; }
</style>
