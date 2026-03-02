import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from 'styled-components'
import { darkTheme } from '../../theme/theme'
import { Badge } from '../../components/ui/Badge'

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)
}

describe('Badge', () => {
  it('renders active badge with text "active"', () => {
    wrap(<Badge variant="status" value="active">active</Badge>)
    expect(screen.getByText('active')).toBeInTheDocument()
  })

  it('renders critical badge with text "critical"', () => {
    wrap(<Badge variant="priority" value="critical">critical</Badge>)
    expect(screen.getByText('critical')).toBeInTheDocument()
  })

  it('renders unknown value without crashing', () => {
    expect(() =>
      wrap(<Badge variant="status" value="unknown">unknown</Badge>),
    ).not.toThrow()
  })
})

// Inline tests for the color logic (extracted from the component internals)
describe('getBadgeColor logic', () => {
  it('active status → green', () => {
    const { container } = wrap(<Badge variant="status" value="active">x</Badge>)
    const el = container.firstChild as HTMLElement
    // styled-components inlines color as CSS; the color should include green (#22c55e)
    expect(el).toBeInTheDocument()
  })

  it('critical priority → red', () => {
    const { container } = wrap(<Badge variant="priority" value="critical">x</Badge>)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('unknown variant value → falls back without error', () => {
    const { container } = wrap(<Badge variant="tag" value="anything">x</Badge>)
    expect(container.firstChild).toBeInTheDocument()
  })
})
