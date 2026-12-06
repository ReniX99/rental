<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/shared/api/client'

defineOptions({ name: 'HomePage' })

const message = ref<string | null>(null)
const loadFailed = ref(false)

onMounted(async () => {
  try {
    const { data } = await api.get<string>('/', { responseType: 'text' })
    message.value = data
  } catch {
    loadFailed.value = true
  }
})
</script>

<template>
  <h1 v-if="message !== null">{{ message }}</h1>
  <p v-else-if="loadFailed" role="alert">Не удалось загрузить сообщение.</p>
  <p v-else role="status">Загрузка сообщения…</p>
</template>
