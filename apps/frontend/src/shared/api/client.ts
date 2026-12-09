import axios, { isAxiosError } from 'axios'
import type { Router } from 'vue-router'
import type { useAuthStore } from '@/stores/auth.store'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
})

export function configureApiAuth(auth: ReturnType<typeof useAuthStore>, router: Router) {
  function authorizationHeader() {
    return auth.accessToken ? `Bearer ${auth.accessToken}` : undefined
  }

  api.interceptors.request.use((config) => {
    const authorization = authorizationHeader()
    if (authorization) config.headers.set('Authorization', authorization)
    return config
  })

  api.interceptors.response.use(undefined, async (error: unknown) => {
    if (
      isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers.get('Authorization') === authorizationHeader()
    ) {
      auth.clearSession()
      if (router.currentRoute.value.path !== '/login') {
        await router.replace('/login')
      }
    }

    throw error
  })
}
