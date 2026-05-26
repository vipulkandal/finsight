import { baseApi } from './baseApi'

export interface Budget {
  id: string
  category: string
  monthlyLimit: number
  month: string
}

export interface BudgetUtilization {
  id: string
  category: string
  monthlyLimit: number
  spent: number
  percentage: number
}

export const budgetApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBudgets: builder.query<{ status: string; data: Budget[] }, { month?: string }>({
      query: (params) => ({ url: '/budgets', params }),
      providesTags: ['Budget'],
    }),
    getBudgetUtilization: builder.query<
      { status: string; data: BudgetUtilization[] },
      { month?: string }
    >({
      query: (params) => ({ url: '/budgets/utilization', params }),
      providesTags: ['Budget'],
    }),
    setBudget: builder.mutation<{ status: string; data: Budget }, { category: string; month: string; monthlyLimit: number }>({
      query: (body) => ({ url: '/budgets', method: 'POST', body }),
      invalidatesTags: ['Budget'],
    }),
    deleteBudget: builder.mutation<void, string>({
      query: (id) => ({ url: `/budgets/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Budget'],
    }),
  }),
})

export const {
  useGetBudgetsQuery,
  useGetBudgetUtilizationQuery,
  useSetBudgetMutation,
  useDeleteBudgetMutation,
} = budgetApi
