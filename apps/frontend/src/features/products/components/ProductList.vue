<script setup lang="ts">
import { ChevronRight, Package } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { onMounted, onUnmounted, ref } from 'vue'
import { Button } from '@/shared/ui/button'
import { getProductCategories, getProducts, type ProductListItem } from '../api/products'

const request = new AbortController()
const products = ref<ProductListItem[]>([])
const categoriesById = ref(new Map<string, string>())
const unavailableImages = ref(new Set<string>())
const isLoading = ref(true)
const loadFailed = ref(false)
const formatPrice = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

async function loadProducts() {
  isLoading.value = true
  loadFailed.value = false
  try {
    products.value = await getProducts(request.signal)
    unavailableImages.value.clear()
  } catch (error) {
    if (request.signal.aborted || (isAxiosError(error) && error.response?.status === 401)) return
    loadFailed.value = true
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  void loadProducts()
  void getProductCategories(request.signal).then(
    (categories) => {
      categoriesById.value = new Map(categories.map(({ id, name }) => [id, name]))
    },
    () => undefined,
  )
})
onUnmounted(() => request.abort())
</script>

<template>
  <div>
    <p v-if="isLoading" role="status" class="text-muted-foreground">Загружаем товары…</p>
    <div v-else-if="loadFailed" class="grid justify-items-start gap-3">
      <p role="alert" class="text-destructive">Не удалось загрузить товары.</p>
      <Button type="button" variant="outline" @click="loadProducts">Повторить</Button>
    </div>
    <p
      v-else-if="!products.length"
      class="border-border text-muted-foreground rounded-2xl border border-dashed px-5 py-10 text-center"
    >
      В организации пока нет товаров.
    </p>
    <ul v-else aria-label="Товары организации" class="grid gap-3">
      <li v-for="product in products" :key="product.id">
        <RouterLink
          :to="{ name: '/products/[id]', params: { id: product.id } }"
          class="border-border hover:border-primary/50 focus-visible:outline-ring grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-2xl border bg-white p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-4 md:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
        >
          <div
            class="bg-secondary text-muted-foreground relative grid size-16 place-items-center rounded-xl sm:size-[4.5rem]"
          >
            <img
              v-if="product.imageUrl && !unavailableImages.has(product.id)"
              :src="product.imageUrl"
              alt=""
              loading="lazy"
              class="absolute inset-0 size-full object-contain p-1"
              @error="unavailableImages.add(product.id)"
            />
            <Package v-else aria-hidden="true" class="size-6" />
          </div>

          <div class="min-w-0">
            <h2 class="font-semibold wrap-anywhere">{{ product.name }}</h2>
            <p
              v-if="categoriesById.has(product.categoryId)"
              class="text-muted-foreground mt-1 text-sm wrap-anywhere"
            >
              {{ categoriesById.get(product.categoryId) }}
            </p>
          </div>

          <div
            class="border-border col-span-full grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t pt-3 md:col-auto md:grid-cols-[9rem_5.5rem_7.5rem] md:gap-4 md:border-0 md:pt-0"
          >
            <dl class="contents">
              <div>
                <dt class="text-muted-foreground text-xs">Цена</dt>
                <dd class="text-sm font-semibold wrap-anywhere tabular-nums">
                  {{ formatPrice.format(Number(product.price)) }}
                </dd>
              </div>
              <div>
                <dt class="text-muted-foreground text-xs">Единиц</dt>
                <dd class="text-sm font-semibold tabular-nums">{{ product.quantity }}</dd>
              </div>
            </dl>
            <span
              class="justify-self-end rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap"
              :class="
                product.isActive
                  ? 'bg-primary/10 text-primary'
                  : 'bg-secondary text-muted-foreground'
              "
            >
              {{ product.isActive ? 'Активен' : 'Неактивен' }}
            </span>
          </div>
          <ChevronRight
            aria-hidden="true"
            class="text-muted-foreground col-start-3 row-start-1 size-4 md:col-start-4"
          />
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
