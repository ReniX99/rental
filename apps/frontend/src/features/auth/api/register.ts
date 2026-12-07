import { api } from '@/shared/api/client'
import type { RegisterForm } from '../types/register.type'

export async function register(form: RegisterForm): Promise<void> {
  await api.post('/auth/register', form)
}
