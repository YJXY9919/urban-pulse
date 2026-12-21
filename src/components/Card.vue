<!-- ============================================
  Urban Pulse — Card.vue
  Reusable glass-morphism card.
  Features: diamond icon, title, right decorative line,
  hover glow + subtle float effect.
  ============================================ -->
<template>
  <div class="card" :class="{ 'card--hoverable': hoverable }">
    <!-- 头部: 菱形图标 + 标题 + 右侧装饰线 -->
    <div v-if="title || $slots.header" class="card__header">
      <span v-if="icon" class="card__icon">{{ icon }}</span>
      <h3 v-if="title" class="card__title">{{ title }}</h3>
      <span class="card__decor" aria-hidden="true"></span>
      <slot name="header"></slot>
    </div>

    <!-- 内容区 -->
    <div class="card__body">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  hoverable: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
/* ---- Card 容器 — 毛玻璃质感 ---- */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition:
    border-color var(--duration) var(--ease),
    box-shadow  var(--duration) var(--ease),
    transform   var(--duration) var(--ease);
}

/* ---- Hover: 发光边框 + 轻微上浮 ---- */
.card--hoverable:hover {
  border-color: var(--border);
  box-shadow: var(--shadow-glow), var(--shadow-lg);
  transform: translateY(-2px);
}

/* ---- 头部 ---- */
.card__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 20px 0;
  flex-shrink: 0;
}

/* 菱形图标 */
.card__icon {
  font-size: 10px;
  color: var(--blue);
  flex-shrink: 0;
  line-height: 1;
}

/* 标题 */
.card__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-title);
  letter-spacing: 1.5px;
  flex-shrink: 0;
}

/* 右侧装饰细线 — 填充剩余空间 */
.card__decor {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--border-light), transparent);
  margin-left: 6px;
  align-self: center;
}

/* ---- 内容 ---- */
.card__body {
  padding: 14px 20px 18px;
  position: relative;
  flex: 1;
}
</style>
