<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { useRoute } from 'vue-router'
import ProductDetails from '@/features/products/components/ProductDetails.vue'

defineOptions({ name: 'ProductDetailsPage' })

definePage({
  meta: { requiresAuth: true, requiredRole: 'ORGANIZATION_OWNER' },
})

const route = useRoute('/products/[id]')
</script>

<template>
  <main class="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
    <RouterLink
      to="/"
      class="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
    >
      <ArrowLeft aria-hidden="true" class="size-4" />
      К списку товаров
    </RouterLink>
    <ProductDetails :key="route.params.id" :product-id="route.params.id" class="mt-5" />
  </main>
</template>
