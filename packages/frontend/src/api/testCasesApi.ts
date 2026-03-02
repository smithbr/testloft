import { baseApi } from './baseApi'
import { TestCase, CreateTestCaseInput, UpdateTestCaseInput } from '@testloft/shared'

export const testCasesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTestCases: builder.query<TestCase[], string>({
      query: (suite) => `/api/test-cases?suite=${encodeURIComponent(suite)}`,
      providesTags: (result, _err, suite) =>
        result
          ? [
              ...result.map(({ filePath }) => ({ type: 'TestCases' as const, id: filePath })),
              { type: 'TestCases', id: `LIST-${suite}` },
            ]
          : [{ type: 'TestCases', id: `LIST-${suite}` }],
    }),
    getTestCase: builder.query<TestCase, string>({
      query: (filePath) => `/api/test-cases/${encodeURIComponent(filePath)}`,
      providesTags: (_result, _err, filePath) => [{ type: 'TestCases', id: filePath }],
    }),
    createTestCase: builder.mutation<
      TestCase,
      CreateTestCaseInput & { suite: string }
    >({
      query: (body) => ({ url: '/api/test-cases', method: 'POST', body }),
      invalidatesTags: (_result, _err, { suite }) => [{ type: 'TestCases', id: `LIST-${suite}` }],
    }),
    updateTestCase: builder.mutation<
      TestCase,
      { filePath: string; sha: string; suite: string } & UpdateTestCaseInput
    >({
      query: ({ filePath, sha, suite: _suite, ...input }) => ({
        url: `/api/test-cases/${encodeURIComponent(filePath)}`,
        method: 'PUT',
        body: { ...input, _sha: sha },
      }),
      invalidatesTags: (_result, _err, { filePath, suite }) => [
        { type: 'TestCases', id: filePath },
        { type: 'TestCases', id: `LIST-${suite}` },
      ],
    }),
    deleteTestCase: builder.mutation<
      { ok: boolean },
      { filePath: string; sha: string; title: string; suite: string }
    >({
      query: ({ filePath, sha, title }) => ({
        url: `/api/test-cases/${encodeURIComponent(filePath)}`,
        method: 'DELETE',
        body: { _sha: sha, title },
      }),
      invalidatesTags: (_result, _err, { filePath, suite }) => [
        { type: 'TestCases', id: filePath },
        { type: 'TestCases', id: `LIST-${suite}` },
      ],
    }),
  }),
})

export const {
  useListTestCasesQuery,
  useGetTestCaseQuery,
  useCreateTestCaseMutation,
  useUpdateTestCaseMutation,
  useDeleteTestCaseMutation,
} = testCasesApi
