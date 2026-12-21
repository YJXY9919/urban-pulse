<!-- ============================================
  Urban Pulse — ChartCard.vue
  Card variant specifically for chart containers.
  Provides a designated chart area with a placeholder.
  ============================================ -->
<template>
  <div class="chart-card">
    <!-- 头部: 标题 + 可选操作区 -->
    <div class="chart-card__header">
      <h3 class="chart-card__title">{{ title }}</h3>
      <slot name="actions"></slot>
    </div>

    <!-- 图表区域 -->
    <div class="chart-card__chart">
      <slot>
        <!-- 默认占位 -->
        <div class="chart-card__placeholder">
          <span class="chart-card__placeholder-icon">📊</span>
          <span class="chart-card__placeholder-text">{{ placeholder }}</span>
        </div>
      </slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  placeholder: {
    type: String,
    default: '图表区域 — 待接入 ECharts'
  }
})
</script>

<style scoped>
/* ---- ChartCard 容器 ---- */
.chart-card {
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: border-color var(--duration) var(--ease),
              box-shadow  var(--duration) var(--ease);
}

.chart-card:hover {
  border-color: var(--border);
  box-shadow: var(--shadow-glow);
}

/* ---- 头部 ---- */
.chart-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 22px;
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}

.chart-card__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-title);
  letter-spacing: 1px;
}

/* ---- 图表区域 ---- */
.chart-card__chart {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
}

/* ---- 占位 ---- */
.chart-card__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  opacity: 0.45;
}

.chart-card__placeholder-icon {
  font-size: 36px;
}

.chart-card__placeholder-text {
  font-size: 13px;
  color: var(--text-desc);
  letter-spacing: 1px;
}
</style>
