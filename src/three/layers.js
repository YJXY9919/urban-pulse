// ============================================
// Urban Pulse — Layer Builders
// 各专题图层的几何体创建函数
// 每个函数接收 THREE.Group，在其中添加内容
// ============================================
import * as THREE from 'three'

/** 行政区平面底图（极薄挤出，统一颜色） */
export function buildDistrictBaseLayer(group, contours, color = '#1a3050') {
  contours.forEach(c => {
    const shape = new THREE.Shape(c)
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false })
    const mat = new THREE.MeshPhongMaterial({
      color, emissive: color, emissiveIntensity: 0.15,
      specular: 0x112233, shininess: 10,
      transparent: true, opacity: 0.55, side: THREE.DoubleSide
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.receiveShadow = true
    group.add(mesh)
    // 边框线
    const pts = c.map(v => new THREE.Vector3(v.x, v.y, 0.03))
    pts.push(pts[0].clone())
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x3AA0FF, transparent: true, opacity: 0.5 })
    )
    group.add(line)
  })
}

/** POI 点图层 */
export function buildPOILayer(group, points) {
  const dotGeo = new THREE.SphereGeometry(0.06, 4, 4)
  const dotMat = new THREE.MeshBasicMaterial({ color: 0x42F5D7, transparent: true, opacity: 0.75 })
  const mesh = new THREE.InstancedMesh(dotGeo, dotMat, points.length)
  const dummy = new THREE.Object3D()
  points.forEach((p, i) => {
    const x = (p.lng - 114.3) * 90
    const z = -(p.lat - 30.55) * 110
    dummy.position.set(x, 0.06, z)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  })
  mesh.instanceMatrix.needsUpdate = true
  group.add(mesh)
}

/** 热力图图层 */
export function buildHeatLayer(group, centers) {
  const heatGeo = new THREE.PlaneGeometry(24, 24, 50, 50)
  const pos = heatGeo.attributes.position.array
  const colors = new Float32Array(pos.length)
  for (let i = 0; i < pos.length / 3; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1]
    let maxHeat = 0
    centers.forEach(c => {
      const dx = x - c.x, dy = y - c.y
      const d = Math.sqrt(dx * dx + dy * dy)
      maxHeat = Math.max(maxHeat, Math.exp(-d * d / 18))
    })
    const t = Math.min(1, maxHeat)
    colors[i * 3] = 0.05 + t * 0.9
    colors[i * 3 + 1] = 0.15 + t * 0.5
    colors[i * 3 + 2] = 0.25 + t * 0.6
  }
  heatGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const heatMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
  const plane = new THREE.Mesh(heatGeo, heatMat)
  plane.rotation.x = -Math.PI / 2; plane.position.y = 0.03
  group.add(plane)
}

/** 聚类图层 */
export function buildClusterLayer(group, centers) {
  centers.forEach(c => {
    for (let r = 0; r < 3; r++) {
      const ringGeo = new THREE.TorusGeometry(0.4 + r * 0.4, 0.03, 8, 32)
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xFFC857, transparent: true, opacity: 0.55 - r * 0.12 }))
      ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, 0.04 + r * 0.25, c.z)
      group.add(ring)
    }
    // 中心点
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFFC857 }))
    dot.position.set(c.x, 0.06, c.z); group.add(dot)
  })
}

/** 轨道交通缓冲区图层 */
export function buildBufferLayer(group, centers, radii = [1.5, 3.5, 6]) {
  const colors = [0x3AA0FF, 0x42F5D7, 0xFFC857]
  centers.forEach(c => {
    radii.forEach((r, ri) => {
      const ringGeo = new THREE.RingGeometry(r - 0.04, r + 0.04, 64)
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: colors[ri], side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthWrite: false }))
      ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, 0.025, c.z)
      group.add(ring)
    })
  })
}

/** 分析标记图层（标注点 + 标签线） */
export function buildAnalysisLayer(group, markers) {
  markers.forEach(m => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshBasicMaterial({ color: m.color || 0xef4444 }))
    dot.position.set(m.x, 0.08, m.z); group.add(dot)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 32), new THREE.MeshBasicMaterial({ color: m.color || 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.5 }))
    ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, 0.04, m.z); group.add(ring)
  })
}

/** 推荐区域图层（高亮色块 + 边框） */
export function buildRecommendationLayer(group, zones) {
  const colorMap = { mature: 0xef4444, developing: 0xf97316, potential: 0x3b82f6, optimize: 0x6b7280 }
  zones.forEach(z => {
    // 用圆环表示推荐区域
    for (let r = 0; r < 2; r++) {
      const sr = 0.6 + r * 0.5
      const ringGeo = new THREE.RingGeometry(sr - 0.04, sr + 0.04, 48)
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: colorMap[z.key] || 0x888, side: THREE.DoubleSide, transparent: true, opacity: 0.55 - r * 0.2, depthWrite: false }))
      ring.rotation.x = -Math.PI / 2; ring.position.set(z.x, 0.04, z.z)
      group.add(ring)
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), new THREE.MeshBasicMaterial({ color: colorMap[z.key] || 0x888 }))
    dot.position.set(z.x, 0.08, z.z); group.add(dot)
  })
}
