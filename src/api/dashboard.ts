import { get } from '@/utils/request'

export interface DashboardStats {
  totalUsers: number
  totalOrders: number
  totalAmount: number
  averageOrderValue: number
  userGrowth: number
  orderGrowth: number
  amountGrowth: number
  aovGrowth: number
}

export interface TrendData {
  dates: string[]
  values: number[]
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return get<DashboardStats>('/dashboard/stats')
}

export async function getAmountTrend(range: string): Promise<TrendData> {
  return get<TrendData>('/dashboard/amount-trend', { range })
}

export async function getUserTrend(range: string): Promise<TrendData> {
  return get<TrendData>('/dashboard/user-trend', { range })
}

export async function getOrderTrend(range: string): Promise<TrendData> {
  return get<TrendData>('/dashboard/order-trend', { range })
}