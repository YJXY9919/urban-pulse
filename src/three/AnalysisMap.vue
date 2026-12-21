<!-- ============================================
  Urban Pulse — AnalysisMap.vue
  统一定高底图：所有专题分析的 GIS 基座
  高度固定 0.2，与 POI 数量无关
  ============================================ -->
<template>
  <div class="am-root">
    <div v-if="loading" class="am-loading">
      <span>加载分析底图...</span>
    </div>
    <canvas ref="canvasRef" class="am-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { geoMercator } from 'd3-geo'

const props = defineProps({
  geojsonUrl: { type: String, default: '/data/wuhan_districts.geojson' },
  layer: { type: String, default: '' },
  colorMode: { type: String, default: 'default' }  // 'default' | 'zone'
})

const emit = defineEmits(['ready'])
const canvasRef = ref(null)
const loading = ref(false)

let renderer, scene, camera, controls, animId
let geoProjection = null
const layerGroups = {}
const labelPool = []

// ==== Three.js 初始化 ====
function init() {
  const c = canvasRef.value; if (!c) return
  const w = c.clientWidth, h = c.clientHeight
  renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: false })
  renderer.setSize(w, h); renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setClearColor(0x050a14); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x050a14, 0.00025)
  camera = new THREE.PerspectiveCamera(45, w / h, 1, 300)
  camera.position.set(0, 22, 18)
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true; controls.dampingFactor = 0.08
  controls.minDistance = 4; controls.maxDistance = 60; controls.maxPolarAngle = 1.5
  controls.autoRotate = true; controls.autoRotateSpeed = 0.15
  controls.target.set(0, 0, 0); controls.update()

  scene.add(new THREE.AmbientLight(0x334466, 0.8))
  const k = new THREE.DirectionalLight(0xddeeff, 1.5); k.position.set(12, 24, 12); scene.add(k)
  scene.add(new THREE.DirectionalLight(0xff9966, 0.25).translateX(-8).translateY(6).translateZ(-8))
  scene.add(new THREE.GridHelper(50, 60, 0x152240, 0x0a1220).translateY(-0.02))
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(50, 50),
    new THREE.MeshBasicMaterial({ color: 0x080e1a, transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
  gnd.rotation.x = -Math.PI / 2; gnd.position.y = -0.03; scene.add(gnd)

  function loop() { animId = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera) }
  loop()
}

// ==== GeoJSON 加载 → 统一高度挤出 ====
async function loadGeo() {
  loading.value = true
  const res = await fetch(props.geojsonUrl)
  const fc = await res.json()

  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity
  for (const ft of fc.features) {
    if (!ft.geometry) continue
    const coords = ft.geometry.type === 'Polygon' ? ft.geometry.coordinates : ft.geometry.coordinates
    for (const poly of coords) for (const pos of poly[0]) {
      const [lng, lat] = pos
      if (lng < minLng) minLng = lng; if (lng > maxLng) maxLng = lng
      if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat
    }
  }
  const cx = (minLng + maxLng) / 2, cy = (minLat + maxLat) / 2
  const raw = geoMercator().center([cx, cy]).translate([0, 0])
  const all = []
  for (const ft of fc.features) {
    if (!ft.geometry) continue
    const coords = ft.geometry.type === 'Polygon' ? ft.geometry.coordinates : ft.geometry.coordinates
    for (const poly of coords) for (const pos of poly[0]) all.push(raw(pos))
  }
  let pxMin = Infinity, pxMax = -Infinity, pyMin = Infinity, pyMax = -Infinity
  for (const p of all) { if (p[0] < pxMin) pxMin = p[0]; if (p[0] > pxMax) pxMax = p[0]; if (p[1] < pyMin) pyMin = p[1]; if (p[1] > pyMax) pyMax = p[1] }
  const sc = (18 / Math.max(pxMax - pxMin, pyMax - pyMin)) * raw.scale()
  geoProjection = geoMercator().center([cx, cy]).scale(sc).translate([0, 0])

  const UNIFORM_DEPTH = 0.2
  const zoneColors = {
    '江汉区': 0xef4444, '江岸区': 0xef4444,
    '武昌区': 0xf97316, '洪山区': 0xf97316, '硚口区': 0xf97316,
    '汉阳区': 0x3b82f6, '青山区': 0x3b82f6, '东西湖区': 0x3b82f6,
    '黄陂区': 0x6b7280, '新洲区': 0x6b7280, '蔡甸区': 0x6b7280, '江夏区': 0x6b7280
  }
  const districtGroup = new THREE.Group(); districtGroup.name = 'district-base'

  for (const ft of fc.features) {
    if (!ft.geometry) continue
    const name = ft.properties?.name || '?'
    const rings = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates[0]] : ft.geometry.coordinates.map(p => p[0])
    for (const ring of rings) {
      if (ring.length < 3) continue
      const contour = ring.map(([lng, lat]) => {
        const p = geoProjection([lng, lat])
        return new THREE.Vector2(p[0], -p[1])
      })

      const shape = new THREE.Shape(contour)
      const geo = new THREE.ExtrudeGeometry(shape, { depth: UNIFORM_DEPTH, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 })
      const edgeColor = props.colorMode === 'zone' ? (zoneColors[name] || 0x3AA0FF) : 0x3AA0FF
      const faceColor = props.colorMode === 'zone' ? (zoneColors[name] || 0x102848) : 0x1a3050
      const mat = new THREE.MeshPhongMaterial({ color: faceColor, specular: 0x112233, shininess: 10, transparent: true, opacity: 0.65 })
      const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true
      const grp = new THREE.Group(); grp.name = name; grp.rotation.x = -Math.PI / 2
      grp.add(mesh); districtGroup.add(grp)

      const pts = contour.map(v => new THREE.Vector3(v.x, v.y, UNIFORM_DEPTH + 0.01))
      pts.push(pts[0].clone())
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: props.colorMode === 'zone' ? 0.6 : 0.35 }))
      grp.add(line)
    }
  }
  scene.add(districtGroup)

  loading.value = false
  emit('ready')
}

function onResize() {
  if (!canvasRef.value) return
  const w = canvasRef.value.clientWidth, h = canvasRef.value.clientHeight
  if (!w || !h) return
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
}

onMounted(async () => {
  await nextTick(); init(); await loadGeo()
  window.addEventListener('resize', onResize)
})
onUnmounted(() => {
  cancelAnimationFrame(animId); window.removeEventListener('resize', onResize)
  renderer?.dispose(); controls?.dispose()
})
</script>

<style scoped>
.am-root { width:100%; height:100%; position:relative; background:#050a14; overflow:hidden; }
.am-canvas { display:block; width:100%; height:100%; }
.am-loading { position:absolute; inset:0; z-index:99; display:flex; align-items:center; justify-content:center; background:#050a14; color:rgba(120,180,255,.8); font-size:13px; }
</style>
