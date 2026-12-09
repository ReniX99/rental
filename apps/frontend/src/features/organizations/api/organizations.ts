import { api } from '@/shared/api/client'

export interface OrganizationDetails {
  name: string
  description?: string
  address: string
  phone: string
  email: string
}

export async function hasOrganization(accessToken: string, signal: AbortSignal): Promise<boolean> {
  const { data } = await api.get<{ exists: boolean }>('/organizations/me/status', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })
  return data.exists
}

export async function createOrganization(details: OrganizationDetails, accessToken: string) {
  await api.post('/organizations', details, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}
