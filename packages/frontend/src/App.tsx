import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { useDispatch, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import { appTheme } from './theme/theme'
import { GlobalStyles } from './theme/GlobalStyles'
import { RootState } from './store'
import { setUser, clearUser } from './store/authSlice'
import { useGetMeQuery } from './api/authApi'
import { AppShell } from './components/layout/AppShell'
import { LoginPage } from './pages/LoginPage'
import { SetupPage } from './pages/SetupPage'
import { DashboardPage } from './pages/DashboardPage'
import { SuitePage } from './pages/SuitePage'
import { TestCaseNewPage } from './pages/TestCaseNewPage'
import { TestCaseDetailPage } from './pages/TestCaseDetailPage'
import { TestCaseEditPage } from './pages/TestCaseEditPage'
import { RunsPage } from './pages/RunsPage'
import { RunDetailPage } from './pages/RunDetailPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { Spinner, SpinnerWrapper } from './components/ui/Spinner'

function AuthInit({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch()
  const { data: user, isLoading, isError } = useGetMeQuery()

  useEffect(() => {
    if (user) dispatch(setUser(user))
    if (isError) dispatch(clearUser())
  }, [user, isError, dispatch])

  if (isLoading) {
    return (
      <SpinnerWrapper>
        <Spinner size={32} />
      </SpinnerWrapper>
    )
  }

  return <>{children}</>
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth)
  if (isLoading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RepoGuard({ children }: { children: React.ReactNode }) {
  const user = useSelector((state: RootState) => state.auth.user)
  if (!user?.repoConfig) return <Navigate to="/setup" replace />
  return <>{children}</>
}

export function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <GlobalStyles />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: appTheme.colors.bg.elevated,
            color: appTheme.colors.text.primary,
            border: `1px solid ${appTheme.colors.border.default}`,
          },
        }}
      />
      <BrowserRouter>
        <AuthInit>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/setup"
              element={
                <ProtectedRoute>
                  <SetupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <DashboardPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suite/:suiteName"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <SuitePage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suite/:suiteName/new"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <TestCaseNewPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suite/:suiteName/:id"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <TestCaseDetailPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suite/:suiteName/:id/edit"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <TestCaseEditPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/runs"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <RunsPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/runs/:id"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <RunDetailPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <RepoGuard>
                    <AppShell>
                      <AnalyticsPage />
                    </AppShell>
                  </RepoGuard>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthInit>
      </BrowserRouter>
    </ThemeProvider>
  )
}
