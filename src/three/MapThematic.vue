<!-- ============================================
  Urban Pulse — MapThematic.vue
  专题地图基座：平面行政区底图 + 独立图层管理
  用于空间分布/规律分析/决策建议三页
  ============================================ -->
<template>
  <div class="thematic-root">
    <div v-if="loading" class="thematic__loading">
      <div class="thematic__loading-ring"><svg viewBox="0 0 36 36"><path class="tb" d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32"/><path class="tf" :style="{'--pct':loadProgress}" d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32"/></svg></div>
      <span>加载专题地图...</span>
    </div>
    <canvas ref="canvasRef" class="thematic__canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { geoMercator } from 'd3-geo'
import { LayerManager } from '@/three/LayerManager.js'
import {
  buildDistrictBaseLayer, buildPOILayer, buildHeatLayer,
  buildClusterLayer, buildBufferLayer, buildAnalysisLayer, buildRecommendationLayer
} from '@/three/layers.js'

const props = defineProps({
  geojsonUrl: { type: String, default: '/data/wuhan_districts.geojson' },
  activeLayer: { type: String, default: '' }
})

const emit = defineEmits(['ready', 'loadError'])

const canvasRef = ref(null)
const loading = ref(false)
const loadProgress = ref(0)

let renderer, scene, camera, controls, animId, layerManager
let allContours = []

/* ---- POI 数据 ---- */
let poiPoints = []
let heatCenters = [
  { x: 6.5, z: -3.5 }, { x: 0, z: -2.8 }, { x: 2.5, z: -0.5 },
  { x: -1, z: -1 }, { x: 4, z: 1 }, { x: -3, z: 0.5 }
]
const clusterCenters = [...heatCenters]
const analysisMarkers = [
  { x: 6, z: -3, color: 0xef4444 }, { x: 0.5, z: -2.5, color: 0xef4444 },
  { x: 2, z: -0.5, color: 0xf97316 }, { x: -2, z: 0, color: 0x3b82f6 },
  { x: 3.5, z: 1.5, color: 0x3b82f6 }
]
const recommendZones = [
  { key: 'mature', x: 6.5, z: -3.5 }, { key: 'developing', x: 0, z: -2.8 },
  { key: 'potential', x: 2.5, z: -0.5 }, { key: 'optimize', x: -3, z: 1.5 }
]

/* ---- Three.js 初始化 ---- */
function initScene() {
  const c = canvasRef.value; if (!c) return
  const w = c.clientWidth, h = c.clientHeight
  renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: false })
  renderer.setSize(w, h); renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setClearColor(0x050a14); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1

  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x050a14, 0.00025)
  camera = new THREE.PerspectiveCamera(45, w / h, 1, 300); camera.position.set(0, 24, 20)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true; controls.dampingFactor = 0.08
  controls.minDistance = 4; controls.maxDistance = 60; controls.maxPolarAngle = 1.5
  controls.autoRotate = true; controls.autoRotateSpeed = 0.15; controls.target.set(0, 0, 0); controls.update()

  scene.add(new THREE.AmbientLight(0x334466, 0.8))
  const k = new THREE.DirectionalLight(0xddeeff, 1.5); k.position.set(12, 24, 12); scene.add(k)
  const f = new THREE.DirectionalLight(0xff9966, 0.25); f.position.set(-8, 6, -8); scene.add(f)

  const grid = new THREE.GridHelper(50, 60, 0x152240, 0x0a1220); grid.position.y = -0.02; scene.add(grid)
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshBasicMaterial({ color: 0x080e1a, transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
  gnd.rotation.x = -Math.PI / 2; gnd.position.y = -0.03; scene.add(gnd)

  layerManager = new LayerManager(scene)

  function loop() {
    animId = requestAnimationFrame(loop)
    controls.update()
    renderer.render(scene, camera)
  }
  loop()
}

/* ---- GeoJSON 加载 & 底图构建 ---- */
async function loadGeoJSON() {
  loading.value = true; loadProgress.value = 0
  try {
    const res = await fetch(props.geojsonUrl)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const fc = await res.json()
    loadProgress.value = 40

    // 投影计算
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity
    for (const ft of fc.features) {
      if (!ft.geometry) continue
      const coords = ft.geometry.type === 'Polygon' ? ft.geometry.coordinates : ft.geometry.coordinates
      for (const poly of coords) {
        for (const pos of poly[0]) {
          const [lng, lat] = pos
          if (lng < minLng) minLng = lng; if (lng > maxLng) maxLng = lng
          if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat
        }
      }
    }
    const cx = (minLng + maxLng) / 2, cy = (minLat + maxLat) / 2
    const rawProj = geoMercator().center([cx, cy]).translate([0, 0])
    const all = []
    for (const ft of fc.features) {
      if (!ft.geometry) continue
      const coords = ft.geometry.type === 'Polygon' ? ft.geometry.coordinates : ft.geometry.coordinates
      for (const poly of coords) for (const pos of poly[0]) all.push(rawProj(pos))
    }
    let pxMin = Infinity, pxMax = -Infinity, pyMin = Infinity, pyMax = -Infinity
    for (const p of all) { if (p[0] < pxMin) pxMin = p[0]; if (p[0] > pxMax) pxMax = p[0]; if (p[1] < pyMin) pyMin = p[1]; if (p[1] > pyMax) pyMax = p[1] }
    const sc = (18 / Math.max(pxMax - pxMin, pyMax - pyMin)) * rawProj.scale()
    const proj = geoMercator().center([cx, cy]).scale(sc).translate([0, 0])
    loadProgress.value = 60

    // 转换为轮廓
    allContours = []
    for (const ft of fc.features) {
      if (!ft.geometry) continue
      const rings = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates[0]] : ft.geometry.coordinates.map(p => p[0])
      for (const ring of rings) {
        if (ring.length < 3) continue
        allContours.push(ring.map(([lng, lat]) => { const p = proj([lng, lat]); return new THREE.Vector2(p[0], -p[1]) }))
      }
    }
    loadProgress.value = 80

    // 底图图层
    layerManager.create('district', g => { buildDistrictBaseLayer(g, allContours); g.visible = true })

    // POI 图层
    try {
      const poiMod = await import('@/data/poi_sample.json')
      const raw = poiMod.default || poiMod
      poiPoints = raw.map(p => ({ lng: p.lng, lat: p.lat }))
    } catch (_) {}

    layerManager.create('poi', g => buildPOILayer(g, poiPoints))
    layerManager.create('heat', g => buildHeatLayer(g, heatCenters))
    layerManager.create('cluster', g => buildClusterLayer(g, clusterCenters))
    layerManager.create('metro', g => buildBufferLayer(g, clusterCenters))
    layerManager.create('analysis', g => buildAnalysisLayer(g, analysisMarkers))
    layerManager.create('recommend', g => buildRecommendationLayer(g, recommendZones))

    loadProgress.value = 100; loading.value = false
    emit('ready')
  } catch (e) {
    loading.value = false; emit('loadError', e)
  }
}

/* ---- 图层切换 ---- */
watch(() => props.activeLayer, (val) => {
  if (!layerManager) return
  // 底图始终可见
  const overlayKeys = ['poi', 'heat', 'cluster', 'metro', 'analysis', 'recommend', 'hotspot', 'kernel', 'buffer']
  overlayKeys.forEach(k => layerManager.setVisible(k, k === val))
})

/* ---- 自适应 ---- */
function onResize() {
  if (!canvasRef.value) return
  const w = canvasRef.value.clientWidth, h = canvasRef.value.clientHeight
  if (w === 0 || h === 0) return
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
}

onMounted(async () => {
  await nextTick(); initScene(); await loadGeoJSON()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  cancelAnimationFrame(animId); window.removeEventListener('resize', onResize)
  layerManager?.clear(); renderer?.dispose(); controls?.dispose()
})
</script>

<style scoped>
.thematic-root { width:100%; height:100%; position:relative; background:#050a14; overflow:hidden; }
.thematic__canvas { display:block; width:100%; height:100%; }
.thematic__loading { position:absolute; inset:0; z-index:99; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:#050a14; color:rgba(120,180,255,.8); font-size:13px; letter-spacing:1px; }
.thematic__loading-ring { width:44px; height:44px; }
.thematic__loading-ring svg { width:100%; height:100%; transform:rotate(-90deg); }
.tb { fill:none; stroke:rgba(100,150,220,.1); stroke-width:2.5; }
.tf { fill:none; stroke:var(--blue,#3AA0FF); stroke-width:2.5; stroke-linecap:round; stroke-dasharray:calc(var(--pct,0)*1),100; transition:stroke-dasharray .3s; }
</style>
