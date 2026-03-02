import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'styled-components'
import { darkTheme } from '../../theme/theme'
import { EmptyState } from '../../components/ui/EmptyState'

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)
}

describe('EmptyState', () => {
  it('renders title and description', () => {
    wrap(<EmptyState title="No tests yet" description="Create your first test case" />)
    expect(screen.getByText('No tests yet')).toBeInTheDocument()
    expect(screen.getByText('Create your first test case')).toBeInTheDocument()
  })

  it('renders action button when onAction is provided', () => {
    wrap(
      <EmptyState
        title="Empty"
        action={{ label: 'Add Test', onClick: vi.fn() }}
      />,
    )
    expect(screen.getByRole('button', { name: 'Add Test' })).toBeInTheDocument()
  })

  it('does not render action button when onAction is absent', () => {
    wrap(<EmptyState title="Empty" />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('calls onAction when button is clicked', async () => {
    const onClick = vi.fn()
    wrap(
      <EmptyState title="Empty" action={{ label: 'Click Me', onClick }} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Click Me' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('renders fallback icon when no icon prop is provided', () => {
    const { container } = wrap(<EmptyState title="Empty" />)
    // The default icon is 📋
    expect(container.textContent).toContain('📋')
  })
})
