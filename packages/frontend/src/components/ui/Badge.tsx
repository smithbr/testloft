import styled, { css } from 'styled-components'

type BadgeVariant = 'status' | 'priority' | 'type' | 'tag' | 'automation'
type StatusValue = 'active' | 'draft' | 'deprecated'
type PriorityValue = 'critical' | 'high' | 'medium' | 'low'

interface BadgeProps {
  variant?: BadgeVariant
  value?: string
}

function getBadgeColor(variant: BadgeVariant, value: string) {
  if (variant === 'status') {
    const colors: Record<string, string> = {
      active: '#22c55e',
      draft: '#f59e0b',
      deprecated: '#6b7280',
    }
    return colors[value] ?? '#6b7280'
  }
  if (variant === 'priority') {
    const colors: Record<string, string> = {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#3b82f6',
      low: '#6b7280',
    }
    return colors[value] ?? '#6b7280'
  }
  if (variant === 'automation') {
    const colors: Record<string, string> = {
      automated: '#22c55e',
      manual: '#6b7280',
      'to-be-automated': '#f59e0b',
    }
    return colors[value] ?? '#6b7280'
  }
  return '#7c5cfc'
}

export const Badge = styled.span<BadgeProps>`
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-transform: uppercase;
  letter-spacing: 0.05em;

  ${({ variant = 'tag', value = '', theme }) => {
    const color = getBadgeColor(variant, value)
    return css`
      background: ${color}22;
      color: ${color};
      border: 1px solid ${color}44;
    `
  }}
`
