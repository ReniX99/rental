<script setup lang="ts">
import ProductForm from '@/features/products/components/ProductForm.vue'

defineOptions({ name: 'NewProductPage' })

definePage({
  meta: { requiresAuth: true, requiredRole: 'ORGANIZATION_OWNER' },
})
</script>

<template>
  <main class="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
    <RouterLink to="/" class="text-muted-foreground hover:text-foreground text-sm">
      ← На главную
    </RouterLink>
    <h1 class="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Добавить товар</h1>
    <section class="border-border mt-7 rounded-2xl border bg-white p-5 shadow-sm sm:p-8">
      <ProductForm />
    </section>
  </main>
</template>
