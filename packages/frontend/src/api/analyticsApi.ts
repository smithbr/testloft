import { baseApi } from './baseApi'
import { FlakyTest, TrendPoint } from '@testloft/shared'

interface TestHistoryEntry {
  runId: string
  startedAt: string
  status: string
  durationMs?: number
  notes?: string
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFlakiness: builder.query<FlakyTest[], { suite?: string; limit?: number } | void>({
      query: (params) => {
        const p = params ?? {}
        const qs = new URLSearchParams()
        if (p.suite) qs.set('suite', p.suite)
        if (p.limit) qs.set('limit', String(p.limit))
        const q = qs.toString()
        return `/api/analytics/flakiness${q ? `?${q}` : ''}`
      },
      providesTags: ['Analytics'],
    }),
    getTrends: builder.query<TrendPoint[], { suite?: string; limit?: number } | void>({
      query: (params) => {
        const p = params ?? {}
        const qs = new URLSearchParams()
        if (p.suite) qs.set('suite', p.suite)
        if (p.limit) qs.set('limit', String(p.limit))
        const q = qs.toString()
        return `/api/analytics/trends${q ? `?${q}` : ''}`
      },
      providesTags: ['Analytics'],
    }),
    getTestHistory: builder.query<TestHistoryEntry[], { id: string; limit?: number }>({
      query: ({ id, limit }) => {
        const qs = limit ? `?limit=${limit}` : ''
        return `/api/analytics/test/${encodeURIComponent(id)}${qs}`
      },
      providesTags: ['Analytics'],
    }),
  }),
})

export const { useGetFlakinessQuery, useGetTrendsQuery, useGetTestHistoryQuery } = analyticsApi
