<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import AuthLayout from '@/features/auth/components/AuthLayout.vue'
import { Button } from '@/shared/ui/button'

defineOptions({ name: 'RegisterPage' })
</script>

<template>
  <AuthLayout>
    <h1 class="text-[clamp(2.15rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.045em]">
      Регистрация
    </h1>
    <p class="text-muted-foreground mt-4">Регистрация пока недоступна.</p>
    <Button as-child variant="outline" class="mt-8 h-11 w-fit bg-transparent">
      <RouterLink to="/login">
        <ArrowLeft aria-hidden="true" />
        Вернуться ко входу
      </RouterLink>
    </Button>
  </AuthLayout>
</template>
