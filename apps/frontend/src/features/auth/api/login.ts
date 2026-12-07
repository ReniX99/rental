import { api } from '@/shared/api/client'
import type { LoginForm, LoginResponse } from '../types/login.type'

export async function login(credentials: LoginForm): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', credentials)
  return data
}
