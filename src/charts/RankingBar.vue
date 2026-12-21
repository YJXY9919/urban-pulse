<!-- ============================================
  Urban Pulse — RankingBar.vue
  区域商业排行横向柱状图 (ECharts)
  数据源: src/data/ranking.json
  ============================================ -->
<template>
  <div ref="chartRef" class="chart-bar"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import rankingData from '@/data/ranking.json'

const chartRef = ref(null)
let chart = null

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)

  const sorted = [...rankingData]
    .filter(d => d.density != null)
    .sort((a, b) => b.density - a.density)

  const names = sorted.map(d => d.district)
  const densities = sorted.map(d => d.density)

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10,20,42,0.94)',
      borderColor: 'rgba(58,160,255,0.25)',
      textStyle: { color: '#cbd5e1', fontSize: 12 },
      formatter: (params) => {
        if (!params || !params[0]) return ''
        const d = sorted[params[0].dataIndex]
        if (!d) return ''
        return `<b>${d.district}</b><br/>
          商铺: <b>${d.shop_count.toLocaleString()}</b> 个<br/>
          密度: <b>${d.density} 个/km²</b><br/>
          评分: <b>${d.score}</b>`
      }
    },
    grid: {
      left: '3%',
      right: '8%',
      top: '4%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '密度 (个/km²)',
      nameLocation: 'center',
      nameGap: 25,
      nameTextStyle: { color: '#71839A', fontSize: 10 },
      axisLabel: { fontSize: 10, color: '#71839A' },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(58,160,255,0.06)', type: 'dashed' } }
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: { fontSize: 11, color: '#B9C7D5' },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } }
    },
    series: [
      {
        name: '密度',
        type: 'bar',
        data: densities,
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#3AA0FF' },
            { offset: 1, color: '#42F5D7' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}',
          fontSize: 10,
          color: '#71839A'
        },
        barMaxWidth: 22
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
.chart-bar {
  position: absolute;
  inset: 0;
}
</style>
