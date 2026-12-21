import { createRouter, createWebHashHistory } from "vue-router";
import Dashboard from "@/views/Dashboard.vue";
import SpatialDistribution from "@/views/SpatialDistribution.vue";
import PatternAnalysis from "@/views/PatternAnalysis.vue";
import DecisionSupport from "@/views/DecisionSupport.vue";

const routes = [
  { path: "/", name: "Dashboard", component: Dashboard },
  {
    path: "/spatial",
    name: "SpatialDistribution",
    component: SpatialDistribution,
  },
  { path: "/analysis", name: "PatternAnalysis", component: PatternAnalysis },
  { path: "/decision", name: "DecisionSupport", component: DecisionSupport },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
