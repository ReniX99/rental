<script setup lang="ts">
import AuthLayout from '@/features/auth/components/AuthLayout.vue'
import RegisterForm from '@/features/auth/components/RegisterForm.vue'

defineOptions({ name: 'RegisterPage' })
</script>

<template>
  <AuthLayout>
    <h1 class="text-[clamp(2.15rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.045em]">
      Регистрация
    </h1>
    <RegisterForm />
  </AuthLayout>
</template>
