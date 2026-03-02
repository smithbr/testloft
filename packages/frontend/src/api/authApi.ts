import { baseApi } from './baseApi'
import { UserInfo, RepoConfig } from '@testloft/shared'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<UserInfo, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    logout: builder.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      invalidatesTags: ['Auth'],
    }),
    saveRepo: builder.mutation<{ ok: boolean; repoConfig: RepoConfig }, RepoConfig>({
      query: (body) => ({ url: '/auth/repo', method: 'POST', body }),
      invalidatesTags: ['Auth', 'Suites', 'TestCases'],
    }),
  }),
})

export const { useGetMeQuery, useLogoutMutation, useSaveRepoMutation } = authApi
