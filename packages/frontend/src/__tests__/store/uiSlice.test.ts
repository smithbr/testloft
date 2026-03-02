import { describe, it, expect } from 'vitest'
import uiReducer, { toggleSidebar, openConfirmModal, closeConfirmModal } from '../../store/uiSlice'

const initialState = { sidebarCollapsed: false, confirmModal: { isOpen: false } }

describe('uiSlice', () => {
  it('has correct initial state', () => {
    expect(uiReducer(undefined, { type: '@@init' })).toEqual(initialState)
  })

  it('toggleSidebar flips sidebarCollapsed each call', () => {
    let state = uiReducer(undefined, toggleSidebar())
    expect(state.sidebarCollapsed).toBe(true)
    state = uiReducer(state, toggleSidebar())
    expect(state.sidebarCollapsed).toBe(false)
  })

  it('openConfirmModal sets isOpen true and stores payload', () => {
    const state = uiReducer(
      undefined,
      openConfirmModal({ title: 'Delete?', message: 'Are you sure?' }),
    )
    expect(state.confirmModal.isOpen).toBe(true)
    expect(state.confirmModal.title).toBe('Delete?')
    expect(state.confirmModal.message).toBe('Are you sure?')
  })

  it('closeConfirmModal sets isOpen false and clears title/message', () => {
    const opened = uiReducer(
      undefined,
      openConfirmModal({ title: 'T', message: 'M' }),
    )
    const state = uiReducer(opened, closeConfirmModal())
    expect(state.confirmModal.isOpen).toBe(false)
    expect(state.confirmModal.title).toBeUndefined()
    expect(state.confirmModal.message).toBeUndefined()
  })
})
