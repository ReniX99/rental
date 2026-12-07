<script setup lang="ts">
import { ArrowRight, Eye, EyeOff } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { login } from '../api/login'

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
    await login({ email: email.value.trim(), password: password.value })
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
  } finally {
    isSubmitting.value = false
  }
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
      <div class="relative">
        <Input
          id="password"
          v-model="password"
          name="password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Введите пароль"
          aria-required="true"
          :aria-invalid="isPasswordTooShort"
          :aria-describedby="isPasswordTooShort ? 'password-error' : undefined"
          :disabled="isSubmitting"
          class="password-input h-12 bg-white px-3.5 pr-12 text-base"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          class="text-muted-foreground absolute inset-y-0 right-1 my-auto size-9 rounded-md"
          aria-controls="password"
          :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
          :disabled="isSubmitting"
          @click="showPassword = !showPassword"
        >
          <EyeOff v-if="showPassword" aria-hidden="true" />
          <Eye v-else aria-hidden="true" />
        </Button>
      </div>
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

<style scoped>
.password-input::-ms-reveal {
  display: none;
}
</style>
