<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth.store'

defineOptions({ name: 'HomePage' })

definePage({
  meta: { requiresAuth: true },
})

const { user } = storeToRefs(useAuthStore())
const roleLabels = {
  CUSTOMER: 'Клиент',
  ORGANIZATION_OWNER: 'Организация',
  ADMIN: 'Администратор',
}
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
    </main>
  </div>
</template>
