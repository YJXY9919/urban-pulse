// ============================================
// Urban Pulse — mockData.js
// 全站共享数据，后期替换为真实 GIS 分析数据
// ============================================

// ---- 商业类别筛选 ----
export const categoryFilters = [
  { key: "all", label: "全部", icon: "◆" },
  { key: "dining", label: "餐饮", icon: "◆" },
  { key: "retail", label: "零售", icon: "◆" },
  { key: "service", label: "生活服务", icon: "◆" },
  { key: "edu", label: "教育", icon: "◆" },
  { key: "entertain", label: "娱乐", icon: "◆" },
];

// ---- 商圈数据 ----
export const businessCircles = [
  { name: "光谷广场", lat: 30.5067, lng: 114.3981, level: "high", score: 98 },
  { name: "江汉路", lat: 30.5821, lng: 114.2898, level: "high", score: 95 },
  { name: "楚河汉街", lat: 30.5542, lng: 114.3387, level: "high", score: 92 },
  { name: "街道口", lat: 30.5278, lng: 114.3512, level: "medium", score: 85 },
  { name: "徐东商圈", lat: 30.5867, lng: 114.3401, level: "medium", score: 81 },
  { name: "中南路", lat: 30.5402, lng: 114.3385, level: "medium", score: 78 },
  { name: "王家湾", lat: 30.5589, lng: 114.2116, level: "low", score: 65 },
  { name: "钟家村", lat: 30.5492, lng: 114.2621, level: "low", score: 58 },
];

// ---- 行政区密度数据 ----
export const districtDensity = [
  { name: "江汉区", density: 193.0, shops: 5485 },
  { name: "硚口区", density: 111.0, shops: 4600 },
  { name: "武昌区", density: 79.1, shops: 7644 },
  { name: "江岸区", density: 75.0, shops: 6149 },
  { name: "汉阳区", density: 46.8, shops: 5165 },
  { name: "青山区", density: 26.9, shops: 2424 },
  { name: "洪山区", density: 19.4, shops: 9969 },
  { name: "东西湖区", density: 7.6, shops: 3798 },
];

// ---- Moran's I 分析 ----
export const moranAnalysis = {
  global_i: 0.576,
  p_value: 0.001,
  z_score: 28.69,
  interpretation: "显著正向空间自相关，高值-高值聚集与低值-低值聚集并存",
};

// ---- LISA 冷热点 ----
export const lisaHotspots = [
  { name: "江汉区", type: "HH", label: "高-高聚集", color: "#ef4444" },
  { name: "江岸区", type: "HH", label: "高-高聚集", color: "#ef4444" },
  { name: "武昌区", type: "HH", label: "高-高聚集", color: "#ef4444" },
  { name: "洪山区", type: "HL", label: "高-低异常", color: "#f97316" },
  { name: "硚口区", type: "LH", label: "低-高异常", color: "#3b82f6" },
  { name: "汉阳区", type: "LH", label: "低-高异常", color: "#3b82f6" },
  { name: "青山区", type: "LH", label: "低-高异常", color: "#3b82f6" },
  { name: "黄陂区", type: "LL", label: "低-低聚集", color: "#6b7280" },
  { name: "新洲区", type: "LL", label: "低-低聚集", color: "#6b7280" },
  { name: "蔡甸区", type: "LL", label: "低-低聚集", color: "#6b7280" },
  { name: "东西湖区", type: "LL", label: "低-低聚集", color: "#6b7280" },
  { name: "江夏区", type: "LL", label: "低-低聚集", color: "#6b7280" },
];

// ---- ANN 分析 ----
export const annAnalysis = {
  nn_ratio: 0.42,
  z_score: -28.6,
  p_value: 0.0,
  pattern: "显著聚集分布",
  interpretation:
    "ANN比值远小于1，表明武汉商业呈极显著的空间聚集分布模式，非随机分布。",
};

// ---- 决策建议 ----
export const zoneData = [
  {
    key: "mature",
    label: "商业成熟区",
    desc: "高密度、高活跃度商圈，已形成完善的商业生态体系",
    districts: "江汉区、江岸区",
    suggestion: "优化存量，提升品质，发展体验式消费",
    color: "#ef4444",
    icon: "◆",
  },
  {
    key: "developing",
    label: "商业发展区",
    desc: "中等密度，具有较好增长态势和轨道交通支撑",
    districts: "武昌区、洪山区、硚口区",
    suggestion: "完善配套，强化轨道商业节点",
    color: "#f97316",
    icon: "◆",
  },
  {
    key: "potential",
    label: "商业潜力区",
    desc: "低密度但具备人口基础和交通可达性",
    districts: "汉阳区、青山区、东西湖区",
    suggestion: "增加社区商业，培育区域商业中心",
    color: "#3b82f6",
    icon: "◆",
  },
  {
    key: "optimize",
    label: "重点优化区",
    desc: "商业服务覆盖不足，亟需补充基础商业设施",
    districts: "黄陂区、新洲区、蔡甸区",
    suggestion: "完善基础商业网络，提升外围服务能力",
    color: "#6b7280",
    icon: "◆",
  },
];

// ---- 投资建议 ----
export const investmentAdvice = [
  {
    title: "增加社区商业",
    desc: "在居住密集区补充便利店、超市等基础业态",
    priority: "high",
  },
  {
    title: "完善轨道商业节点",
    desc: "强化地铁换乘站周边商业综合体布局",
    priority: "high",
  },
  {
    title: "优化商业综合体布局",
    desc: "避免同质化竞争，差异化定位商圈功能",
    priority: "medium",
  },
  {
    title: "提升外围商业服务",
    desc: "在外围区域规划次级商业中心",
    priority: "medium",
  },
  {
    title: "培育新兴消费场景",
    desc: "结合高校、产业园发展特色商业街区",
    priority: "low",
  },
];

// ---- 商业活力排名 ----
export const vitalityRanking = [
  { name: "江汉区", score: 94.2, change: "+2.1%" },
  { name: "武昌区", score: 89.7, change: "+1.8%" },
  { name: "洪山区", score: 85.3, change: "+3.5%" },
  { name: "江岸区", score: 82.1, change: "+0.9%" },
  { name: "硚口区", score: 75.8, change: "+1.2%" },
];
