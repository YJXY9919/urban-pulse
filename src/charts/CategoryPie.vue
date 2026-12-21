<!-- ============================================
  Urban Pulse — CategoryPie.vue
  商业类型占比环形图 (ECharts)
  数据源: src/data/category.json
  ============================================ -->
<template>
  <div ref="chartRef" class="chart-pie"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import categoryData from '@/data/category.json'

const chartRef = ref(null)
let chart = null

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)

  const names = categoryData.map(d => d.name)
  const values = categoryData.map(d => d.count)

  chart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,20,42,0.94)',
      borderColor: 'rgba(58,160,255,0.25)',
      textStyle: { color: '#cbd5e1', fontSize: 12 },
      formatter: p =>
        `${p.name}<br/>数量: <b>${p.value.toLocaleString()}</b> 个<br/>占比: <b>${p.percent}%</b>`
    },
    legend: {
      orient: 'vertical',
      right: '2%',
      top: 'center',
      textStyle: { fontSize: 10, color: '#71839A' },
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 6
    },
    series: [
      {
        name: '业态分布',
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 3,
          borderColor: '#07111F',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          scaleSize: 8,
          label: { show: true, fontSize: 12, fontWeight: 'bold' }
        },
        data: names.map((n, i) => ({ name: n, value: values[i] }))
      }
    ]
  })

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})

function handleResize() {
  chart?.resize()
}
</script>

<style scoped>
.chart-pie {
  position: absolute;
  inset: 0;
}
</style>
