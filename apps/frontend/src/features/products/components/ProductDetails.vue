<script setup lang="ts">
import { Package } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Button } from '@/shared/ui/button'
import { getProduct, getProductCategories, type ProductDetails } from '../api/products'

const { productId } = defineProps<{ productId: string }>()
const request = new AbortController()
const product = ref<ProductDetails>()
const categoriesById = ref(new Map<string, string>())
const isLoading = ref(true)
const loadError = ref<'not-found' | 'forbidden' | 'request-failed'>()
const imageUnavailable = ref(false)
const priceFormat = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' })
const inventoryNumberSort = new Intl.Collator('ru-RU', { numeric: true })
const inventoryItems = computed(() =>
  [...(product.value?.inventoryItems ?? [])].sort((first, second) =>
    inventoryNumberSort.compare(first.inventoryNumber, second.inventoryNumber),
  ),
)

async function loadProduct() {
  isLoading.value = true
  loadError.value = undefined

  try {
    product.value = await getProduct(productId, request.signal)
    imageUnavailable.value = false
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined
    if (request.signal.aborted || status === 401) return

    if (status === 404 || status === 400) loadError.value = 'not-found'
    else if (status === 403) loadError.value = 'forbidden'
    else loadError.value = 'request-failed'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  void loadProduct()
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
    <p v-if="isLoading" role="status" class="text-muted-foreground">Загружаем товар…</p>
    <div v-else-if="loadError" class="grid justify-items-start gap-3">
      <p role="alert" class="text-destructive">
        <template v-if="loadError === 'not-found'">Товар не найден.</template>
        <template v-else-if="loadError === 'forbidden'">У вас нет доступа к товару.</template>
        <template v-else>Не удалось загрузить товар.</template>
      </p>
      <Button
        v-if="loadError === 'request-failed'"
        type="button"
        variant="outline"
        @click="loadProduct"
      >
        Повторить
      </Button>
    </div>

    <template v-else-if="product">
      <section
        aria-labelledby="product-title"
        class="border-border grid gap-6 rounded-2xl border bg-white p-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:p-7"
      >
        <div
          class="bg-secondary text-muted-foreground relative grid aspect-[4/3] w-full place-items-center self-start rounded-xl"
        >
          <img
            v-if="product.imageUrl && !imageUnavailable"
            :src="product.imageUrl"
            :alt="product.name"
            class="absolute inset-0 size-full object-contain p-2"
            @error="imageUnavailable = true"
          />
          <Package v-else aria-hidden="true" class="size-10" />
        </div>

        <div class="min-w-0">
          <p
            v-if="categoriesById.has(product.categoryId)"
            class="text-muted-foreground mb-2 text-sm wrap-anywhere"
          >
            {{ categoriesById.get(product.categoryId) }}
          </p>
          <h1
            id="product-title"
            class="text-3xl font-semibold wrap-anywhere tracking-tight sm:text-4xl"
          >
            {{ product.name }}
          </h1>
          <p
            v-if="product.description"
            class="text-muted-foreground mt-3 text-sm wrap-anywhere whitespace-pre-wrap"
          >
            {{ product.description }}
          </p>

          <dl class="border-border mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t pt-4 text-sm">
            <div>
              <dt class="text-muted-foreground text-xs">Цена</dt>
              <dd class="mt-1 font-semibold tabular-nums">
                {{ priceFormat.format(Number(product.price)) }}
              </dd>
            </div>
            <div>
              <dt class="text-muted-foreground text-xs">Единиц</dt>
              <dd class="mt-1 font-semibold tabular-nums">{{ product.quantity }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground text-xs">Статус товара</dt>
              <dd
                class="mt-1 font-semibold"
                :class="product.isActive ? 'text-primary' : 'text-muted-foreground'"
              >
                {{ product.isActive ? 'Активен' : 'Неактивен' }}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="inventory-title" class="mt-8">
        <h2 id="inventory-title" class="text-xl font-semibold">Единицы товара</h2>
        <p
          v-if="!inventoryItems.length"
          class="border-border text-muted-foreground mt-3 rounded-2xl border border-dashed px-5 py-8 text-center"
        >
          У товара пока нет единиц.
        </p>
        <div v-else class="border-border mt-3 overflow-x-auto rounded-2xl border bg-white">
          <table aria-labelledby="inventory-title" class="w-full min-w-[36rem] text-left text-sm">
            <thead class="bg-secondary text-muted-foreground">
              <tr>
                <th scope="col" class="px-4 py-3 font-medium">Инвентарный номер</th>
                <th scope="col" class="px-4 py-3 font-medium">Серийный номер</th>
                <th scope="col" class="px-4 py-3 font-medium">Статус</th>
                <th scope="col" class="px-4 py-3 font-medium">Дата добавления</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in inventoryItems" :key="item.id" class="border-border border-t">
                <th scope="row" class="px-4 py-3 font-semibold wrap-anywhere">
                  {{ item.inventoryNumber }}
                </th>
                <td class="px-4 py-3 wrap-anywhere">{{ item.serialNumber ?? '—' }}</td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <span
                    class="rounded-full px-2.5 py-1 text-xs font-medium"
                    :class="
                      item.status === 'ACTIVE'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-secondary text-muted-foreground'
                    "
                  >
                    {{ item.status === 'ACTIVE' ? 'Активна' : 'Списана' }}
                  </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <time :datetime="item.createdAt">{{
                    dateFormat.format(new Date(item.createdAt))
                  }}</time>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
