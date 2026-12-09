<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useAuthStore } from '@/stores/auth.store'
import { createOrganization } from '../api/organizations'

const auth = useAuthStore()
const router = useRouter()
const form = reactive({ name: '', description: '', address: '', phone: '', email: '' })
const isSubmitting = ref(false)
const errorMessage = ref('')

async function submit() {
  const token = auth.accessToken
  if (isSubmitting.value || !token) return

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await createOrganization(
      {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        address: form.address.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      },
      token,
    )
    await router.replace('/')
  } catch (error) {
    if (isAxiosError<{ message?: string | string[] }>(error)) {
      const { status, data } = error.response ?? {}
      if (status === 401 || status === 403) {
        auth.clearSession()
        await router.replace('/login')
        return
      }

      if (status === 400 || status === 409) {
        const message = data?.message
        errorMessage.value =
          (Array.isArray(message) ? message.join(' ') : message) || 'Проверьте данные организации.'
        return
      }
    }

    errorMessage.value = 'Не удалось сохранить организацию. Попробуйте ещё раз.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form :aria-busy="isSubmitting" @submit.prevent="submit">
    <fieldset :disabled="isSubmitting" class="grid min-w-0 gap-5">
      <div class="grid gap-2">
        <Label for="organization-name">Название</Label>
        <Input
          id="organization-name"
          v-model="form.name"
          autocomplete="organization"
          maxlength="255"
          required
          class="h-11"
        />
      </div>

      <div class="grid gap-2">
        <Label for="organization-address">Адрес</Label>
        <Input
          id="organization-address"
          v-model="form.address"
          autocomplete="street-address"
          maxlength="500"
          required
          class="h-11"
        />
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="organization-phone">Телефон</Label>
          <Input
            id="organization-phone"
            v-model="form.phone"
            type="tel"
            autocomplete="tel"
            placeholder="+79991234567"
            pattern="\+[1-9][0-9]{1,14}"
            required
            class="h-11"
          />
        </div>
        <div class="grid gap-2">
          <Label for="organization-email">Электронная почта</Label>
          <Input
            id="organization-email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            maxlength="255"
            required
            class="h-11"
          />
        </div>
      </div>

      <div class="grid gap-2">
        <Label for="organization-description"
          >Описание <span class="text-muted-foreground font-normal">(необязательно)</span></Label
        >
        <textarea
          id="organization-description"
          v-model="form.description"
          rows="4"
          class="border-input focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full resize-y rounded-md border px-3 py-2 shadow-xs outline-none focus-visible:ring-3"
        />
      </div>

      <p v-if="errorMessage" role="alert" class="text-destructive text-sm">{{ errorMessage }}</p>

      <Button type="submit" class="h-11 justify-between sm:justify-self-start">
        {{ isSubmitting ? 'Сохраняем…' : 'Создать организацию' }}
        <ArrowRight aria-hidden="true" />
      </Button>
    </fieldset>
  </form>
</template>
