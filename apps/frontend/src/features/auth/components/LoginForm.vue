<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useAuthStore } from '@/stores/auth.store'
import { login } from '../api/login'
import PasswordInput from './PasswordInput.vue'

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const hasValidatedPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const isPasswordTooShort = computed(
  () => hasValidatedPassword.value && [...password.value].length < 6,
)

async function submit() {
  if (isSubmitting.value) return

  errorMessage.value = ''
  hasValidatedPassword.value = true
  if (isPasswordTooShort.value) return

  isSubmitting.value = true

  try {
    auth.setSession(await login({ email: email.value.trim(), password: password.value }))
    hasValidatedPassword.value = false
    password.value = ''
    showPassword.value = false
    console.log('Вход выполнен успешно')
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined

    if (status === 401) {
      errorMessage.value = 'Неверный логин или пароль'
    } else if (status === 400) {
      errorMessage.value = 'Некорректный адрес или пароль'
    } else {
      errorMessage.value = 'Не удалось войти. Попробуйте позже.'
    }

    return
  } finally {
    isSubmitting.value = false
  }

  await router.push('/')
}
</script>

<template>
  <form class="mt-8 grid gap-5" :aria-busy="isSubmitting" @submit.prevent="submit">
    <div class="grid gap-2">
      <Label for="email">Электронная почта</Label>
      <Input
        id="email"
        v-model="email"
        name="email"
        type="email"
        placeholder="name@example.com"
        required
        :disabled="isSubmitting"
        class="h-12 bg-white px-3.5 text-base"
      />
    </div>

    <div class="grid gap-2">
      <Label for="password">Пароль</Label>
      <PasswordInput
        id="password"
        v-model="password"
        v-model:visible="showPassword"
        name="password"
        placeholder="Введите пароль"
        aria-required="true"
        :aria-invalid="isPasswordTooShort"
        :aria-describedby="isPasswordTooShort ? 'password-error' : undefined"
        :disabled="isSubmitting"
      />
      <p
        v-if="isPasswordTooShort"
        id="password-error"
        role="alert"
        class="text-destructive text-sm"
      >
        Пароль должен содержать не менее 6 символов.
      </p>
    </div>

    <p
      v-if="errorMessage"
      role="alert"
      class="text-destructive rounded-md border border-[#eacdc8] bg-[#fdf0ed] px-3.5 py-3 text-sm"
    >
      {{ errorMessage }}
    </p>

    <Button
      type="submit"
      :disabled="isSubmitting"
      class="mt-1 h-12 w-full justify-between px-4 text-base font-semibold"
    >
      {{ isSubmitting ? 'Входим…' : 'Войти' }}
      <ArrowRight aria-hidden="true" />
    </Button>
  </form>

  <div class="border-border mt-7 grid gap-3 border-t pt-6">
    <p class="text-muted-foreground text-center text-sm">Нет аккаунта?</p>
    <Button as-child variant="outline" class="h-11 bg-transparent text-sm font-semibold">
      <RouterLink to="/register">Зарегистрироваться</RouterLink>
    </Button>
  </div>
</template>
