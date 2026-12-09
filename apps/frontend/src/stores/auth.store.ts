import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { LoginResponse } from '@/features/auth/types/login.type'

export const useAuthStore = defineStore(
  'auth',
  () => {
    const accessToken = ref<string | null>(null)
    const user = ref<LoginResponse['user'] | null>(null)
    const isAuth = ref<boolean>(false)

    function setSession(session: LoginResponse) {
      accessToken.value = session.accessToken
      user.value = session.user
      isAuth.value = true
    }

    function clearSession() {
      accessToken.value = null
      user.value = null
      isAuth.value = false
    }

    return { accessToken, user, isAuth, setSession, clearSession }
  },
  {
    persist: {},
  },
)
