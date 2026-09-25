import { baseApi } from './baseApi'
import { TestRun, RunSummary, TestResult, RunStatus } from '@testloft/shared'

export const runsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listRuns: builder.query<RunSummary[], { suite?: string; limit?: number } | void>({
      query: (params) => {
        const p = params ?? {}
        const qs = new URLSearchParams()
        if (p.suite) qs.set('suite', p.suite)
        if (p.limit) qs.set('limit', String(p.limit))
        const q = qs.toString()
        return `/api/runs${q ? `?${q}` : ''}`
      },
      providesTags: ['Runs'],
    }),
    getRun: builder.query<TestRun, string>({
      query: (id) => `/api/runs/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Runs', id }],
    }),
    createRun: builder.mutation<TestRun, { label: string; suites: string[] }>({
      query: (body) => ({ url: '/api/runs', method: 'POST', body }),
      invalidatesTags: ['Runs'],
    }),
    appendResult: builder.mutation<TestRun, { id: string; result: TestResult }>({
      query: ({ id, result }) => ({ url: `/api/runs/${id}/results`, method: 'PATCH', body: result }),
      invalidatesTags: (_result, _err, { id }) => [{ type: 'Runs', id }],
    }),
    updateRunStatus: builder.mutation<TestRun, { id: string; status: RunStatus }>({
      query: ({ id, status }) => ({ url: `/api/runs/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: (_result, _err, { id }) => ['Runs', { type: 'Runs', id }],
    }),
  }),
})

export const {
  useListRunsQuery,
  useGetRunQuery,
  useCreateRunMutation,
  useAppendResultMutation,
  useUpdateRunStatusMutation,
} = runsApi
