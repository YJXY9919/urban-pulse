<!-- ============================================
  Urban Pulse — Header.vue
  Logo + Title (lighter weight) + Real-time clock
  with day-of-week + Online status + Nav buttons
  with blue hover highlight
  ============================================ -->
<template>
  <header class="header">
    <!-- 左侧: Logo + 标题 -->
    <div class="header__left">
      <div class="header__logo">
        <span class="header__logo-icon">◈</span>
      </div>
      <div class="header__title-group">
        <h1 class="header__title">Urban Pulse</h1>
        <p class="header__subtitle">武汉市商业空间分析与可视化决策平台</p>
      </div>
    </div>

    <!-- 右侧: 日期/星期/时间 + 在线状态 + 导航 -->
    <div class="header__right">
      <!-- 日期 + 星期 + 时间 -->
      <div class="header__datetime">
        <span class="header__datetime-date">{{ datePart }}</span>
        <span class="header__datetime-week">{{ weekDay }}</span>
        <span class="header__datetime-sep">|</span>
        <span class="header__datetime-time">{{ timePart }}</span>
      </div>

      <!-- 在线状态 -->
      <div class="header__status">
        <span class="header__status-dot"></span>
        <span class="header__status-label">Online</span>
      </div>

      <!-- 导航按钮组 -->
      <nav class="header__nav">
        <button
          v-for="item in navItems"
          :key="item.key"
          class="header__nav-btn"
          :class="{ 'header__nav-btn--active': activeNav === item.key }"
          @click="router.push(item.path)"
        >
          <span class="header__nav-indicator"></span>
          {{ item.label }}
        </button>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

/* ---- 导航项 ---- */
const navItems = [
  { key: 'overview',  label: '数据总览', path: '/' },
  { key: 'spatial',   label: '空间分布', path: '/spatial' },
  { key: 'analysis',  label: '规律分析', path: '/analysis' },
  { key: 'decision',  label: '决策建议', path: '/decision' }
]

const activeNav = computed(() => {
  const found = navItems.find(item => route.path === item.path)
  return found ? found.key : 'overview'
})

/* ---- 实时时钟 (响应式分段) ---- */
const now = ref(new Date())
let timer = null

const weekNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

const datePart = computed(() => {
  const y = now.value.getFullYear()
  const m = String(now.value.getMonth() + 1).padStart(2, '0')
  const d = String(now.value.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
})

const weekDay = computed(() => weekNames[now.value.getDay()])

const timePart = computed(() => {
  const h = String(now.value.getHours()).padStart(2, '0')
  const mi = String(now.value.getMinutes()).padStart(2, '0')
  const s = String(now.value.getSeconds()).padStart(2, '0')
  return `${h}:${mi}:${s}`
})

onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
/* ---- Header 容器 ---- */
.header {
  height: var(--header-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 36px;
  background: linear-gradient(180deg, rgba(17,32,55,0.94) 0%, rgba(17,32,55,0.58) 100%);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  position: relative;
  z-index: 10;
}

/* ==================== 左侧 ==================== */
.header__left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header__logo {
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg-card);
}

.header__logo-icon {
  font-size: 24px;
  color: var(--green);
}

.header__title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header__title {
  font-size: 20px;
  font-weight: 500;
  color: var(--text-title);
  letter-spacing: 3px;
  line-height: 1;
}

.header__subtitle {
  font-size: 11px;
  font-weight: 400;
  color: var(--text-desc);
  letter-spacing: 1.5px;
}

/* ==================== 右侧 ==================== */
.header__right {
  display: flex;
  align-items: center;
  gap: 24px;
}

/* ---- 日期时间组 ---- */
.header__datetime {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-number);
  font-size: 14px;
  color: var(--text-body);
  letter-spacing: 0.5px;
}

.header__datetime-week {
  color: var(--text-desc);
  font-size: 12px;
}

.header__datetime-sep {
  color: var(--text-muted);
  font-size: 16px;
  font-weight: 300;
}

.header__datetime-time {
  color: var(--text-title);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
}

/* ---- 在线状态 ---- */
.header__status {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 14px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
}

.header__status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 8px var(--green-glow);
  animation: statusPulse 2s ease-in-out infinite;
}

.header__status-label {
  font-family: var(--font-number);
  font-size: 11px;
  color: var(--green);
  letter-spacing: 1.5px;
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.45; }
}

/* ---- 导航按钮 ---- */
.header__nav {
  display: flex;
  gap: 2px;
}

.header__nav-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--text-desc);
  font-family: var(--font-family);
  font-size: 13px;
  cursor: pointer;
  transition:
    color            var(--duration) var(--ease),
    background       var(--duration) var(--ease),
    border-color     var(--duration) var(--ease),
    box-shadow       var(--duration) var(--ease);
  letter-spacing: 1px;
}

.header__nav-btn:hover {
  color: var(--blue);
  border-color: var(--blue-soft);
  background: rgba(58, 160, 255, 0.08);
  box-shadow: 0 0 14px rgba(58, 160, 255, 0.12);
}

.header__nav-btn--active {
  color: var(--text-title);
  border-color: var(--border);
  background: var(--bg-hover);
}

/* 导航指示点 */
.header__nav-indicator {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--blue);
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity   var(--duration) var(--ease),
    transform var(--duration) var(--ease);
}

.header__nav-btn--active .header__nav-indicator,
.header__nav-btn:hover .header__nav-indicator {
  opacity: 1;
  transform: scale(1);
}
</style>
