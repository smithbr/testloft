import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import authReducer, { setUser } from '../store/authSlice'
import uiReducer from '../store/uiSlice'
import { baseApi } from '../api/baseApi'
import { UserInfo } from '@testloft/shared'

// Mock matchMedia (jsdom doesn't implement it)
const mockMatchMedia = vi.fn()
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: mockMatchMedia,
})

function makeMatchMedia(matches: boolean) {
  return vi.fn().mockImplementation(() => ({
    matches,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

// Mock API module so AuthInit doesn't make real HTTP calls
vi.mock('../api/authApi', () => ({
  useGetMeQuery: vi.fn(),
  authApi: {
    reducerPath: 'api',
    reducer: (s = {}) => s,
    middleware: () => (next: any) => (action: any) => next(action),
    endpoints: {},
  },
}))

// Mock heavy page components to keep rendering fast
vi.mock('../pages/LoginPage', () => ({ LoginPage: () => <div>Login Page</div> }))
vi.mock('../pages/DashboardPage', () => ({ DashboardPage: () => <div>Dashboard Page</div> }))
vi.mock('../pages/SetupPage', () => ({ SetupPage: () => <div>Setup Page</div> }))
vi.mock('../pages/SuitePage', () => ({ SuitePage: () => <div>Suite Page</div> }))
vi.mock('../pages/TestCaseNewPage', () => ({ TestCaseNewPage: () => <div>New TC</div> }))
vi.mock('../pages/TestCaseDetailPage', () => ({ TestCaseDetailPage: () => <div>TC Detail</div> }))
vi.mock('../pages/TestCaseEditPage', () => ({ TestCaseEditPage: () => <div>TC Edit</div> }))
vi.mock('../components/layout/AppShell', () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

function createTestStore(preloadedState?: any) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
      ui: uiReducer,
    },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
    preloadedState,
  })
}

async function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  const { App } = await import('../App')
  const store = createTestStore()
  return render(
    <Provider store={store}>
      <App />
    </Provider>,
  )
}

async function renderAppAuthenticated(path = '/', repoConfig?: any) {
  window.history.pushState({}, '', path)
  const { App } = await import('../App')
  const user: UserInfo = {
    userId: 'u1',
    provider: 'github',
    username: 'alice',
    repoConfig,
  }
  const store = createTestStore()
  store.dispatch(setUser(user))
  const { useGetMeQuery } = await import('../api/authApi')
  vi.mocked(useGetMeQuery).mockReturnValue({
    data: user,
    isLoading: false,
    isError: false,
  } as any)
  return render(
    <Provider store={store}>
      <App />
    </Provider>,
  )
}

describe('App routing', () => {
  beforeEach(async () => {
    vi.resetModules()
    window.matchMedia = makeMatchMedia(false)
    const { useGetMeQuery } = await import('../api/authApi')
    vi.mocked(useGetMeQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as any)
  })

  it('unauthenticated user navigating to /dashboard → redirected to /login', async () => {
    await renderApp('/dashboard')
    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  it('authenticated user without repoConfig navigating to /dashboard → redirected to /setup', async () => {
    await renderAppAuthenticated('/dashboard', undefined)
    await waitFor(() => {
      expect(screen.getByText('Setup Page')).toBeInTheDocument()
    })
  })

  it('authenticated user with repoConfig navigating to /dashboard → renders dashboard', async () => {
    const repoConfig = { owner: 'o', repo: 'r', branch: 'main' }
    await renderAppAuthenticated('/dashboard', repoConfig)
    await waitFor(() => {
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
    })
  })

  it('prefers-color-scheme: dark → darkTheme applied (no crash)', async () => {
    window.matchMedia = makeMatchMedia(true)
    await renderApp('/login')
    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  it('prefers-color-scheme: light → lightTheme applied (no crash)', async () => {
    window.matchMedia = makeMatchMedia(false)
    await renderApp('/login')
    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })
})
