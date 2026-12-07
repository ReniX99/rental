import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !useAuthStore().isAuth) {
    return '/login'
  }
})

if (import.meta.hot) {
  handleHotUpdate(router)
}

export default router
