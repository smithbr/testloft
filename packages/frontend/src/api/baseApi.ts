import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/',
    credentials: 'include',
  }),
  tagTypes: ['Auth', 'Repos', 'Suites', 'TestCases', 'Runs', 'Analytics'],
  endpoints: () => ({}),
})
