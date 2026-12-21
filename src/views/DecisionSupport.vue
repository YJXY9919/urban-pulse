<!-- ============================================
  Urban Pulse — DecisionSupport.vue
  决策建议页面：未来如何优化商业布局？
  ============================================ -->
<template>
  <div class="dashboard-wrapper" ref="wrapperRef">
    <div class="dashboard" :class="{ 'dashboard--ready': ready }">
      <Header class="dashboard__header" />
      <div class="dashboard__main">
        <!-- 左侧 -->
        <aside class="side-panel">
          <div class="p-card p-card--flex p-card--scroll">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>商业活力排名 TOP5<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--scroll">
              <div v-for="(v,i) in vitalityRanking" :key="v.name" class="vital-item">
                <span class="vital-no" :class="{ 'vital-no--top': i<3 }">{{ i+1 }}</span>
                <div class="vital-info">
                  <span class="vital-name">{{ v.name }}</span>
                  <span class="vital-sub">评分 {{ v.score }} <span class="vital-up">{{ v.change }}</span></span>
                </div>
                <div class="vital-bar"><div class="vital-fill" :style="{width:v.score+'%'}"></div></div>
              </div>
            </div>
          </div>
          <div class="p-card">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>投资建议<span class="p-card__decor"></span></div>
            <div class="p-card__bd">
              <div v-for="a in investmentAdvice" :key="a.title" class="advice-item">
                <span class="advice-dot" :class="'advice-dot--'+a.priority"></span>
                <div class="advice-text">
                  <span class="advice-title">{{ a.title }}</span>
                  <span class="advice-desc">{{ a.desc }}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
        <!-- 中央地图 -->
        <div class="center-map">
          <Map3D geojson-url="/data/wuhan_districts.geojson" :flat="true" color-by="zone"
            @region-change="onRegionChange" @ready="onMapReady" />
          <div class="map-legend">
            <span v-for="z in zoneData" :key="z.key" class="ml-item">
              <i :style="{background:z.color}" class="ml-dot"></i>{{ z.label }}
            </span>
          </div>
        </div>
        <!-- 右侧 -->
        <aside class="side-panel">
          <div class="p-card p-card--flex">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>智能决策建议<span class="p-card__decor"></span></div>
            <div class="p-card__bd p-card__bd--scroll">
              <div class="decision-item" v-for="(d,i) in decisions" :key="i">
                <span class="decision-icon">◆</span>
                <p>{{ d }}</p>
              </div>
            </div>
          </div>
          <div class="p-card">
            <div class="p-card__hd"><span class="p-card__icon">◆</span>关键指标<span class="p-card__decor"></span></div>
            <div class="p-card__bd">
              <div class="kpi-r"><span>商业覆盖率</span><span class="kpi-v kpi-v--green">87.3%</span></div>
              <div class="kpi-r"><span>需优化区域</span><span class="kpi-v kpi-v--yellow">4</span></div>
              <div class="kpi-r"><span>发展潜力指数</span><span class="kpi-v">72.5</span></div>
              <div class="kpi-r"><span>综合评分</span><span class="kpi-v kpi-v--green">A</span></div>
            </div>
          </div>
        </aside>
      </div>
      <!-- 底部：四张片区卡片 -->
      <div class="bottom-panel">
        <div v-for="z in zoneData" :key="z.key" class="zone-card">
          <div class="zone-hd">
            <span class="zone-icon" :style="{color:z.color}">{{ z.icon }}</span>
            <span class="zone-title">{{ z.label }}</span>
          </div>
          <div class="zone-bd">
            <p class="zone-desc">{{ z.desc }}</p>
            <div class="zone-row"><span class="zone-label">覆盖区域</span><span class="zone-val">{{ z.districts }}</span></div>
            <div class="zone-row"><span class="zone-label">优化建议</span><span class="zone-val zone-val--sm">{{ z.suggestion }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Header from '@/components/Header.vue'
import Map3D from '@/three/Map3D.vue'
import { zoneData, vitalityRanking, investmentAdvice } from '@/data/mockData.js'

const wrapperRef = ref(null)
const ready = ref(false)
const currentRegion = ref('武汉市')

const decisions = [
  '在居住密集区增加社区商业配套，填补500m生活圈服务空白',
  '强化轨道交通换乘站商业综合体建设，提升TOD开发水平',
  '避免同质化竞争，差异化定位各商圈核心功能与业态结构',
  '在外围区域培育次级商业中心，构建多层级商业服务体系'
]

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
.p-card__bd--scroll { flex:1; min-height:0; overflow-y:auto; padding:8px 16px 12px; }
.p-card__bd--scroll::-webkit-scrollbar { width:3px; }
.p-card__bd--scroll::-webkit-scrollbar-track { background:transparent; }
.p-card__bd--scroll::-webkit-scrollbar-thumb { background:rgba(58,160,255,.18); border-radius:3px; }

.vital-item { display:flex; align-items:center; gap:8px; padding:5px 0; border-bottom:1px solid rgba(58,160,255,.05); }
.vital-item:last-child { border-bottom:none; }
.vital-no { width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-family:var(--font-number); font-size:10px; font-weight:600; color:var(--text-desc); background:rgba(58,160,255,.08); border-radius:var(--radius-sm); flex-shrink:0; }
.vital-no--top { color:var(--text-title); background:var(--blue-soft); }
.vital-info { display:flex; flex-direction:column; gap:1px; min-width:70px; }
.vital-name { font-size:12px; color:var(--text-body); font-weight:500; }
.vital-sub { font-size:10px; color:var(--text-muted); }
.vital-up { color:var(--green); }
.vital-bar { flex:1; height:4px; border-radius:2px; background:rgba(255,255,255,.06); overflow:hidden; }
.vital-fill { height:100%; border-radius:2px; background:linear-gradient(90deg,var(--blue),var(--green)); transition:width .5s; }

.advice-item { display:flex; gap:8px; align-items:flex-start; padding:6px 0; border-bottom:1px solid rgba(58,160,255,.05); }
.advice-item:last-child { border-bottom:none; }
.advice-dot { width:6px; height:6px; border-radius:50%; flex-shrink:0; margin-top:4px; }
.advice-dot--high { background:var(--yellow); }
.advice-dot--medium { background:var(--blue); }
.advice-dot--low { background:var(--text-muted); }
.advice-text { display:flex; flex-direction:column; gap:2px; }
.advice-title { font-size:12px; color:var(--text-body); font-weight:500; }
.advice-desc { font-size:10px; color:var(--text-muted); }

.decision-item { display:flex; gap:8px; align-items:flex-start; padding:6px 0; border-bottom:1px solid rgba(58,160,255,.05); }
.decision-item:last-child { border-bottom:none; }
.decision-icon { font-size:8px; color:var(--green); flex-shrink:0; margin-top:3px; }
.decision-item p { font-size:11px; color:var(--text-desc); line-height:1.6; }

.kpi-r { display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid rgba(58,160,255,.05); font-size:12px; color:var(--text-desc); }
.kpi-r:last-child { border-bottom:none; }
.kpi-v { font-family:var(--font-number); font-size:15px; font-weight:600; color:var(--blue); }
.kpi-v--green { color:var(--green); }
.kpi-v--yellow { color:var(--yellow); }

.map-legend { position:absolute; bottom:10px; left:50%; transform:translateX(-50%); z-index:15; display:flex; gap:16px; background:rgba(10,20,40,.8); border:1px solid rgba(60,120,200,.12); border-radius:var(--radius-sm); padding:6px 16px; backdrop-filter:blur(6px); }
.ml-item { display:flex; align-items:center; gap:6px; font-size:11px; color:var(--text-desc); }
.ml-dot { display:inline-block; width:8px; height:8px; border-radius:2px; flex-shrink:0; }

.bottom-panel { height:200px; display:flex; gap:10px; padding:0 10px 10px; flex-shrink:0; }
.zone-card { flex:1; background:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-lg); backdrop-filter:blur(12px); overflow:hidden; display:flex; flex-direction:column; transition:border-color var(--duration),box-shadow var(--duration),transform var(--duration); }
.zone-card:hover { border-color:var(--border); box-shadow:var(--shadow-glow); transform:translateY(-2px); }
.zone-hd { display:flex; align-items:center; gap:10px; padding:14px 16px 8px; flex-shrink:0; }
.zone-icon { font-size:14px; }
.zone-title { font-size:14px; font-weight:600; color:var(--text-title); letter-spacing:1px; }
.zone-bd { flex:1; padding:0 16px 14px; display:flex; flex-direction:column; gap:6px; }
.zone-desc { font-size:11px; color:var(--text-desc); line-height:1.5; }
.zone-row { display:flex; justify-content:space-between; font-size:11px; }
.zone-label { color:var(--text-muted); }
.zone-val { color:var(--text-body); font-weight:500; }
.zone-val--sm { font-size:10px; max-width:180px; text-align:right; }
</style>
