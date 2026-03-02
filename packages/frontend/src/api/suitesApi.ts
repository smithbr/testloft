import { baseApi } from './baseApi'
import { Suite } from '@testloft/shared'

export const suitesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listSuites: builder.query<Suite[], void>({
      query: () => '/api/suites',
      providesTags: ['Suites'],
    }),
    createSuite: builder.mutation<Suite, { name: string }>({
      query: (body) => ({ url: '/api/suites', method: 'POST', body }),
      invalidatesTags: ['Suites'],
    }),
    deleteSuite: builder.mutation<{ ok: boolean }, string>({
      query: (name) => ({ url: `/api/suites/${name}`, method: 'DELETE' }),
      invalidatesTags: ['Suites'],
    }),
  }),
})

export const { useListSuitesQuery, useCreateSuiteMutation, useDeleteSuiteMutation } = suitesApi
