<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{ id: string; disabled?: boolean; visibilityLabel?: string }>(), {
  visibilityLabel: 'пароль',
})

const password = defineModel<string>({ required: true })
const visible = defineModel<boolean>('visible', { default: false })
</script>

<template>
  <div class="relative">
    <Input
      v-bind="$attrs"
      :id="id"
      v-model="password"
      :type="visible ? 'text' : 'password'"
      :disabled="disabled"
      class="password-input h-12 bg-white px-3.5 pr-12 text-base"
    />
    <Button
      type="button"
      variant="ghost"
      size="icon"
      class="text-muted-foreground absolute inset-y-0 right-1 my-auto size-9 rounded-md"
      :aria-controls="id"
      :aria-label="`${visible ? 'Скрыть' : 'Показать'} ${visibilityLabel}`"
      :disabled="disabled"
      @click="visible = !visible"
    >
      <EyeOff v-if="visible" aria-hidden="true" />
      <Eye v-else aria-hidden="true" />
    </Button>
  </div>
</template>

<style scoped>
.password-input::-ms-reveal {
  display: none;
}
</style>
