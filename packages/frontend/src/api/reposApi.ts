import { baseApi } from './baseApi'
import { Repo } from '@testloft/shared'

export const reposApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listRepos: builder.query<Repo[], void>({
      query: () => '/api/repos',
      providesTags: ['Repos'],
    }),
  }),
})

export const { useListReposQuery } = reposApi
