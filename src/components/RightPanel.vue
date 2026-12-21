<!-- ============================================
  Urban Pulse — RightPanel.vue
  商业热度 / 热点区域 / 活跃指数 / 分析结论
  数据源: overview.json / ranking.json / ann.json
  ============================================ -->
<template>
  <aside class="right-panel">
    <!-- ① 商业热度 — KPI -->
    <Card title="商业热度" icon="◆" class="right-panel__card">
      <div class="kpi-grid">
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">Moran's I</span>
          <span class="kpi-grid__value kpi-grid__value--yellow">{{ overview.summary?.global_moran_i || '--' }}</span>
        </div>
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">Z-Score</span>
          <span class="kpi-grid__value">{{ overview.summary?.moran_z_score?.toFixed(1) || '--' }}</span>
        </div>
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">密度最高区</span>
          <span class="kpi-grid__value kpi-grid__value--sm">{{ overview.summary?.highest_density_district || '--' }}</span>
        </div>
      </div>
    </Card>

    <!-- ② 热点区域 — 可滚动 -->
    <div class="hotspot-card">
      <div class="hotspot-card__header">
        <span class="hotspot-card__icon">◆</span>
        <h3 class="hotspot-card__title">热点区域</h3>
        <span class="hotspot-card__decor"></span>
      </div>
      <div class="hotspot-card__body">
        <div class="hotspot-list">
          <div v-for="item in hotspotList" :key="item.district" class="hotspot-list__item">
            <span class="hotspot-list__dot" :class="'hotspot-list__dot--' + item.level"></span>
            <span class="hotspot-list__name">{{ item.district }}</span>
            <span class="hotspot-list__value">{{ item.density }}</span>
            <span class="hotspot-list__badge" :class="'hotspot-list__badge--' + item.level">{{ item.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ③ 商业活跃指数 -->
    <Card title="商业活跃指数" icon="◆" class="right-panel__card">
      <div class="gauge-placeholder">
        <div class="gauge-placeholder__ring">
          <svg class="gauge-placeholder__arc" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(58,160,255,0.08)" stroke-width="6" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--green)" stroke-width="6"
                    stroke-dasharray="182 69" stroke-linecap="round" transform="rotate(-90 50 50)" />
          </svg>
          <span class="gauge-placeholder__value">{{ gaugeValue }}</span>
        </div>
        <div class="gauge-placeholder__meta">
          <span class="gauge-placeholder__label">集聚指数</span>
          <span class="gauge-placeholder__grade">显著</span>
        </div>
      </div>
    </Card>

    <!-- ④ 分析结论 -->
    <Card title="分析结论" icon="◆" class="right-panel__card">
      <div class="conclusion-list">
        <div class="conclusion-list__item">
          <span class="conclusion-list__marker">01</span>
          <p>{{ overview.summary?.moran_interpretation || '商业呈明显聚集趋势' }}</p>
        </div>
        <div class="conclusion-list__item">
          <span class="conclusion-list__marker">02</span>
          <p>轨道交通 500m 缓冲区内覆盖 {{ bufferSummary }}% POI，轨道显著促进商业集聚</p>
        </div>
        <div class="conclusion-list__item">
          <span class="conclusion-list__marker">03</span>
          <p>外围区域密度 &lt;10/km²，仍有较大发展潜力</p>
        </div>
      </div>
    </Card>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import Card from '@/components/Card.vue'
import overviewData from '@/data/overview.json'
import rankingData from '@/data/ranking.json'
import bufferData from '@/data/buffer.json'

const overview = overviewData

/* ---- 热点列表：按密度排序 Top 5 ---- */
const hotspotList = computed(() => {
  const sorted = [...rankingData]
    .filter(d => d.density != null)
    .sort((a, b) => b.density - a.density)
    .slice(0, 8)
  return sorted.map(d => ({
    district: d.district,
    density: d.density + ' /km²',
    level: d.density > 50 ? 'high' : d.density > 15 ? 'medium' : 'low',
    label: d.density > 50 ? '高' : d.density > 15 ? '中' : '低'
  }))
})

/* ---- 活跃指数 (基于 Moran's I) ---- */
const gaugeValue = computed(() => {
  return overview.summary?.global_moran_i
    ? (overview.summary.global_moran_i * 100).toFixed(1)
    : '57.6'
})

/* ---- 500m 缓冲区覆盖率 ---- */
const bufferSummary = computed(() => {
  return bufferData.summary?.total_buffers?.[0]?.percentage || '39.9'
})
</script>

<style scoped>
/* ---- 右侧面板 ---- */
.right-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  overflow-y: auto;
}

.right-panel__card {
  flex: 1;
  min-height: 0;
}

/* ==================== KPI 网格 ==================== */
.kpi-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.kpi-grid__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.kpi-grid__label {
  font-size: 12px;
  color: var(--text-desc);
}

.kpi-grid__value {
  font-family: var(--font-number);
  font-size: 20px;
  font-weight: 600;
  color: var(--blue);
}

.kpi-grid__value--yellow { color: var(--yellow); }

.kpi-grid__value--sm {
  font-size: 14px;
  font-family: var(--font-family);
}

/* ==================== 热点卡片 (独立滚动) ==================== */
.hotspot-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  overflow: hidden;
  transition: border-color var(--duration) var(--ease), box-shadow var(--duration) var(--ease), transform var(--duration) var(--ease);
}

.hotspot-card:hover {
  border-color: var(--border);
  box-shadow: var(--shadow-glow), var(--shadow-lg);
  transform: translateY(-2px);
}

.hotspot-card__header {
  display: flex; align-items: center; gap: 10px;
  padding: 16px 18px 0; flex-shrink: 0;
}

.hotspot-card__icon { font-size: 10px; color: var(--blue); flex-shrink: 0; }
.hotspot-card__title { font-size: 13px; font-weight: 600; color: var(--text-title); letter-spacing: 1.5px; flex-shrink: 0; }
.hotspot-card__decor { flex: 1; height: 1px; background: linear-gradient(90deg, var(--border-light), transparent); align-self: center; }

.hotspot-card__body {
  flex: 1; min-height: 0; overflow-y: auto; padding: 10px 18px 14px;
}

.hotspot-card__body::-webkit-scrollbar { width: 3px; }
.hotspot-card__body::-webkit-scrollbar-track { background: transparent; }
.hotspot-card__body::-webkit-scrollbar-thumb { background: rgba(58,160,255,0.18); border-radius: 3px; }
.hotspot-card__body::-webkit-scrollbar-thumb:hover { background: rgba(58,160,255,0.35); }

/* ==================== 热点列表 ==================== */
.hotspot-list { display: flex; flex-direction: column; gap: 4px; }

.hotspot-list__item {
  display: flex; align-items: center; gap: 8px; padding: 4px 0;
  border-bottom: 1px solid rgba(58,160,255,0.05);
}

.hotspot-list__item:last-child { border-bottom: none; }

.hotspot-list__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.hotspot-list__dot--high   { background: var(--yellow); box-shadow: 0 0 6px rgba(255,200,87,0.35); }
.hotspot-list__dot--medium { background: var(--blue); }
.hotspot-list__dot--low    { background: var(--text-muted); }

.hotspot-list__name { flex: 1; font-size: 12px; color: var(--text-body); }

.hotspot-list__value {
  font-family: var(--font-number); font-size: 11px; color: var(--blue); flex-shrink: 0;
}

.hotspot-list__badge {
  font-family: var(--font-number); font-size: 10px; font-weight: 500;
  padding: 1px 8px; border-radius: var(--radius-sm); flex-shrink: 0;
}

.hotspot-list__badge--high {
  color: var(--yellow); border: 1px solid rgba(255,200,87,0.28); background: rgba(255,200,87,0.08);
}

.hotspot-list__badge--medium {
  color: var(--blue); border: 1px solid var(--blue-soft); background: rgba(58,160,255,0.08);
}

.hotspot-list__badge--low {
  color: var(--text-muted); border: 1px solid rgba(113,131,154,0.2); background: rgba(113,131,154,0.06);
}

/* ==================== 仪表盘 ==================== */
.gauge-placeholder { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 0; }

.gauge-placeholder__ring { position: relative; width: 84px; height: 84px; display: flex; align-items: center; justify-content: center; }
.gauge-placeholder__arc { position: absolute; inset: 0; width: 100%; height: 100%; }

.gauge-placeholder__value {
  font-family: var(--font-number); font-size: 18px; font-weight: 700; color: var(--text-title); z-index: 2;
}

.gauge-placeholder__meta { display: flex; flex-direction: column; align-items: center; gap: 1px; }
.gauge-placeholder__label { font-size: 10px; color: var(--text-desc); }
.gauge-placeholder__grade { font-family: var(--font-number); font-size: 14px; font-weight: 700; color: var(--green); }

/* ==================== 结论列表 ==================== */
.conclusion-list { display: flex; flex-direction: column; gap: 10px; }

.conclusion-list__item { display: flex; gap: 8px; align-items: flex-start; }

.conclusion-list__marker {
  font-family: var(--font-number); font-size: 12px; font-weight: 600; color: var(--blue);
  flex-shrink: 0; opacity: 0.7;
}

.conclusion-list__item p { font-size: 11px; color: var(--text-desc); line-height: 1.6; }
</style>
