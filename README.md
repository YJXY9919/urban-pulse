# Urban Pulse

武汉市零售商业空间分析与可视化决策平台。基于 Vue 3 搭建的空间数据大屏，结合 ECharts 统计图表与 Three.js 三维地图，对武汉中心城区的商业 POI 分布、集聚规律与分区类型进行可视化呈现。

## 功能模块

| 页面 | 路由 | 内容 |
| --- | --- | --- |
| 数据总览 | `/` | 商业概况、Top10 商圈、类别占比、分区密度、空间自相关指标与活力榜单，中央三维地图联动 |
| 空间分布 | `/spatial` | 按类别筛选 POI，三维地图分层展示点位分布与行政区划 |
| 规律分析 | `/analysis` | Moran's I 全局空间自相关、LISA 冷热点聚集、ANN 最近邻指数分析 |
| 决策建议 | `/decision` | 商业成熟区 / 发展区 / 潜力区 / 优化区划分，分区建议与投资方向参考 |

## 界面预览

| 数据总览：概况、Top10 商圈、类别占比与三维地图联动 | 空间分布：类别筛选、POI 点位与行政区数量分布 |
| --- | --- |
| ![数据总览](docs/screenshots/dashboard.jpg) | ![空间分布](docs/screenshots/spatial.jpg) |

| 规律分析：Moran's I、LISA 冷热点与 ANN 集聚分析 | 决策建议：分区类型、活力排名与投资方向参考 |
| --- | --- |
| ![规律分析](docs/screenshots/analysis.jpg) | ![决策建议](docs/screenshots/decision.jpg) |

## 技术栈

- 框架：Vue 3、Vue Router 4（hash 路由）
- 可视化：ECharts 6、Three.js、d3-geo、@tweenjs/tween.js
- 构建：Vite 5、@vitejs/plugin-vue

## 本地运行

```bash
npm install
npm run dev      # 开发服务器，默认端口 3000
npm run build    # 产出生产构建到 dist/
npm run preview  # 本地预览生产构建
```

## 目录结构

```
src/
├── components/   # 布局与面板组件（Header / LeftPanel / MapPanel / RightPanel / BottomPanel 等）
├── charts/      # ECharts 图表组件（占比饼图、排名柱状、ANN 散点、缓冲分析等）
├── three/       # Three.js 三维地图与图层管理
├── views/       # 四个页面视图
├── router/      # 路由配置
└── data/        # 静态统计与采样数据（JSON / mockData.js）
public/data/     # 行政区划 GeoJSON
docs/screenshots/ # 界面预览截图
```

## 数据说明

- `src/data/` 下为商圈、分区密度、类别占比、冷热点、ANN 等统计结果与 POI 采样数据；坐标系统为 WGS84。
- `public/data/wuhan_districts.geojson` 为武汉行政区划边界。
- 全量 POI 数据（`src/data/poi.json`）与热力等高线数据（`public/data/heatmap_contour.geojson`）体积较大且未被代码直接引用，按 `.gitignore` 配置本地保留、不纳入版本库。
- 项目数据为课程演示用途的采样与统计结果，仅作方法与界面展示。
