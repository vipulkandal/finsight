import { baseApi } from './baseApi'

export interface Transaction {
  id: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  category: string
  date: string
  merchant?: string
  notes?: string
  tags: string[]
}

interface TransactionListResponse {
  status: string
  data: { items: Transaction[]; nextCursor: string | null; hasNextPage: boolean }
}

interface TransactionResponse {
  status: string
  data: Transaction
}

interface TransactionFilters {
  type?: string
  category?: string
  startDate?: string
  endDate?: string
  cursor?: string
  limit?: number
}

export const transactionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTransactions: builder.query<TransactionListResponse, TransactionFilters>({
      query: (params) => ({ url: '/transactions', params }),
      providesTags: ['Transaction'],
    }),
    getTransactionById: builder.query<TransactionResponse, string>({
      query: (id) => `/transactions/${id}`,
      providesTags: ['Transaction'],
    }),
    createTransaction: builder.mutation<TransactionResponse, Partial<Transaction>>({
      query: (body) => ({ url: '/transactions', method: 'POST', body }),
      invalidatesTags: ['Transaction', 'Analytics'],
    }),
    updateTransaction: builder.mutation<TransactionResponse, { id: string } & Partial<Transaction>>({
      query: ({ id, ...body }) => ({ url: `/transactions/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Transaction', 'Analytics'],
    }),
    deleteTransaction: builder.mutation<void, string>({
      query: (id) => ({ url: `/transactions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Transaction', 'Analytics'],
    }),
  }),
})

export const {
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionApi
