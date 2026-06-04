export interface User {
  id: number
  username?: string
  nickname?: string
  avatar?: string
  phone?: string
  email?: string
  is_active: boolean
  created_at: string
}

export interface UserLogin {
  username?: string
  password?: string
  open_id?: string
}

export interface UserRegister {
  username: string
  password: string
  nickname?: string
  phone?: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Category {
  id: number
  name: string
  icon: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface CategoryCreate {
  name: string
  icon: string
  sort_order?: number
  is_active?: boolean
}

export interface CategoryUpdate {
  name?: string
  icon?: string
  sort_order?: number
  is_active?: boolean
}

export interface Commodity {
  id: number
  name: string
  description?: string
  price: number
  original_price?: number
  image?: string
  category_id: number
  sales: number
  stock: number
  is_hot: boolean
  is_new: boolean
  is_active: boolean
  sort_order: number
  specs?: any
  created_at: string
}

export interface CommodityCreate {
  name: string
  description?: string
  price: number
  original_price?: number
  image?: string
  category_id: number
  sales?: number
  stock?: number
  is_hot?: boolean
  is_new?: boolean
  is_active?: boolean
  sort_order?: number
  specs?: any
}

export interface CommodityUpdate {
  name?: string
  description?: string
  price?: number
  original_price?: number
  image?: string
  category_id?: number
  sales?: number
  stock?: number
  is_hot?: boolean
  is_new?: boolean
  is_active?: boolean
  sort_order?: number
  specs?: any
}

export interface CommodityListResponse {
  categories: Category[]
  commodities: Commodity[]
}

export interface OrderCommodity {
  id: number
  order_id: number
  commodity_id: number
  commodity_name: string
  commodity_image?: string
  spec?: string
  price: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: number
  order_id: string
  user_id: number
  status: number
  total_price: number
  discount_price: number
  final_price: number
  payment_method?: string
  payment_status: number
  payment_time?: string
  contact_name: string
  contact_phone: string
  delivery_address: string
  note?: string
  session_id?: string
  created_at: string
  items: OrderCommodity[]
}

export interface OrderListResponse {
  orders: Order[]
  total: number
  page: number
  page_size: number
}

export interface OrderStatusUpdate {
  status: number
}

export interface CartItem {
  id: number
  user_id: number
  commodity_id: number
  commodity_name: string
  commodity_image?: string
  price: number
  quantity: number
  spec?: string
  session_id?: string
  subtotal: number
  created_at: string
}

export interface CartResponse {
  items: CartItem[]
  total_price: number
  total_count: number
}

export interface ApiResponse<T> {
  code?: number
  message?: string
  data?: T
}
// ===== 规格相关类型定义 =====
export interface SpecOption {
  label: string        // 选项名称，如"红色"
  price_adjust: number // 价格调整，如+10
}

export interface SpecCard {
  _key: number        // 用于v-for的key
  nameInput: string   // 输入框原始值，如"颜色:color"
  specName: Record<string, string>  // 解析后的JSON，如{"颜色": "color"}
  options: SpecOption[]
}

export interface CommoditySpec {
  id?: number
  commodity_id?: number
  spec_name: Record<string, string>  // JSON格式，如{"颜色": "color"}
  spec_content: string               // 字符串格式，如"红色:+10,蓝色:+0"
  created_at?: string
  updated_at?: string
}


export const ORDER_STATUS_MAP: Record<number, { text: string; type: string }> = {
  0: { text: '待付款', type: 'warning' },
  1: { text: '已付款', type: 'success' },
  2: { text: '制作中', type: 'primary' },
  3: { text: '已完成', type: 'success' },
  4: { text: '已退款', type: 'danger' },
  5: { text: '退款中', type: 'warning' },
  6: { text: '已取消', type: 'info' },
}

export const PAYMENT_STATUS_MAP: Record<number, { text: string; type: string }> = {
  0: { text: '未支付', type: 'warning' },
  1: { text: '已支付', type: 'success' },
  2: { text: '已退款', type: 'danger' },
}

export function getOrderStatusText(status: number): string {
  return ORDER_STATUS_MAP[status]?.text || '未知'
}

export function getOrderStatusType(status: number): string {
  return ORDER_STATUS_MAP[status]?.type || 'info'
}

export function getPaymentStatusText(status: number): string {
  return PAYMENT_STATUS_MAP[status]?.text || '未知'
}

export function getPaymentStatusType(status: number): string {
  return PAYMENT_STATUS_MAP[status]?.type || 'info'
}