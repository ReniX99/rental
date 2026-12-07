<script setup lang="ts">
import { CircleCheck } from '@lucide/vue'
import { useRouter } from 'vue-router'
import AuthLayout from '@/features/auth/components/AuthLayout.vue'
import LoginForm from '@/features/auth/components/LoginForm.vue'

defineOptions({ name: 'LoginPage' })

const registrationSucceeded = useRouter().options.history.state.registrationSucceeded === true
</script>

<template>
  <AuthLayout>
    <h1 class="text-[clamp(2.15rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.045em]">
      Вход в аккаунт
    </h1>
    <p
      v-if="registrationSucceeded"
      role="status"
      class="text-primary mt-5 flex items-center gap-2.5 rounded-md border border-[#c6decc] bg-[#e8f4eb] px-3.5 py-3 text-sm font-medium"
    >
      <CircleCheck aria-hidden="true" class="size-5 shrink-0" />
      Регистрация прошла успешно. Войдите в аккаунт.
    </p>
    <LoginForm />
  </AuthLayout>
</template>
