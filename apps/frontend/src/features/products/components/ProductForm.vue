<script setup lang="ts">
import { isAxiosError } from 'axios'
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { createProduct, getProductCategories, type ProductCategory } from '../api/products'

const MAX_PHOTO_SIZE = 5 * 1024 * 1024
const categoriesRequest = new AbortController()
const categories = ref<ProductCategory[]>([])
const isLoading = ref(true)
const loadFailed = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const createdName = ref('')
const initialForm = {
  name: '',
  categoryId: '',
  price: '',
  inventoryNumberPrefix: '',
  quantity: 1,
  description: '',
}
const form = reactive({ ...initialForm })
const photo = ref<File | null>(null)

async function loadCategories() {
  isLoading.value = true
  loadFailed.value = false
  try {
    categories.value = await getProductCategories(categoriesRequest.signal)
  } catch (error) {
    loadFailed.value =
      !categoriesRequest.signal.aborted && !(isAxiosError(error) && error.response?.status === 401)
  } finally {
    isLoading.value = false
  }
}

function selectPhoto(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  photo.value = input.files?.[0] ?? null
  input.setCustomValidity(
    photo.value && photo.value.size > MAX_PHOTO_SIZE
      ? 'Фотография должна быть не больше 5 МБ.'
      : '',
  )
  if (!input.validity.valid) input.reportValidity()
}

async function submit(event: SubmitEvent) {
  if (isSubmitting.value) return

  const element = event.currentTarget as HTMLFormElement
  isSubmitting.value = true
  errorMessage.value = ''
  createdName.value = ''

  try {
    const product = await createProduct({ ...form, photo: photo.value })
    element.reset()
    Object.assign(form, initialForm)
    photo.value = null
    createdName.value = product.name
  } catch (error) {
    if (isAxiosError<{ message?: string | string[] }>(error)) {
      const { status, data } = error.response ?? {}
      if (status === 401) return
      if (status === 413) {
        errorMessage.value = 'Фотография должна быть не больше 5 МБ.'
        return
      }
      if (status === 400 || status === 404 || status === 409 || status === 503) {
        const message = data?.message
        errorMessage.value =
          (Array.isArray(message) ? message.join(' ') : message) || 'Проверьте данные товара.'
        return
      }
    }
    errorMessage.value = 'Не удалось создать товар. Попробуйте ещё раз.'
  } finally {
    isSubmitting.value = false
  }
}

onMounted(loadCategories)
onUnmounted(() => categoriesRequest.abort())
</script>

<template>
  <p v-if="isLoading" role="status" class="text-muted-foreground">Загружаем категории…</p>
  <div v-else-if="loadFailed" class="grid justify-items-start gap-3">
    <p role="alert" class="text-destructive">Не удалось загрузить категории.</p>
    <Button type="button" variant="outline" @click="loadCategories">Повторить</Button>
  </div>
  <p v-else-if="!categories.length" class="text-muted-foreground">Пока нет доступных категорий.</p>
  <form v-else :aria-busy="isSubmitting" @submit.prevent="submit">
    <fieldset :disabled="isSubmitting" class="grid min-w-0 gap-5">
      <div class="grid gap-2">
        <Label for="product-name">Название</Label>
        <Input id="product-name" v-model="form.name" maxlength="255" required class="h-11" />
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="product-category">Категория</Label>
          <select
            id="product-category"
            v-model="form.categoryId"
            required
            class="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-3"
          >
            <option disabled value="">Выберите категорию</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>
        <div class="grid gap-2">
          <Label for="product-price">Цена</Label>
          <Input
            id="product-price"
            v-model="form.price"
            inputmode="decimal"
            pattern="[0-9]{1,10}([.,][0-9]{1,2})?"
            placeholder="0,00"
            required
            class="h-11"
          />
        </div>
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="product-inventory-prefix">Префикс инвентарного номера</Label>
          <Input
            id="product-inventory-prefix"
            v-model="form.inventoryNumberPrefix"
            aria-describedby="product-inventory-prefix-hint"
            maxlength="95"
            placeholder="SKI"
            required
            class="h-11"
          />
          <p id="product-inventory-prefix-hint" class="text-muted-foreground text-sm">
            Например, префикс SKI даст номера SKI-1, SKI-2 и далее.
          </p>
        </div>
        <div class="grid content-start gap-2">
          <Label for="product-quantity">Количество единиц</Label>
          <Input
            id="product-quantity"
            v-model="form.quantity"
            type="number"
            min="1"
            max="1000"
            step="1"
            required
            class="h-11"
          />
        </div>
      </div>

      <div class="grid gap-2">
        <Label for="product-description">Описание (необязательно)</Label>
        <textarea
          id="product-description"
          v-model="form.description"
          rows="4"
          class="border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full resize-y rounded-md border px-3 py-2 shadow-xs outline-none focus-visible:ring-3"
        />
      </div>

      <div class="grid gap-2">
        <Label for="product-photo">Фотография (необязательно)</Label>
        <input
          id="product-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby="product-photo-hint"
          class="border-input file:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border text-sm shadow-xs outline-none file:mr-3 file:border-0 file:px-3 file:py-3 file:font-medium focus-visible:ring-3"
          @change="selectPhoto"
        />
        <p id="product-photo-hint" class="text-muted-foreground text-sm">
          JPEG, PNG или WebP до 5 МБ.
        </p>
      </div>

      <p v-if="errorMessage" role="alert" class="text-destructive text-sm">{{ errorMessage }}</p>
      <p v-if="createdName" role="status" class="text-sm">Товар «{{ createdName }}» создан.</p>

      <Button type="submit" class="h-11 sm:justify-self-start">
        {{ isSubmitting ? 'Сохраняем…' : 'Создать товар' }}
      </Button>
    </fieldset>
  </form>
</template>
