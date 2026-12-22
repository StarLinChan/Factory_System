import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/equipment',
    name: 'equipment',
    component: () => import('../views/equipment.vue')
  },
  {
    path: '/AgentLogs',
    name: 'AgentLogs',
    component: () => import('../views/AgentLogs.vue')
  },
  {
    path: '/AIAssistant',
    name: 'AIAssistant',
    component: () => import('../views/AIAssistant.vue')
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router