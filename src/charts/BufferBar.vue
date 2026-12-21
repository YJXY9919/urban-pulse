<!-- ============================================
  Urban Pulse — BufferBar.vue
  轨道交通缓冲分析柱状图 (ECharts)
  数据源: src/data/buffer.json
  ============================================ -->
<template>
  <div ref="chartRef" class="chart-buffer"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import bufferData from '@/data/buffer.json'

const chartRef = ref(null)
let chart = null

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)

  const cats = bufferData.categories
  const radii = bufferData.buffer_radii.map(r => `${r}m`)

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10,20,42,0.94)',
      borderColor: 'rgba(58,160,255,0.25)',
      textStyle: { color: '#cbd5e1', fontSize: 12 },
      formatter: (params) => {
        if (!params || !params[0]) return ''
        const cat = cats[params[0].dataIndex]
        if (!cat) return ''
        let html = `<b>${cat.name}</b>（总计 ${cat.total.toLocaleString()} 个）<br/>`
        params.forEach(p => {
          const idx = p.seriesIndex
          const b = cat.buffers[idx]
          html += `${p.marker} ${p.seriesName}: <b>${b.count.toLocaleString()}</b> 个 (${b.percentage}%)<br/>`
        })
        return html
      }
    },
    legend: {
      data: radii,
      top: 0,
      textStyle: { fontSize: 10, color: '#71839A' }
    },
    grid: {
      left: '3%',
      right: '6%',
      top: '16%',
      bottom: '12%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: cats.map(c => c.name),
      axisLabel: {
        fontSize: 9,
        color: '#71839A',
        rotate: 25,
        interval: 0
      },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } }
    },
    yAxis: {
      type: 'value',
      name: '占比 (%)',
      nameTextStyle: { color: '#71839A', fontSize: 10 },
      max: 100,
      axisLabel: { fontSize: 10, color: '#71839A', formatter: '{value}%' },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(58,160,255,0.06)', type: 'dashed' } }
    },
    series: radii.map((label, idx) => ({
      name: label,
      type: 'bar',
      data: cats.map(c => c.buffers[idx].percentage),
      itemStyle: {
        borderRadius: [3, 3, 0, 0]
      },
      barMaxWidth: 20,
      barGap: '25%',
      label: {
        show: false
      }
    }))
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
.chart-buffer {
  position: absolute;
  inset: 0;
}
</style>
