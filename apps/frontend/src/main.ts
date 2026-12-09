import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import App from './App.vue'
import router from './router'
import { configureApiAuth } from '@/shared/api/client'
import { useAuthStore } from '@/stores/auth.store'

const app = createApp(App)
const pinia = createPinia().use(piniaPluginPersistedstate)

app.use(pinia)
configureApiAuth(useAuthStore(pinia), router)
app.use(router)

app.mount('#app')
