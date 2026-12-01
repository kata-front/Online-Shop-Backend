import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type { RootState } from './store'
import type {
  AnalyticsEvent,
  AuthResponse,
  Credentials,
  Notification,
  Order,
  OrderInput,
  Payment,
  Product,
  ProductInput,
} from '../types'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Product', 'Order', 'Notification', 'Payment', 'Event'],
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, Credentials>({
      query: (body) => ({ url: '/api/auth/login', method: 'POST', body }),
    }),
    register: builder.mutation<AuthResponse, Credentials>({
      query: (body) => ({ url: '/api/auth/register', method: 'POST', body }),
    }),

    getProducts: builder.query<Product[], void>({
      query: () => '/api/catalog/products',
      providesTags: ['Product'],
    }),
    getProduct: builder.query<Product, string>({
      query: (id) => `/api/catalog/products/${id}`,
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<Product, ProductInput>({
      query: (body) => ({ url: '/api/catalog/products', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),

    getOrders: builder.query<Order[], void>({
      query: () => '/api/orders',
      providesTags: ['Order'],
    }),
    getOrder: builder.query<Order, string>({
      query: (id) => `/api/orders/${id}`,
      providesTags: ['Order'],
    }),
    createOrder: builder.mutation<Order, OrderInput>({
      query: (body) => ({ url: '/api/orders', method: 'POST', body }),
      invalidatesTags: ['Order', 'Notification', 'Payment', 'Event'],
    }),

    getNotifications: builder.query<Notification[], void>({
      query: () => '/svc/notifications',
      providesTags: ['Notification'],
    }),
    getPayments: builder.query<Payment[], void>({
      query: () => '/svc/payments',
      providesTags: ['Payment'],
    }),
    getEvents: builder.query<AnalyticsEvent[], number | void>({
      query: (limit) => `/svc/events?limit=${limit ?? 20}`,
      providesTags: ['Event'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
  useGetNotificationsQuery,
  useGetPaymentsQuery,
  useGetEventsQuery,
} = api
