<!-- ============================================
  Urban Pulse — AnnScatter.vue
  ANN 最近邻分析散点图 (ECharts)
  数据源: src/data/ann.json
  ============================================ -->
<template>
  <div ref="chartRef" class="chart-scatter"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import annData from '@/data/ann.json'

const chartRef = ref(null)
let chart = null

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)

  const cats = annData.categories.map(c => ({
    name: c.name,
    r: c.r_value,
    z: Math.abs(c.z_score),
    count: c.count,
    pattern: c.pattern
  }))

  const sizes = cats.map(c =>
    Math.max(8, Math.min(32, Math.sqrt(Math.max(0, c.count || 0)) * 0.25))
  )

  chart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,20,42,0.94)',
      borderColor: 'rgba(58,160,255,0.25)',
      textStyle: { color: '#cbd5e1', fontSize: 12 },
      formatter: (p) => {
        if (!p || p.dataIndex == null) return ''
        const c = cats[p.dataIndex]
        return `<b>${c.name}</b><br/>
          点数: <b>${c.count.toLocaleString()}</b><br/>
          R 值: <b>${c.r}</b><br/>
          |Z|: <b>${c.z.toFixed(1)}</b><br/>
          模式: <b>${c.pattern}</b>`
      }
    },
    grid: {
      left: '2%',
      right: '8%',
      top: '8%',
      bottom: '18%'
    },
    xAxis: {
      type: 'value',
      name: '最近邻指数 R',
      nameLocation: 'center',
      nameGap: 28,
      nameTextStyle: { color: '#71839A', fontSize: 10 },
      min: 0,
      max: 0.25,
      axisLabel: { fontSize: 10, color: '#71839A' },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(58,160,255,0.06)', type: 'dashed' } }
    },
    yAxis: {
      type: 'value',
      name: '|Z| 得分',
      nameTextStyle: { color: '#71839A', fontSize: 10 },
      axisLabel: { fontSize: 10, color: '#71839A' },
      axisLine: { lineStyle: { color: 'rgba(58,160,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(58,160,255,0.06)', type: 'dashed' } }
    },
    series: [
      {
        type: 'scatter',
        data: cats.map((c, i) => [c.r, c.z]),
        symbolSize: (_val, params) => sizes[params.dataIndex],
        itemStyle: {
          color: '#42F5D7',
          shadowBlur: 4,
          shadowColor: 'rgba(66,245,215,0.3)'
        },
        label: {
          show: true,
          formatter: p => {
            const names = ['服装鞋帽', '专卖店', '家电电子', '便利店', '文化用品', '特色商业街', '体育用品', '超级市场']
            return names[p.dataIndex] || cats[p.dataIndex].name
          },
          position: 'right',
          fontSize: 9,
          color: '#B9C7D5',
          distance: 5
        },
        emphasis: {
          scale: 1.4,
          label: { fontSize: 12, fontWeight: 'bold' }
        },
        markLine: {
          silent: true,
          symbol: 'none',
          label: { fontSize: 10, color: '#71839A', formatter: '{b}' },
          lineStyle: { color: 'rgba(255,200,87,0.35)', type: 'dashed', width: 1.5 },
          data: [
            { xAxis: 1.0, name: 'R=1' },
            { yAxis: 2.58, name: '|Z|=2.58' }
          ]
        }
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
.chart-scatter {
  position: absolute;
  inset: 0;
}
</style>
