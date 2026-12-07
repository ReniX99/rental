import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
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

    return { accessToken, user, isAuth, setSession }
  },
  {
    persist: {},
  },
)
