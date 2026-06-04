import type { Order, OrderListResponse, OrderStatusUpdate } from '@/types'
import { get, post, put } from '@/utils/request'

export async function getOrders(params: {
  user_id: number
  status?: number
  page?: number
  page_size?: number
}): Promise<OrderListResponse> {
  return get<OrderListResponse>('/order', params)
}

export async function getOrder(orderId: number, userId: number): Promise<Order> {
  return get<Order>(`/order/${orderId}`, { user_id: userId })
}

export async function updateOrderStatus(orderId: number, userId: number, data: OrderStatusUpdate): Promise<Order> {
  return put<Order>(`/order/${orderId}/status`, data, { user_id: userId })
}

export async function cancelOrder(orderId: number, userId: number): Promise<Order> {
  return post<Order>(`/order/${orderId}/cancel`, null, { user_id: userId })
}