import { api } from '@/shared/api/client'

export interface ProductCategory {
  id: string
  name: string
}

export interface ProductListItem {
  id: string
  categoryId: string
  name: string
  price: string
  quantity: number
  imageUrl: string | null
  isActive: boolean
}

export interface InventoryItem {
  id: string
  inventoryNumber: string
  serialNumber: string | null
  status: 'ACTIVE' | 'RETIRED'
  createdAt: string
}

export interface InventorySerialNumberUpdate {
  id: string
  serialNumber: string
}

export interface ProductDetails extends ProductListItem {
  description: string | null
  inventoryItems: InventoryItem[]
}

interface NewProduct {
  categoryId: string
  name: string
  description: string
  price: string
  inventoryNumberPrefix: string
  quantity: string | number
  photo: File | null
}

export async function getProducts(signal: AbortSignal) {
  const { data } = await api.get<ProductListItem[]>('/products', { signal })
  return data
}

export async function getProduct(id: string, signal: AbortSignal) {
  const { data } = await api.get<ProductDetails>(`/products/${encodeURIComponent(id)}`, { signal })
  return data
}

export async function updateInventorySerialNumbers(
  updates: InventorySerialNumberUpdate[],
  signal: AbortSignal,
) {
  await api.patch('/products/inventory-items/serial-numbers', updates, { signal })
}

export async function getProductCategories(signal: AbortSignal) {
  const { data } = await api.get<ProductCategory[]>('/categories', { signal })
  return data
}

export async function createProduct(details: NewProduct) {
  const body = new FormData()
  const description = details.description.trim()
  body.set('categoryId', details.categoryId)
  body.set('name', details.name.trim())
  body.set('price', details.price.trim().replace(',', '.'))
  body.set('inventoryNumberPrefix', details.inventoryNumberPrefix.trim())
  body.set('quantity', String(details.quantity))
  if (description) body.set('description', description)
  if (details.photo) body.set('photo', details.photo)

  const { data } = await api.post<ProductListItem>('/products', body)
  return data
}
