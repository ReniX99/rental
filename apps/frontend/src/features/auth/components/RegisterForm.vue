<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import { isAxiosError } from 'axios'
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { RadioGroup, RadioGroupItem } from '@/shared/ui/radio-group'
import { register } from '../api/register'
import type { RegisterForm } from '../types/register.type'
import PasswordInput from './PasswordInput.vue'

const router = useRouter()
const form = reactive<RegisterForm>({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  role: 'CUSTOMER',
})
const passwordConfirmation = ref('')
const hasValidated = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const invalidPhone = computed(
  () => hasValidated.value && !/^\+[1-9][0-9]{1,14}$/.test(form.phone.trim()),
)
const shortPassword = computed(() => hasValidated.value && [...form.password].length < 6)
const passwordsDoNotMatch = computed(
  () => hasValidated.value && form.password !== passwordConfirmation.value,
)

async function submit() {
  if (isSubmitting.value) return

  errorMessage.value = ''
  hasValidated.value = true
  if (invalidPhone.value || shortPassword.value || passwordsDoNotMatch.value) return

  isSubmitting.value = true

  try {
    await register({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role: form.role,
    })
  } catch (error) {
    const response = isAxiosError<{ message?: string | string[] }>(error)
      ? error.response
      : undefined
    const status = response?.status
    const message = response?.data?.message
    const details = Array.isArray(message) ? message.join(' ') : message

    if (status === 409) {
      errorMessage.value =
        details || 'Этот адрес электронной почты или номер телефона уже используется.'
    } else if (status === 400) {
      errorMessage.value = details || 'Проверьте введённые данные.'
    } else {
      errorMessage.value = 'Не удалось зарегистрироваться. Попробуйте позже.'
    }

    return
  } finally {
    isSubmitting.value = false
  }

  await router.replace({ path: '/login', state: { registrationSucceeded: true } })
}
</script>

<template>
  <form class="mt-8 grid gap-5" :aria-busy="isSubmitting" @submit.prevent="submit">
    <fieldset class="grid min-w-0 gap-2">
      <legend id="register-role-label" class="mb-2 text-sm font-medium">Кто вы</legend>
      <RadioGroup
        v-model="form.role"
        name="role"
        orientation="horizontal"
        aria-labelledby="register-role-label"
        :disabled="isSubmitting"
        class="grid-cols-2 gap-3"
      >
        <Label
          for="register-role-customer"
          class="has-data-[state=checked]:border-primary has-data-[state=checked]:bg-secondary border-border min-h-11 cursor-pointer gap-2 rounded-md border bg-white px-3 py-2"
        >
          <RadioGroupItem id="register-role-customer" value="CUSTOMER" />
          Клиент
        </Label>
        <Label
          for="register-role-organization"
          class="has-data-[state=checked]:border-primary has-data-[state=checked]:bg-secondary border-border min-h-11 cursor-pointer gap-2 rounded-md border bg-white px-3 py-2"
        >
          <RadioGroupItem id="register-role-organization" value="ORGANIZATION_OWNER" />
          Организация
        </Label>
      </RadioGroup>
    </fieldset>

    <div class="grid gap-5 sm:grid-cols-2 sm:gap-4">
      <div class="grid min-w-0 gap-2">
        <Label for="register-first-name">Имя</Label>
        <Input
          id="register-first-name"
          v-model="form.firstName"
          name="firstName"
          required
          :disabled="isSubmitting"
          class="h-12 bg-white px-3.5 text-base"
        />
      </div>
      <div class="grid min-w-0 gap-2">
        <Label for="register-last-name">Фамилия</Label>
        <Input
          id="register-last-name"
          v-model="form.lastName"
          name="lastName"
          required
          :disabled="isSubmitting"
          class="h-12 bg-white px-3.5 text-base"
        />
      </div>
    </div>

    <div class="grid gap-2">
      <Label for="register-email">Электронная почта</Label>
      <Input
        id="register-email"
        v-model="form.email"
        name="email"
        type="email"
        placeholder="name@example.com"
        required
        :disabled="isSubmitting"
        class="h-12 bg-white px-3.5 text-base"
      />
    </div>

    <div class="grid gap-2">
      <Label for="register-phone">Телефон</Label>
      <Input
        id="register-phone"
        v-model="form.phone"
        name="phone"
        type="tel"
        placeholder="+79991234567"
        aria-required="true"
        :aria-invalid="invalidPhone"
        :aria-describedby="invalidPhone ? 'register-phone-error' : undefined"
        :disabled="isSubmitting"
        class="h-12 bg-white px-3.5 text-base"
      />
      <p
        v-if="invalidPhone"
        id="register-phone-error"
        role="alert"
        class="text-destructive text-sm"
      >
        Введите номер с кодом страны без пробелов и дефисов, например +79991234567.
      </p>
    </div>

    <div class="grid gap-2">
      <Label for="register-password">Пароль</Label>
      <PasswordInput
        id="register-password"
        v-model="form.password"
        name="password"
        placeholder="Не менее 6 символов"
        aria-required="true"
        :aria-invalid="shortPassword"
        :aria-describedby="shortPassword ? 'register-password-error' : undefined"
        :disabled="isSubmitting"
      />
      <p
        v-if="shortPassword"
        id="register-password-error"
        role="alert"
        class="text-destructive text-sm"
      >
        Пароль должен содержать не менее 6 символов.
      </p>
    </div>

    <div class="grid gap-2">
      <Label for="register-password-confirmation">Подтвердите пароль</Label>
      <PasswordInput
        id="register-password-confirmation"
        v-model="passwordConfirmation"
        name="passwordConfirmation"
        autocomplete="new-password"
        visibility-label="подтверждение пароля"
        aria-required="true"
        :aria-invalid="passwordsDoNotMatch"
        :aria-describedby="passwordsDoNotMatch ? 'register-password-confirmation-error' : undefined"
        :disabled="isSubmitting"
      />
      <p
        v-if="passwordsDoNotMatch"
        id="register-password-confirmation-error"
        role="alert"
        class="text-destructive text-sm"
      >
        Пароли не совпадают.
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
      {{ isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться' }}
      <ArrowRight aria-hidden="true" />
    </Button>
  </form>

  <div class="border-border mt-7 grid gap-3 border-t pt-6">
    <p class="text-muted-foreground text-center text-sm">Уже есть аккаунт?</p>
    <Button as-child variant="outline" class="h-11 bg-transparent text-sm font-semibold">
      <RouterLink to="/login">
        <ArrowLeft aria-hidden="true" />
        Войти в аккаунт
      </RouterLink>
    </Button>
  </div>
</template>
