<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { hasOrganization } from '@/features/organizations/api/organizations'
import ProductList from '@/features/products/components/ProductList.vue'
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
const organizationReady = ref(false)
const roleLabels = {
  CUSTOMER: 'Клиент',
  ORGANIZATION_OWNER: 'Организация',
  ADMIN: 'Администратор',
}

async function checkOrganization() {
  if (user.value?.role !== 'ORGANIZATION_OWNER') return

  isChecking.value = true
  checkFailed.value = false

  try {
    if (!(await hasOrganization(request.signal))) {
      await router.replace('/organizations/new')
      return
    }
    organizationReady.value = true
  } catch (error) {
    if (request.signal.aborted || (isAxiosError(error) && error.response?.status === 401)) return
    checkFailed.value = true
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
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-4xl font-semibold tracking-tight">
          {{ user?.role === 'ORGANIZATION_OWNER' ? 'Товары' : 'Главная' }}
        </h1>
        <Button v-if="organizationReady" as-child class="h-10">
          <RouterLink to="/products/new">
            <Plus aria-hidden="true" />
            Добавить товар
          </RouterLink>
        </Button>
      </div>
      <p v-if="isChecking" role="status" class="text-muted-foreground mt-5">
        Проверяем наличие организации…
      </p>
      <div v-else-if="checkFailed" class="mt-5 grid justify-items-start gap-3">
        <p role="alert" class="text-destructive">Не удалось проверить наличие организации.</p>
        <Button type="button" variant="outline" @click="checkOrganization">Повторить</Button>
      </div>
      <ProductList v-else-if="organizationReady" class="mt-7" />
    </main>
  </div>
</template>
