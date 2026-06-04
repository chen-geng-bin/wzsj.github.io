import type { Category, CategoryCreate, CategoryUpdate, Commodity, CommodityCreate, CommodityUpdate, CommodityListResponse } from '@/types'
import { get, post, put, del } from '@/utils/request'

export async function getCategories(isActive?: boolean): Promise<Category[]> {
  return get<Category[]>('/commodity/category', { is_active: isActive })
}

export async function createCategory(data: CategoryCreate): Promise<Category> {
  return post<Category>('/commodity/category', data)
}

export async function updateCategory(categoryId: number, data: CategoryUpdate): Promise<Category> {
  return put<Category>(`/commodity/category/${categoryId}`, data)
}

export async function deleteCategory(categoryId: number): Promise<{ message: string }> {
  return del<{ message: string }>(`/commodity/category/${categoryId}`)
}

export async function getCommodities(params?: {
  category_id?: number
  keyword?: string
  is_active?: boolean
  is_hot?: boolean
  is_new?: boolean
  page?: number
  page_size?: number
}): Promise<CommodityListResponse> {
  return get<CommodityListResponse>('/commodity', params)
}

export async function getCommodity(commodityId: number): Promise<Commodity> {
  return get<Commodity>(`/commodity/${commodityId}`)
}

export async function createCommodity(data: CommodityCreate): Promise<Commodity> {
  return post<Commodity>('/commodity', data)
}

export async function updateCommodity(commodityId: number, data: CommodityUpdate): Promise<Commodity> {
  return put<Commodity>(`/commodity/${commodityId}`, data)
}

export async function deleteCommodity(commodityId: number): Promise<{ message: string }> {
  return del<{ message: string }>(`/commodity/${commodityId}`)
}