<script setup lang="ts">
import OrganizationForm from '@/features/organizations/components/OrganizationForm.vue'

definePage({
  meta: { requiresAuth: true, requiredRole: 'ORGANIZATION_OWNER' },
})
</script>

<template>
  <main class="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">Добавить организацию</h1>
    <section class="border-border mt-7 rounded-2xl border bg-white p-5 shadow-sm sm:p-8">
      <OrganizationForm />
    </section>
  </main>
</template>
