import { api } from '@/shared/api/client'

export interface OrganizationDetails {
  name: string
  description?: string
  address: string
  phone: string
  email: string
}

export async function hasOrganization(signal: AbortSignal): Promise<boolean> {
  const { data } = await api.get<{ exists: boolean }>('/organizations/me/status', { signal })
  return data.exists
}

export async function createOrganization(details: OrganizationDetails) {
  await api.post('/organizations', details)
}
