<!-- ============================================
  Urban Pulse — App.vue
  Root component, hosts router-view with fade transition
  ============================================ -->
<template>
  <router-view v-slot="{ Component }">
    <transition name="page-fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup>
// Root-level setup
</script>

<style>
/* ---- 页面切换动画 ---- */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.35s ease;
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}
</style>
