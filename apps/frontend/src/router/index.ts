import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && (!auth.isAuth || !auth.accessToken || !auth.user)) {
    return '/login'
  }
  if (to.meta.requiredRole && auth.user?.role !== to.meta.requiredRole) {
    return '/'
  }
})

if (import.meta.hot) {
  handleHotUpdate(router)
}

export default router
