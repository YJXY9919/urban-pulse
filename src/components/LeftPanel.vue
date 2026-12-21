<!-- ============================================
  Urban Pulse — LeftPanel.vue
  商业概况 / TOP10 / 类型占比(ECharts) / 数据说明
  数据源: overview.json / top10.json / category.json
  ============================================ -->
<template>
  <aside class="left-panel">
    <!-- ① 商业概况 -->
    <Card title="商业概况" icon="◆" class="left-panel__card">
      <div class="kpi-grid">
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">POI 总量</span>
          <span class="kpi-grid__value">{{ overview.total_shops?.toLocaleString() || '--' }}</span>
        </div>
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">业态类别</span>
          <span class="kpi-grid__value">{{ overview.total_categories || '--' }}</span>
        </div>
        <div class="kpi-grid__row">
          <span class="kpi-grid__label">覆盖行政区</span>
          <span class="kpi-grid__value">{{ overview.total_districts_in_data || '--' }}</span>
        </div>
      </div>
    </Card>

    <!-- ② 商业TOP10 — 滚动排行 -->
    <div class="top10-card">
      <div class="top10-card__header">
        <span class="top10-card__icon">◆</span>
        <h3 class="top10-card__title">商业 TOP 10</h3>
        <span class="top10-card__decor"></span>
      </div>
      <div class="top10-card__body">
        <div class="rank-list">
          <div v-for="item in top10List" :key="item.rank" class="rank-list__item">
            <span class="rank-list__index" :class="{ 'rank-list__index--top': item.rank <= 3 }">{{ item.rank }}</span>
            <div class="rank-list__info">
              <span class="rank-list__name">{{ item.name }}</span>
              <span class="rank-list__desc">{{ item.description }}</span>
            </div>
            <span class="rank-list__district">{{ item.district }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ③ 商业类型占比 — ECharts 环形图 -->
    <Card title="商业类型占比" icon="◆" class="left-panel__card">
      <CategoryPie />
    </Card>

    <!-- ④ 数据说明 -->
    <Card title="数据说明" icon="◆" class="left-panel__card">
      <div class="desc-list">
        <div class="desc-list__item">
          <span class="desc-list__dot desc-list__dot--blue"></span>
          <span>{{ overview.data_source || '武汉零售 POI 数据集' }}</span>
        </div>
        <div class="desc-list__item">
          <span class="desc-list__dot desc-list__dot--green"></span>
          <span>轨道交通线路与站点</span>
        </div>
        <div class="desc-list__item">
          <span class="desc-list__dot desc-list__dot--yellow"></span>
          <span>坐标系: {{ overview.coordinate_system || 'WGS84' }}</span>
        </div>
        <div class="desc-list__item">
          <span class="desc-list__dot desc-list__dot--blue"></span>
          <span>Moran's I: {{ overview.summary?.global_moran_i || '--' }}</span>
        </div>
        <div class="desc-list__item">
          <span class="desc-list__dot desc-list__dot--green"></span>
          <span>置信度 p &lt; 0.001</span>
        </div>
      </div>
    </Card>
  </aside>
</template>

<script setup>
import Card from '@/components/Card.vue'
import CategoryPie from '@/charts/CategoryPie.vue'
import overviewData from '@/data/overview.json'
import top10Data from '@/data/top10.json'

const overview = overviewData
const top10List = top10Data
</script>

<style scoped>
/* ---- 左侧面板 ---- */
.left-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  overflow-y: auto;
}

.left-panel__card {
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

/* ==================== TOP10 卡片 (独立滚动) ==================== */
.top10-card {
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
  transition:
    border-color var(--duration) var(--ease),
    box-shadow  var(--duration) var(--ease),
    transform   var(--duration) var(--ease);
}

.top10-card:hover {
  border-color: var(--border);
  box-shadow: var(--shadow-glow), var(--shadow-lg);
  transform: translateY(-2px);
}

.top10-card__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 18px 0;
  flex-shrink: 0;
}

.top10-card__icon {
  font-size: 10px;
  color: var(--blue);
  flex-shrink: 0;
}

.top10-card__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-title);
  letter-spacing: 1.5px;
  flex-shrink: 0;
}

.top10-card__decor {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--border-light), transparent);
  align-self: center;
}

.top10-card__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 18px 14px;
}

/* 滚动条 */
.top10-card__body::-webkit-scrollbar { width: 3px; }
.top10-card__body::-webkit-scrollbar-track { background: transparent; }
.top10-card__body::-webkit-scrollbar-thumb { background: rgba(58,160,255,0.18); border-radius: 3px; }
.top10-card__body::-webkit-scrollbar-thumb:hover { background: rgba(58,160,255,0.35); }

/* ==================== 排行列表 ==================== */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rank-list__item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 5px 0;
  border-bottom: 1px solid rgba(58,160,255,0.05);
}

.rank-list__item:last-child {
  border-bottom: none;
}

.rank-list__index {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-number);
  font-size: 10px;
  font-weight: 600;
  color: var(--text-desc);
  background: rgba(58,160,255,0.08);
  border-radius: var(--radius-sm);
  flex-shrink: 0;
  margin-top: 1px;
}

.rank-list__index--top {
  color: var(--text-title);
  background: var(--blue-soft);
}

.rank-list__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.rank-list__name {
  font-size: 12px;
  color: var(--text-body);
  font-weight: 500;
}

.rank-list__desc {
  font-size: 10px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-list__district {
  font-size: 10px;
  color: var(--blue);
  flex-shrink: 0;
  font-family: var(--font-number);
}

/* ==================== 数据说明列表 ==================== */
.desc-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.desc-list__item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--text-desc);
}

.desc-list__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.desc-list__dot--blue   { background: var(--blue); }
.desc-list__dot--green  { background: var(--green); }
.desc-list__dot--yellow { background: var(--yellow); }
</style>
