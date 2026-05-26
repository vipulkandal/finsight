import { baseApi } from './baseApi'

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMonthlySummary: builder.query<
      { status: string; data: { income: number; expense: number; net: number } },
      { year?: number; month?: number }
    >({
      query: (params) => ({ url: '/analytics/summary', params }),
      providesTags: ['Analytics'],
    }),
    getMonthlyTrend: builder.query<
      { status: string; data: { month: string; income: number; expense: number }[] },
      void
    >({
      query: () => '/analytics/monthly',
      providesTags: ['Analytics'],
    }),
    getCategoryBreakdown: builder.query<
      { status: string; data: { category: string; total: number; count: number }[] },
      { startDate?: string; endDate?: string }
    >({
      query: (params) => ({ url: '/analytics/by-category', params }),
      providesTags: ['Analytics'],
    }),
    getAnomalies: builder.query<
      { status: string; data: { category: string; currentMonth: number; avgLast3Months: number; percentageIncrease: number }[] },
      void
    >({
      query: () => '/analytics/anomalies',
      providesTags: ['Analytics'],
    }),
  }),
})

export const {
  useGetMonthlySummaryQuery,
  useGetMonthlyTrendQuery,
  useGetCategoryBreakdownQuery,
  useGetAnomaliesQuery,
} = analyticsApi
