<!-- ============================================
  Urban Pulse — BottomPanel.vue
  三个 ECharts 图表: 区域商业排行 / ANN分析 / 轨道交通缓冲
  数据源: ranking.json / ann.json / buffer.json
  ============================================ -->
<template>
  <section class="bottom-panel">
    <!-- ① 区域商业排行 -->
    <div class="chart-card">
      <div class="chart-card__header">
        <span class="chart-card__icon">◆</span>
        <h3 class="chart-card__title">区域商业排行</h3>
        <span class="chart-card__decor"></span>
      </div>
      <div class="chart-card__body">
        <RankingBar />
      </div>
    </div>

    <!-- ② ANN 分析 -->
    <div class="chart-card">
      <div class="chart-card__header">
        <span class="chart-card__icon">◆</span>
        <h3 class="chart-card__title">ANN 最近邻分析</h3>
        <span class="chart-card__decor"></span>
      </div>
      <div class="chart-card__body">
        <AnnScatter />
      </div>
    </div>

    <!-- ③ 轨道交通缓冲分析 -->
    <div class="chart-card">
      <div class="chart-card__header">
        <span class="chart-card__icon">◆</span>
        <h3 class="chart-card__title">轨道交通缓冲分析</h3>
        <span class="chart-card__decor"></span>
      </div>
      <div class="chart-card__body">
        <BufferBar />
      </div>
    </div>
  </section>
</template>

<script setup>
import RankingBar from '@/charts/RankingBar.vue'
import AnnScatter from '@/charts/AnnScatter.vue'
import BufferBar from '@/charts/BufferBar.vue'
</script>

<style scoped>
/* ---- 底部面板 ---- */
.bottom-panel {
  height: 100%;
  display: flex;
  gap: 14px;
  padding: 0 14px 14px;
}

/* ==================== 通用 ChartCard 样式 ==================== */
.chart-card {
  flex: 1;
  min-width: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: border-color var(--duration) var(--ease), box-shadow var(--duration) var(--ease);
}

.chart-card:hover {
  border-color: var(--border);
  box-shadow: var(--shadow-glow);
}

.chart-card__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}

.chart-card__icon {
  font-size: 10px;
  color: var(--blue);
  flex-shrink: 0;
}

.chart-card__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-title);
  letter-spacing: 1px;
  flex-shrink: 0;
}

.chart-card__decor {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--border-light), transparent);
}

.chart-card__body {
  flex: 1;
  min-height: 0;
  padding: 8px 12px 8px 4px;
  position: relative;
}
</style>
