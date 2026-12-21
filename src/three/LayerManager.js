// ============================================
// Urban Pulse — Layer Manager
// 统一图层管理：每个图层独立 Group，互不干扰
// ============================================
import * as THREE from 'three'

export class LayerManager {
  constructor(scene) {
    this.scene = scene
    this.layers = new Map()
  }

  /** 创建并注册图层 */
  create(key, creator) {
    if (this.layers.has(key)) return this.layers.get(key)
    const group = new THREE.Group()
    group.name = key
    group.visible = false
    creator(group)
    this.scene.add(group)
    this.layers.set(key, group)
    return group
  }

  /** 切换图层可见性 */
  show(key) {
    this.layers.forEach((g, k) => { g.visible = (k === key) })
  }

  /** 设置某图层可见 */
  setVisible(key, visible) {
    const g = this.layers.get(key)
    if (g) g.visible = visible
  }

  /** 移除图层 */
  remove(key) {
    const g = this.layers.get(key)
    if (g) {
      this.scene.remove(g)
      g.traverse(child => {
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose())
          else child.material.dispose()
        }
      })
      this.layers.delete(key)
    }
  }

  /** 清除所有图层 */
  clear() {
    for (const key of this.layers.keys()) this.remove(key)
  }

  get(key) { return this.layers.get(key) }
}
