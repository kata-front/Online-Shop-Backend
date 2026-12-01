import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { Product } from '../../types'

export interface CartLine {
  productId: string
  name: string
  price: number
  quantity: number
}

interface CartState {
  lines: CartLine[]
}

const initialState: CartState = { lines: [] }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Product>) {
      const product = action.payload
      const existing = state.lines.find((line) => line.productId === product.id)
      if (existing) {
        existing.quantity += 1
      } else {
        state.lines.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        })
      }
    },
    increment(state, action: PayloadAction<string>) {
      const line = state.lines.find((item) => item.productId === action.payload)
      if (line) line.quantity += 1
    },
    decrement(state, action: PayloadAction<string>) {
      const line = state.lines.find((item) => item.productId === action.payload)
      if (!line) return
      line.quantity -= 1
      if (line.quantity <= 0) {
        state.lines = state.lines.filter((item) => item.productId !== action.payload)
      }
    },
    removeLine(state, action: PayloadAction<string>) {
      state.lines = state.lines.filter((item) => item.productId !== action.payload)
    },
    clearCart(state) {
      state.lines = []
    },
  },
})

export const { addToCart, increment, decrement, removeLine, clearCart } =
  cartSlice.actions
export default cartSlice.reducer
