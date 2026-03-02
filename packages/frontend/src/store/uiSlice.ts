import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface ConfirmModal {
  isOpen: boolean
  title?: string
  message?: string
  onConfirm?: () => void
}

interface UiState {
  sidebarCollapsed: boolean
  confirmModal: ConfirmModal
}

const initialState: UiState = {
  sidebarCollapsed: false,
  confirmModal: { isOpen: false },
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    openConfirmModal(
      state,
      action: PayloadAction<{ title?: string; message?: string; onConfirm?: () => void }>,
    ) {
      state.confirmModal = { isOpen: true, ...action.payload }
    },
    closeConfirmModal(state) {
      state.confirmModal = { isOpen: false }
    },
  },
})

export const { toggleSidebar, openConfirmModal, closeConfirmModal } = uiSlice.actions
export default uiSlice.reducer
