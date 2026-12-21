<!-- ============================================
  Urban Pulse — Map3D.vue
  武汉行政区划 3D 可视化
  Three.js + d3-geo + Tween.js
  纯 JavaScript 实现，无 TresJS 依赖
  ============================================ -->
<template>
  <div class="map3d-root">
    <!-- Loading -->
    <div v-if="loading" class="map3d__loading">
      <div class="map3d__loading-ring">
        <svg viewBox="0 0 36 36">
          <path class="map3d__loading-bg" d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" />
          <path class="map3d__loading-fg" :style="{ '--load-pct': loadProgress }" d="M18 2a16 16 0 1 1 0 32 16 16 0 1 1 0-32" />
        </svg>
      </div>
      <span class="map3d__loading-text">加载武汉地理数据...</span>
    </div>

    <!-- Label 层 (CSS2DRenderer 容器) -->
    <div ref="labelRef" class="map3d__labels"></div>

    <!-- 3D 画布 -->
    <canvas ref="canvasRef" class="map3d__canvas"></canvas>

    <!-- KPI 面板 (右上) -->
    <aside class="map3d__kpipanel">
      <div class="map3d__kpi">
        <div class="map3d__kpi-label">店铺总数</div>
        <div class="map3d__kpi-val">{{ totalStores.toLocaleString() }}<span class="map3d__kpi-unit"> 家</span></div>
      </div>
      <div class="map3d__kpi">
        <div class="map3d__kpi-label">店铺密度最高</div>
        <div class="map3d__kpi-val map3d__kpi-val--accent">{{ topDistrict }}</div>
        <div class="map3d__kpi-sub">{{ districtDB[topDistrict]?.stores || 0 }} 家</div>
      </div>
      <div v-if="selectedData" class="map3d__kpi map3d__kpi--selected">
        <div class="map3d__kpi-label">已选：{{ selectedName }}</div>
        <div class="map3d__kpi-row"><span>店铺数量</span><span>{{ selectedData.stores }} 家</span></div>
      </div>
    </aside>

    <!-- Hover 提示 -->
    <div
      v-if="hoverPos.show && hoveredName && hoverData"
      class="map3d__tooltip"
      :style="{ '--tx': hoverPos.x + 16 + 'px', '--ty': hoverPos.y - 20 + 'px' }"
    >
      <div class="map3d__tooltip-name">{{ hoveredName }}</div>
      <div class="map3d__tooltip-row"><span>店铺数量</span><span>{{ hoverData.stores }} 家</span></div>
    </div>

    <!-- 颜色图例 (左侧) -->
    <div v-if="!props.layer" class="map3d__legend">
      <span class="map3d__legend-label">店铺数量</span>
      <div class="map3d__legend-bar"></div>
      <div class="map3d__legend-ends">
        <span>{{ minStores }}家</span>
        <span>{{ maxStores }}家</span>
      </div>
    </div>

    <!-- 相机控制 -->
    <div class="map3d__ctrls">
      <button class="map3d__ctrl" title="放大" @click="zoomIn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>
      </button>
      <button class="map3d__ctrl" title="缩小" @click="zoomOut">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M8 11h6"/></svg>
      </button>
      <button class="map3d__ctrl" title="俯瞰" @click="topView">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>
      </button>
      <button class="map3d__ctrl" title="复位视角" @click="resetView">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
      </button>
      <button class="map3d__ctrl" :class="{ 'map3d__ctrl--active': autoRotate }" title="自动旋转" @click="toggleRotate">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/></svg>
      </button>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="map3d__error">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { geoMercator } from 'd3-geo'
import * as TWEEN from '@tweenjs/tween.js'

/* ================================================================
   Props
   ================================================================ */
const props = defineProps({
  geojsonUrl: { type: String, default: '/data/wuhan_districts.geojson' },
  layer: { type: String, default: '' },
  flat: { type: Boolean, default: false },
  colorBy: { type: String, default: '' },
  showPoiDots: { type: Boolean, default: false },
  poiFilter: { type: String, default: 'all' }  // '' | 'zone'
})

const emit = defineEmits([
  'regionChange',
  'regionHover',
  'ready',
  'loadError'
])

/* ================================================================
   店铺数据 (从 ranking.json 读取)
   ================================================================ */
import rankingRaw from '@/data/ranking.json'

const districtDB = Object.fromEntries(
  rankingRaw.map(d => [d.district, { stores: d.shop_count }])
)

const maxStores = Math.max(...Object.values(districtDB).map(d => d.stores))
const minStores = Math.min(...Object.values(districtDB).map(d => d.stores))

function getDistrict(name) {
  return districtDB[name] || { stores: 0 }
}

/* ---- 店铺数量 → 颜色渐变 (蓝 → 青 → 橙) ---- */
function storeColor(name) {
  const d = getDistrict(name)
  const t = maxStores > minStores ? (d.stores - minStores) / (maxStores - minStores) : 0.5
  const stops = [
    { pos: 0.0,  r: 0.12, g: 0.22, b: 0.37 },
    { pos: 0.33, r: 0.05, g: 0.55, b: 0.82 },
    { pos: 0.66, r: 0.10, g: 0.65, b: 0.91 },
    { pos: 1.0,  r: 0.98, g: 0.45, b: 0.09 }
  ]
  let lo = stops[0], hi = stops[1]
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i].pos) { lo = stops[i - 1]; hi = stops[i]; break }
  }
  const f = (t - lo.pos) / (hi.pos - lo.pos || 0.01)
  return new THREE.Color(
    lo.r + (hi.r - lo.r) * f,
    lo.g + (hi.g - lo.g) * f,
    lo.b + (hi.b - lo.b) * f
  )
}

/* ================================================================
   UI 响应式状态
   ================================================================ */
const canvasRef = ref(null)
const labelRef = ref(null)
const loading = ref(false)
const loadProgress = ref(0)
const error = ref(null)
const selectedName = ref(null)
const hoveredName = ref(null)
const regionCount = ref(0)
const fps = ref(0)
const autoRotate = ref(true)
const hoverPos = reactive({ x: 0, y: 0, show: false })
const hoverData = ref(null)

const selectedData = computed(() => selectedName.value ? getDistrict(selectedName.value) : null)
const totalStores = computed(() => Object.values(districtDB).reduce((s, d) => s + d.stores, 0))
const topDistrict = computed(() => {
  let top = '', max = 0
  for (const [k, v] of Object.entries(districtDB)) { if (v.stores > max) { max = v.stores; top = k } }
  return top
})

/* ================================================================
   Three.js 核心变量
   ================================================================ */
let renderer, labelRenderer
let scene, camera, controls
let animId = 0, lastFPSTime = 0, frameCount = 0
let geoProjection = null  // 保存 Mercator 投影，后续图层复用
const regionMap = new Map()
const districtContours = new Map()  // name → contours 用于推荐图层着色
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
let hovered = null, selected = null

/* ---- 发光纹理生成 ---- */
function createGlowTex(color, size) {
  const c = document.createElement('canvas')
  c.width = size; c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, color); g.addColorStop(0.15, color)
  g.addColorStop(0.4, 'rgba(100,200,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

/* ---- 射线法判断点是否在多边形内 ---- */
function pointInPolygon(px, py, polygon) {
  let inside = false
  const n = polygon.length
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y
    const xj = polygon[j].x, yj = polygon[j].y
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/* ================================================================
   Three.js 初始化
   ================================================================ */
function initThree() {
  const c = canvasRef.value
  if (!c) return
  const w = c.clientWidth, h = c.clientHeight

  renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: false })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x050a14)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(w, h)
  labelRenderer.domElement.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none'
  if (labelRef.value) labelRef.value.appendChild(labelRenderer.domElement)

  scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x050a14, 0.00022)

  camera = new THREE.PerspectiveCamera(45, w / h, 1, 300)
  camera.position.set(0, 20, 22)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 4
  controls.maxDistance = 70
  controls.maxPolarAngle = 1.45
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.2
  controls.target.set(0, 0, 0)
  controls.update()

  // 灯光
  scene.add(new THREE.AmbientLight(0x334466, 0.7))
  scene.add(new THREE.HemisphereLight(0x8899cc, 0x1a2a3a, 0.5))
  const key = new THREE.DirectionalLight(0xddeeff, 1.6)
  key.position.set(12, 24, 12); scene.add(key)
  const fill = new THREE.DirectionalLight(0xff9966, 0.3)
  fill.position.set(-8, 6, -8); scene.add(fill)
  scene.add(new THREE.PointLight(0x4488ff, 1.0, 100).translateY(12).translateZ(4))

  // 网格地面
  const grid = new THREE.GridHelper(50, 60, 0x152240, 0x0a1220)
  grid.position.y = -0.02; scene.add(grid)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.MeshBasicMaterial({ color: 0x080e1a, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  )
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; scene.add(ground)

  // 渲染循环
  function loop() {
    animId = requestAnimationFrame(loop)
    controls.update()
    TWEEN.update()

    frameCount++
    const now = performance.now()
    if (now - lastFPSTime >= 1000) { fps.value = frameCount; frameCount = 0; lastFPSTime = now }

    // 粒子动画
    regionMap.forEach(entry => {
      if (!entry.particleGroup) return
      for (const child of entry.particleGroup.children) {
        if (child instanceof THREE.Points) {
          const pos = child.geometry.attributes.position.array
          const speed = child.userData.speed
          const maxY = child.userData.maxY
          for (let i = 0; i < pos.length / 3; i++) {
            pos[i * 3 + 2] += speed[i]
            if (pos[i * 3 + 2] > maxY) pos[i * 3 + 2] = 0
          }
          child.geometry.attributes.position.needsUpdate = true
        }
      }
    })

    renderer.render(scene, camera)
    labelRenderer.render(scene, camera)
  }
  loop()
}

/* ================================================================
   GeoJSON 加载 & 3D 构建
   ================================================================ */
const TARGET = 18
const BASE_DEPTH = 0.15
const DATA_DEPTH = 2.0

async function loadAndBuild() {
  loading.value = true; loadProgress.value = 0
  try {
    const res = await fetch(props.geojsonUrl)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const fc = await res.json()
    loadProgress.value = 30

    // 计算投影
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity
    const allCoords = []
    for (const ft of fc.features) {
      if (!ft.geometry) continue
      // 兼容 Polygon 和 MultiPolygon
      if (ft.geometry.type === 'Polygon') {
        for (const pos of ft.geometry.coordinates[0]) {
          const [lng, lat] = pos
          if (lng < minLng) minLng = lng; if (lng > maxLng) maxLng = lng
          if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat
          allCoords.push([lng, lat])
        }
      } else if (ft.geometry.type === 'MultiPolygon') {
        for (const polygon of ft.geometry.coordinates) {
          for (const pos of polygon[0]) {
            const [lng, lat] = pos
            if (lng < minLng) minLng = lng; if (lng > maxLng) maxLng = lng
            if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat
            allCoords.push([lng, lat])
          }
        }
      }
    }
    const cLng = (minLng + maxLng) / 2, cLat = (minLat + maxLat) / 2
    const rawProj = geoMercator().center([cLng, cLat]).translate([0, 0])
    let pxMin = Infinity, pxMax = -Infinity, pyMin = Infinity, pyMax = -Infinity
    for (const [lng, lat] of allCoords) {
      const p = rawProj([lng, lat])
      if (p[0] < pxMin) pxMin = p[0]; if (p[0] > pxMax) pxMax = p[0]
      if (p[1] < pyMin) pyMin = p[1]; if (p[1] > pyMax) pyMax = p[1]
    }
    const scale = (TARGET / Math.max(pxMax - pxMin, pyMax - pyMin)) * rawProj.scale()
    const finalProj = geoMercator().center([cLng, cLat]).scale(scale).translate([0, 0])
    geoProjection = finalProj  // 保存供图层使用
    loadProgress.value = 50

    for (const ft of fc.features) {
      if (!ft.geometry) continue
      const pd = ft.properties || {}
      const name = pd.name || '?'
      const contours = toContours(ft, finalProj)
      if (!contours.length) continue
      districtContours.set(name, contours)  // 保存供推荐图层使用
      const grp = buildGroup(name, contours)
      scene.add(grp)

      // CSS2D 标签
      const box = new THREE.Box3().setFromObject(grp)
      const lc = new THREE.Vector3()
      box.getCenter(lc)
      const div = document.createElement('div')
      div.textContent = name
      div.style.cssText = 'font-size:10px;color:rgba(160,200,240,.7);text-shadow:0 0 6px rgba(0,0,0,.85);white-space:nowrap;letter-spacing:.5px;font-family:"PingFang SC","Microsoft YaHei",sans-serif;pointer-events:none'
      const label = new CSS2DObject(div)
      label.position.set(lc.x, box.max.y + 0.4, lc.z)
      label.userData.regionName = name
      scene.add(label)

      if (!regionMap.has(name)) {
        regionMap.set(name, { meshes: [], outlines: [], labels: [], particleGroup: null, group: null })
      }
      regionMap.get(name).labels.push(label)
    }

    loadProgress.value = 80
    regionCount.value = regionMap.size

    // 居中相机
    let cx = 0, cz = 0, cnt = 0
    for (const [, e] of regionMap) {
      for (const m of e.meshes) { cx += m.position.x; cz += m.position.z; cnt++ }
    }
    cx /= cnt; cz /= cnt
    controls.target.set(cx, 0, cz)
    camera.position.set(cx, 18, cz + 16)
    controls.update()

    loadProgress.value = 100
    loading.value = false
    emit('ready')
  } catch (e) {
    error.value = e.message
    loading.value = false
    emit('loadError', e)
  }
}

/* ---- GeoJSON → Vector2 轮廓 ---- */
function toContours(ft, proj) {
  const out = []
  const rings = ft.geometry.type === 'Polygon'
    ? [ft.geometry.coordinates[0]]
    : ft.geometry.coordinates.map(p => p[0])
  for (const ring of rings) {
    if (ring.length < 3) continue
    out.push(ring.map(([lng, lat]) => {
      const p = proj([lng, lat])
      return new THREE.Vector2(p[0], -p[1])
    }))
  }
  return out
}

/* ---- 构建 3D 挤出区域 ---- */
function buildGroup(name, contours) {
  const group = new THREE.Group()
  group.name = name
  group.rotation.x = -Math.PI / 2

  const data = getDistrict(name)
  const isOverview = !props.layer
  const useFlat = props.flat || !isOverview
  const t = !useFlat && maxStores > 0 ? (data.stores - minStores) / (maxStores - minStores) : 0
  const depth = useFlat ? BASE_DEPTH : (BASE_DEPTH + t * DATA_DEPTH)
  let clr
  if (useFlat && props.colorBy === 'zone') {
    const zoneMap = { '江汉区': 0xef4444, '江岸区': 0xef4444, '武昌区': 0xf97316, '洪山区': 0xf97316, '硚口区': 0xf97316, '汉阳区': 0x3b82f6, '青山区': 0x3b82f6, '东西湖区': 0x3b82f6, '黄陂区': 0x6b7280, '新洲区': 0x6b7280, '蔡甸区': 0x6b7280, '江夏区': 0x6b7280 }
    clr = new THREE.Color(zoneMap[name] || 0x1a3050)
  } else if (useFlat) {
    clr = new THREE.Color(0x1a3050)
  } else {
    clr = storeColor(name)
  }

  if (!regionMap.has(name)) {
    regionMap.set(name, { meshes: [], outlines: [], labels: [], particleGroup: null, group: null })
  }
  const entry = regionMap.get(name)

  for (const c of contours) {
    const shape = new THREE.Shape(c)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2
    })

    const sideMat = new THREE.MeshPhongMaterial({
      color: clr, emissive: clr, emissiveIntensity: 0.2,
      specular: 0x112233, shininess: 15,
      transparent: true, opacity: 0.45
    })
    const topMat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(clr).multiplyScalar(1.4),
      emissive: clr, emissiveIntensity: 0.35,
      specular: 0x223344, shininess: 30,
      transparent: true, opacity: 0.65
    })
    const mesh = new THREE.Mesh(geo, [sideMat, topMat])
    mesh.userData.regionName = name
    group.add(mesh)

    // 顶面发光轮廓
    const topPts = c.map(v => new THREE.Vector3(v.x, v.y, depth + 0.02))
    topPts.push(topPts[0].clone())
    const topLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(topPts),
      new THREE.LineBasicMaterial({
        color: new THREE.Color(clr).multiplyScalar(1.5),
        transparent: true, opacity: 0.85
      })
    )
    topLine.userData.regionName = name; group.add(topLine)

    // 底面阴影线
    const botPts = c.map(v => new THREE.Vector3(v.x, v.y, 0.01))
    botPts.push(botPts[0].clone())
    const botLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(botPts),
      new THREE.LineBasicMaterial({ color: clr, transparent: true, opacity: 0.25 })
    )
    botLine.userData.regionName = name; group.add(botLine)

    entry.meshes.push(mesh)
    entry.outlines.push(topLine, botLine)
  }

  // 内部上升粒子
  createParticles(name, contours, depth, clr, group)
  entry.group = group
  return group
}

/* ---- 行政区内粒子效果 ---- */
function createParticles(name, contours, depth, color, group) {
  const entry = regionMap.get(name)
  if (!entry) return
  try {
    const particleGroup = new THREE.Group()
    const totalParticles = 40
    const posArr = new Float32Array(totalParticles * 3)
    const speedArr = []

    for (const c of contours) {
      const bbox = new THREE.Box2().setFromPoints(c)
      const w = bbox.max.x - bbox.min.x
      const h = bbox.max.y - bbox.min.y

      for (let i = 0; i < totalParticles; i++) {
        let px, py, tries = 0
        do {
          px = bbox.min.x + Math.random() * w
          py = bbox.min.y + Math.random() * h
          tries++
        } while (!pointInPolygon(px, py, c) && tries < 50)
        if (tries >= 50) { px = c[0].x; py = c[0].y }

        posArr[i * 3] = px
        posArr[i * 3 + 1] = py
        posArr[i * 3 + 2] = Math.random() * depth
        speedArr.push(0.003 + Math.random() * 0.015)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
    const mat = new THREE.PointsMaterial({
      size: 0.1,
      map: createGlowTex('rgba(255,255,255,0.9)', 32),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.5,
      color: new THREE.Color(color).multiplyScalar(2.0)
    })
    const points = new THREE.Points(geo, mat)
    points.userData.speed = speedArr
    points.userData.maxY = depth
    particleGroup.add(points)
    group.add(particleGroup)
    entry.particleGroup = particleGroup
  } catch (e) {
    console.warn('[Map3D] particle error for', name, e)
  }
}

/* ================================================================
   交互
   ================================================================ */
function hitTest(e) {
  if (!canvasRef.value) return null
  const rect = canvasRef.value.getBoundingClientRect()
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  const meshes = [...regionMap.values()].flatMap(v => v.meshes)
  const hits = raycaster.intersectObjects(meshes, false)
  return hits.length > 0 ? (hits[0].object.userData?.regionName) ?? null : null
}

function hl(name, on, color) {
  const entry = regionMap.get(name)
  if (!entry) return
  for (const mesh of entry.meshes) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of mats) {
      m.emissive?.set(on && color ? color : 0x000000)
      m.emissiveIntensity = on ? 0.7 : 0.2
      m.opacity = on ? 0.85 : 0.45
    }
  }
  for (const line of entry.outlines) {
    line.material.opacity = on ? 1 : 0.25
  }
  for (const label of entry.labels) {
    label.element.style.color = on ? '#fff' : 'rgba(160,200,240,.7)'
  }
}

function onPointerMove(e) {
  const name = hitTest(e)
  if (name !== hovered) {
    if (hovered && hovered !== selected) hl(hovered, false)
    if (name && name !== selected) hl(name, true, '#22d3ee')
    hovered = name
    hoveredName.value = name
    hoverData.value = name ? getDistrict(name) : null
    emit('regionHover', name, name ? getDistrict(name) : null)
    if (canvasRef.value) canvasRef.value.style.cursor = name ? 'pointer' : 'default'
  }
  if (name) { hoverPos.x = e.clientX; hoverPos.y = e.clientY; hoverPos.show = true }
  else { hoverPos.show = false }
}

function onClick(e) {
  const name = hitTest(e)
  if (name && name !== selected) {
    if (selected) hl(selected, false)
    hl(name, true, '#f97316')
    selected = name; selectedName.value = name
    emit('regionChange', name)
  } else if (!name && selected) {
    hl(selected, false)
    selected = null; selectedName.value = null
    emit('regionChange', '')
  }
}

function onDoubleClick(e) {
  const name = hitTest(e)
  if (!name) return
  const entry = regionMap.get(name)
  if (!entry?.meshes[0]) return
  const box = new THREE.Box3().setFromObject(entry.meshes[0])
  const t = new THREE.Vector3(); box.getCenter(t)
  controls.target.copy(t)
  camera.position.set(t.x, t.y + 5, t.z + 4)
  controls.update()
}

/* ================================================================
   对外暴露方法
   ================================================================ */
function selectDistrict(name) {
  if (selected) hl(selected, false)
  hl(name, true, '#f97316')
  selected = name; selectedName.value = name
  emit('regionChange', name)
  const entry = regionMap.get(name)
  if (!entry?.meshes[0]) return
  const box = new THREE.Box3().setFromObject(entry.meshes[0])
  const t = new THREE.Vector3(); box.getCenter(t)
  controls.target.copy(t)
  camera.position.set(t.x, t.y + 5, t.z + 4)
  controls.update()
}

function resetView() {
  if (selected) { hl(selected, false); selected = null; selectedName.value = null }
  controls.target.set(0, 0, 0)
  camera.position.set(0, 18, 16)
  controls.update()
}

function toggleRotate() {
  controls.autoRotate = !controls.autoRotate
  autoRotate.value = controls.autoRotate
}

function zoomIn() {
  const dir = camera.position.clone().sub(controls.target).normalize()
  camera.position.addScaledVector(dir, -2.5)
  controls.update()
}

function zoomOut() {
  const dir = camera.position.clone().sub(controls.target).normalize()
  camera.position.addScaledVector(dir, 2.5)
  controls.update()
}

function topView() {
  controls.target.set(0, 0, 0)
  camera.position.set(0, 28, 1)
  controls.update()
}

function onResize() {
  if (!canvasRef.value) return
  const w = canvasRef.value.clientWidth, h = canvasRef.value.clientHeight
  if (w === 0 || h === 0) return
  renderer.setSize(w, h)
  labelRenderer.setSize(w, h)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}

/* ================================================================
   图层覆盖系统
   ================================================================ */
const layerOverlays = {}
let poiFullData = []  // 保存完整 POI 数据供 ANN 计算

function buildPoiLayer(filter) {
  // 删除旧图层
  if (layerOverlays.poi) {
    layerOverlays.poi.traverse(child => {
      if (child.geometry) child.geometry.dispose()
      if (child.material) child.material.dispose()
    })
    scene.remove(layerOverlays.poi)
  }
  if (!poiFullData.length || !geoProjection) return
  // 筛选
  const typeMap = {
    '专卖店': ['专卖店'], '便利店': ['便民商店/便利店'],
    '服装鞋帽': ['服装鞋帽皮具店'], '超市': ['超级市场'],
    '商场': ['商场'], '家电电子': ['家电电子卖场'],
    '文体用品': ['文化用品店', '体育用品店'],
    '特色商业街': ['特色商业街']
  }
  const filtered = filter === 'all' || !typeMap[filter]
    ? poiFullData
    : poiFullData.filter(p => typeMap[filter].includes(p.type))
  if (!filtered.length) return
  const g = new THREE.Group(); g.name = 'overlay-poi'
  g.visible = layerOverlays.poi ? layerOverlays.poi.visible : false
  const dotGeo = new THREE.SphereGeometry(0.05, 4, 4)
  const dotMat = new THREE.MeshBasicMaterial({ color: 0x3AA0FF, transparent: true, opacity: 0.55 })
  const mesh = new THREE.InstancedMesh(dotGeo, dotMat, filtered.length)
  const dummy = new THREE.Object3D()
  filtered.forEach((p, i) => {
    const pt = geoProjection([p.lng, p.lat])
    dummy.position.set(pt[0], 0.06, pt[1])
    dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true; g.add(mesh)
  scene.add(g); layerOverlays.poi = g
}

function buildHeatLayer() {
  if (!poiFullData.length || !geoProjection) return
  // 删除旧图层
  if (layerOverlays.heat) {
    layerOverlays.heat.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose() })
    scene.remove(layerOverlays.heat)
  }
  // 投影所有 POI
  const pts = poiFullData.map(p => { const pt = geoProjection([p.lng, p.lat]); return { x: pt[0], z: pt[1] } })
  // 计算边界
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  pts.forEach(p => { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z })
  const pad = 2; minX -= pad; maxX += pad; minZ -= pad; maxZ += pad
  // 密度网格 (canvas)
  const gridW = 256, gridH = 256
  const canvas = document.createElement('canvas'); canvas.width = gridW; canvas.height = gridH
  const ctx = canvas.getContext('2d')
  const bw = (maxX - minX) / gridW, bh = (maxZ - minZ) / gridH
  const sigma = 0.4
  const density = new Float32Array(gridW * gridH)
  let maxD = 0
  pts.forEach(p => {
    const cx = Math.floor((p.x - minX) / bw), cz = Math.floor((p.z - minZ) / bh)
    const r = Math.ceil(sigma * 3 / Math.min(bw, bh))
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const gx = cx + dx, gz = cz + dz
        if (gx < 0 || gx >= gridW || gz < 0 || gz >= gridH) continue
        const d = Math.sqrt((dx * bw) ** 2 + (dz * bh) ** 2) / sigma
        const v = Math.exp(-d * d / 2)
        const idx = gz * gridW + gx
        density[idx] += v
        if (density[idx] > maxD) maxD = density[idx]
      }
    }
  })
  // 绘制
  const imgData = ctx.createImageData(gridW, gridH)
  const cx = gridW / 2, cz = gridH / 2, maxR = Math.min(gridW, gridH) / 2
  for (let i = 0; i < density.length; i++) {
    const tRaw = maxD > 0 ? density[i] / maxD : 0
    const t = Math.pow(tRaw, 0.55)  // 非线性拉升低值区
    // 蓝→青→绿→黄→红
    let r, g, b
    if (t < 0.25) { const s = t / 0.25; r = 0.05; g = 0.15 + s * 0.55; b = 0.45 + s * 0.55 }
    else if (t < 0.5) { const s = (t - 0.25) / 0.25; r = 0.05 + s * 0.5; g = 0.7 + s * 0.3; b = 1 - s * 0.6 }
    else if (t < 0.75) { const s = (t - 0.5) / 0.25; r = 0.55 + s * 0.45; g = 1 - s * 0.4; b = 0.4 - s * 0.4 }
    else { const s = (t - 0.75) / 0.25; r = 1; g = 0.6 - s * 0.5; b = 0 }
    // 边缘渐变淡化
    const gx = i % gridW, gz = Math.floor(i / gridW)
    const dx = (gx - cx) / maxR, dz = (gz - cz) / maxR
    const edgeFade = 1 - Math.min(1, (dx * dx + dz * dz) * 1.8)
    const alpha = Math.floor(Math.max(0, t * 220 + 10) * Math.max(0, edgeFade))
    const pi = i * 4
    imgData.data[pi] = Math.floor(r * 255)
    imgData.data[pi + 1] = Math.floor(g * 255)
    imgData.data[pi + 2] = Math.floor(b * 255)
    imgData.data[pi + 3] = alpha
  }
  ctx.putImageData(imgData, 0, 0)
  // 创建贴图平面
  const tex = new THREE.CanvasTexture(canvas)
  const geo = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ)
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, depthTest: false })
  const plane = new THREE.Mesh(geo, mat)
  plane.rotation.x = -Math.PI / 2
  plane.position.set((minX + maxX) / 2, 0.08, (minZ + maxZ) / 2)
  const g = new THREE.Group(); g.name = 'overlay-heat'; g.visible = false; g.add(plane)
  scene.add(g); layerOverlays.heat = g
}

async function setupLayerOverlays() {
  // 先计算行政区中心点（所有图层共用）
  const lisaColorMap = {
    '江汉区': 0xef4444, '江岸区': 0xef4444, '武昌区': 0xef4444,
    '洪山区': 0xf97316, '硚口区': 0x3b82f6,
    '汉阳区': 0x3b82f6, '青山区': 0x3b82f6,
    '黄陂区': 0x6b7280, '新洲区': 0x6b7280, '蔡甸区': 0x6b7280, '东西湖区': 0x6b7280, '江夏区': 0x6b7280
  }
  const districtMarkers = []
  districtContours.forEach((contours, name) => {
    let cx = 0, cz = 0, n = 0
    contours.forEach(c => { c.forEach(v => { cx += v.x; cz += v.y; n++ }) })
    if (n === 0) return
    cx /= n; cz /= n
    districtMarkers.push({ name, x: cx, z: -cz, color: lisaColorMap[name] || 0x3AA0FF })
  })

  // 加载 POI 全量数据
  try {
    const poiMod = await import('@/data/poi_sample.json')
    poiFullData = poiMod.default || poiMod
  } catch (_) {}

  // POI 图层（初始全部）
  buildPoiLayer('all')

  // 类别筛选 → POI type 映射
  const typeMap = {
    '专卖店': ['专卖店'], '便利店': ['便民商店/便利店'],
    '服装鞋帽': ['服装鞋帽皮具店'], '超市': ['超级市场'],
    '商场': ['商场'], '家电电子': ['家电电子卖场'],
    '文体用品': ['文化用品店', '体育用品店'],
    '特色商业街': ['特色商业街']
  }

  watch(() => props.poiFilter, (val) => { buildPoiLayer(val) })

  // ANN 分析标记（复用预计算的行政区中心点）
  const aG = new THREE.Group(); aG.name = 'overlay-analysis'; aG.visible = false
  districtMarkers.forEach(m => {
    // 波纹环
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.3, 32), new THREE.MeshBasicMaterial({ color: m.color, side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false }))
    ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, 0.045, m.z); aG.add(ring)
    // 中心点
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: m.color }))
    dot.position.set(m.x, 0.07, m.z); aG.add(dot)
  })
  scene.add(aG); layerOverlays.analysis = aG

  // ANN 最近邻连线（仅 analysis 模式显示）
  if (poiFullData.length > 0) {
    const annG = new THREE.Group(); annG.name = 'overlay-ann-lines'; annG.visible = false
    const sampleSize = Math.min(400, poiFullData.length)
    const sampleIndices = new Set()
    while (sampleIndices.size < sampleSize) sampleIndices.add(Math.floor(Math.random() * poiFullData.length))
    const linePositions = []
    const projected = poiFullData.map(p => {
      const pt = geoProjection ? geoProjection([p.lng, p.lat]) : [0, 0]
      return { x: pt[0], z: pt[1] }
    })
    sampleIndices.forEach(i => {
      const a = projected[i]; let minDist = Infinity, minJ = -1
      for (let j = 0; j < projected.length; j++) {
        if (i === j) continue
        const dx = a.x - projected[j].x, dz = a.z - projected[j].z
        const d = dx * dx + dz * dz
        if (d < minDist) { minDist = d; minJ = j }
      }
      if (minJ >= 0) {
        linePositions.push(a.x, 0.08, a.z, projected[minJ].x, 0.08, projected[minJ].z)
      }
    })
    if (linePositions.length > 0) {
      const lineGeo = new THREE.BufferGeometry()
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
      const lineMat = new THREE.LineBasicMaterial({ color: 0x7EC8E3, transparent: true, opacity: 0.15, depthWrite: false })
      const lines = new THREE.LineSegments(lineGeo, lineMat)
      annG.add(lines)
    }
    scene.add(annG); layerOverlays.annLines = annG
  }

}

watch(() => props.layer, (val) => {
  updateLayerVisibility(val)
})

function updateLayerVisibility(val) {
  Object.keys(layerOverlays).forEach(k => { if (layerOverlays[k]) layerOverlays[k].visible = false })
  if (val === 'analysis') {
    if (layerOverlays.analysis) layerOverlays.analysis.visible = true
    if (layerOverlays.annLines) layerOverlays.annLines.visible = true
  } else if (val === 'heat') {
    if (!layerOverlays.heat) buildHeatLayer()
    if (layerOverlays.heat) layerOverlays.heat.visible = true
  } else if (val && val !== 'poi' && layerOverlays[val]) {
    layerOverlays[val].visible = true
  } else if (val === 'poi' && props.showPoiDots && layerOverlays.poi) {
    layerOverlays.poi.visible = true
  }
}

/* ================================================================
   生命周期
   ================================================================ */
onMounted(async () => {
  await nextTick()
  initThree()
  await loadAndBuild()
  await setupLayerOverlays()
  updateLayerVisibility(props.layer)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('click', onClick)
  window.addEventListener('dblclick', onDoubleClick)
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('click', onClick)
  window.removeEventListener('dblclick', onDoubleClick)
  window.removeEventListener('resize', onResize)
  regionMap.forEach(v => {
    for (const m of v.meshes) {
      m.geometry.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose())
    }
    for (const l of v.outlines) {
      l.geometry.dispose(); l.material.dispose()
    }
  })
  regionMap.clear()
  // 清理图层覆盖
  Object.values(layerOverlays).forEach(g => {
    if (!g) return
    g.traverse(child => {
      if (child.geometry) child.geometry.dispose()
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose())
        else child.material.dispose()
      }
    })
    scene?.remove(g)
  })
  renderer?.dispose()
  if (labelRenderer) labelRenderer.domElement.remove()
  controls?.dispose()
})
</script>

<style scoped>
/* ---- 根容器 (填充地图区域) ---- */
.map3d-root {
  width: 100%;
  height: 100%;
  position: relative;
  background: #050a14;
  overflow: hidden;
  font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  user-select: none;
}

/* ---- Canvas ---- */
.map3d__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

/* ---- CSS2D 标签层 ---- */
.map3d__labels {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
}

/* ==================== Loading ==================== */
.map3d__loading {
  position: absolute;
  inset: 0;
  z-index: 99;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #050a14;
}

.map3d__loading-ring {
  width: 48px;
  height: 48px;
}

.map3d__loading-ring svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.map3d__loading-bg {
  fill: none;
  stroke: rgba(100, 150, 220, 0.1);
  stroke-width: 2.5;
}

.map3d__loading-fg {
  fill: none;
  stroke: var(--blue);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: calc(var(--load-pct, 0) * 1), 100;
  transition: stroke-dasharray 0.3s;
}

.map3d__loading-text {
  font-size: 13px;
  color: rgba(120, 180, 255, 0.8);
  letter-spacing: 1px;
}

/* ==================== KPI 面板 ==================== */
.map3d__kpipanel {
  position: absolute;
  right: 14px;
  top: 10px;
  z-index: 15;
  width: 190px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.map3d__kpi {
  padding: 9px 12px;
  border-radius: var(--radius-md);
  background: rgba(8, 16, 32, 0.88);
  border: 1px solid rgba(60, 120, 200, 0.12);
  backdrop-filter: blur(8px);
  transition: border-color var(--duration) var(--ease);
}

.map3d__kpi--selected {
  border-color: rgba(249, 115, 22, 0.3);
  background: rgba(20, 30, 60, 0.9);
}

.map3d__kpi-label {
  font-size: 10px;
  color: rgba(140, 180, 220, 0.5);
  letter-spacing: 0.5px;
  margin-bottom: 2px;
  text-transform: uppercase;
}

.map3d__kpi-val {
  font-size: 20px;
  font-weight: 700;
  color: #e0f2fe;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5px;
  font-family: var(--font-number);
}

.map3d__kpi-val--accent {
  color: var(--yellow);
  font-size: 16px;
}

.map3d__kpi-unit {
  font-size: 11px;
  font-weight: 400;
  color: rgba(200, 220, 240, 0.5);
  font-family: var(--font-family);
}

.map3d__kpi-sub {
  font-size: 10px;
  color: rgba(160, 200, 240, 0.45);
  margin-top: 2px;
}

.map3d__kpi-row {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  padding: 2px 0;
  color: rgba(180, 210, 240, 0.6);
}

.map3d__kpi-up {
  color: var(--green);
}

/* ==================== Hover 提示 ==================== */
.map3d__tooltip {
  position: fixed;
  z-index: 30;
  left: 0;
  top: 0;
  transform: translate(var(--tx, 0), var(--ty, 0));
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(10, 20, 42, 0.94);
  border: 1px solid rgba(100, 180, 240, 0.25);
  backdrop-filter: blur(10px);
  pointer-events: none;
  min-width: 110px;
}

.map3d__tooltip-name {
  font-size: 13px;
  font-weight: 600;
  color: #e0f2fe;
  margin-bottom: 4px;
}

.map3d__tooltip-row {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: rgba(160, 200, 240, 0.6);
  padding: 1px 0;
}

/* ==================== 图例 ==================== */
.map3d__legend {
  position: absolute;
  left: 12px;
  bottom: 98px;
  z-index: 15;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.map3d__legend-label {
  font-size: 10px;
  color: rgba(140, 180, 220, 0.4);
  letter-spacing: 0.5px;
}

.map3d__legend-bar {
  width: 100px;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, #1e3a5f, #0ea5e9, #22d3ee, #f97316);
}

.map3d__legend-ends {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.2);
  width: 100px;
}

/* ==================== 相机控制 ==================== */
.map3d__ctrls {
  position: absolute;
  bottom: 8px;
  right: 12px;
  z-index: 15;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.map3d__ctrl {
  width: 32px;
  height: 32px;
  border: 1px solid rgba(80, 140, 210, 0.2);
  border-radius: var(--radius-sm);
  background: rgba(10, 20, 40, 0.75);
  color: rgba(150, 200, 240, 0.7);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  backdrop-filter: blur(6px);
  padding: 5px;
}

.map3d__ctrl:hover {
  background: rgba(25, 50, 100, 0.6);
  border-color: rgba(80, 140, 210, 0.5);
  color: #e0f2fe;
}

.map3d__ctrl--active {
  background: rgba(59, 130, 246, 0.25);
  border-color: rgba(59, 130, 246, 0.45);
  color: var(--blue);
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.15);
}

.map3d__ctrl svg {
  width: 15px;
  height: 15px;
}

/* ==================== 错误提示 ==================== */
.map3d__error {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  background: rgba(200, 40, 40, 0.8);
  color: #fecaca;
  font-size: 12px;
  backdrop-filter: blur(4px);
}
</style>
