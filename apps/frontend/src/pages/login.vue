<script setup lang="ts">
import AuthLayout from '@/features/auth/components/AuthLayout.vue'
import LoginForm from '@/features/auth/components/LoginForm.vue'

defineOptions({ name: 'LoginPage' })
</script>

<template>
  <AuthLayout>
    <h1 class="text-[clamp(2.15rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.045em]">
      Вход в аккаунт
    </h1>
    <LoginForm />
  </AuthLayout>
</template>
