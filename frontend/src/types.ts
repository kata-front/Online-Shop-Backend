export interface User {
  id: string
  email: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Credentials {
  email: string
  password: string
}

export interface Product {
  id: string
  name: string
  price: number
  description: string
}

export interface ProductInput {
  name: string
  price: number
  description: string
}

export interface OrderItem {
  order_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  status: string
  user_id: string
  total_amount: number
  created_at: string
  items: OrderItem[]
}

export interface OrderInput {
  items: Array<{ product_id: string; quantity: number }>
}

export interface Notification {
  id: string
  order_id: string
  user_id: string
  status: string
  created_at: string
}

export interface Payment {
  id: string
  order_id: string
  user_id: string
  status: string
  amount: number
  created_at: string
}

export interface AnalyticsEvent {
  event_id: string
  created_at: string
  payment_id: string
  order_id: string
  status: string
  amount: string
  user_id: string
}
