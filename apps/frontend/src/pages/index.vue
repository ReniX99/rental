<script setup lang="ts">
import { isAxiosError } from 'axios'
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { hasOrganization } from '@/features/organizations/api/organizations'
import { Button } from '@/shared/ui/button'
import { useAuthStore } from '@/stores/auth.store'

defineOptions({ name: 'HomePage' })

definePage({
  meta: { requiresAuth: true },
})

const auth = useAuthStore()
const { user } = storeToRefs(auth)
const router = useRouter()
const request = new AbortController()
const isChecking = ref(user.value?.role === 'ORGANIZATION_OWNER')
const checkFailed = ref(false)
const roleLabels = {
  CUSTOMER: 'Клиент',
  ORGANIZATION_OWNER: 'Организация',
  ADMIN: 'Администратор',
}

async function checkOrganization() {
  const token = auth.accessToken
  if (auth.user?.role !== 'ORGANIZATION_OWNER' || !token) return

  isChecking.value = true
  checkFailed.value = false

  try {
    if (!(await hasOrganization(token, request.signal))) {
      await router.replace('/organizations/new')
    }
  } catch (error) {
    if (request.signal.aborted) return

    const status = isAxiosError(error) ? error.response?.status : undefined
    if (status === 401 || status === 403) {
      auth.clearSession()
      await router.replace('/login')
    } else {
      checkFailed.value = true
    }
  } finally {
    isChecking.value = false
  }
}

onMounted(checkOrganization)
onUnmounted(() => request.abort())
</script>

<template>
  <div class="min-h-svh">
    <header class="border-border border-b">
      <div class="mx-auto flex min-h-18 max-w-6xl items-center justify-end px-6 py-3 sm:px-8">
        <div v-if="user" class="min-w-0 text-right">
          <p class="font-semibold wrap-anywhere">{{ user.lastName }} {{ user.firstName }}</p>
          <p class="text-muted-foreground text-sm">{{ roleLabels[user.role] }}</p>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-12 sm:px-8 sm:py-16">
      <h1 class="text-4xl font-semibold tracking-tight">Главная</h1>
      <p v-if="isChecking" role="status" class="text-muted-foreground mt-5">
        Проверяем наличие организации…
      </p>
      <div v-else-if="checkFailed" class="mt-5 grid justify-items-start gap-3">
        <p role="alert" class="text-destructive">Не удалось проверить наличие организации.</p>
        <Button type="button" variant="outline" @click="checkOrganization">Повторить</Button>
      </div>
    </main>
  </div>
</template>
