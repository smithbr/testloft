import { describe, it, expect } from 'vitest'
import authReducer, { setUser, clearUser, setLoading } from '../../store/authSlice'
import { UserInfo } from '@testloft/shared'

const initialState = { user: null, isAuthenticated: false, isLoading: true }

const testUser: UserInfo = {
  userId: 'u1',
  provider: 'github',
  username: 'alice',
}

describe('authSlice', () => {
  it('has correct initial state', () => {
    expect(authReducer(undefined, { type: '@@init' })).toEqual(initialState)
  })

  it('setUser sets isAuthenticated true, isLoading false, user', () => {
    const state = authReducer(undefined, setUser(testUser))
    expect(state.isAuthenticated).toBe(true)
    expect(state.isLoading).toBe(false)
    expect(state.user).toEqual(testUser)
  })

  it('clearUser resets to unauthenticated state', () => {
    const after = authReducer(
      { user: testUser, isAuthenticated: true, isLoading: false },
      clearUser(),
    )
    expect(after.user).toBeNull()
    expect(after.isAuthenticated).toBe(false)
    expect(after.isLoading).toBe(false)
  })

  it('setLoading only updates isLoading', () => {
    const state = authReducer({ user: testUser, isAuthenticated: true, isLoading: false }, setLoading(true))
    expect(state.isLoading).toBe(true)
    expect(state.isAuthenticated).toBe(true)
  })
})
