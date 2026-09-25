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
      active: '#15803d',
      draft: '#a16207',
      deprecated: '#6b7280',
    }
    return colors[value] ?? '#6b7280'
  }
  if (variant === 'priority') {
    const colors: Record<string, string> = {
      critical: '#dc2626',
      high: '#ea580c',
      medium: '#0054a1',
      low: '#6b7280',
    }
    return colors[value] ?? '#6b7280'
  }
  if (variant === 'automation') {
    const colors: Record<string, string> = {
      automated: '#15803d',
      manual: '#6b7280',
      'to-be-automated': '#a16207',
    }
    return colors[value] ?? '#6b7280'
  }
  return '#0054a1'
}

export const Badge = styled.span.withConfig({
  shouldForwardProp: (prop) => !['variant', 'value'].includes(prop),
})<BadgeProps>`
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  line-height: 1;

  ${({ variant = 'tag', value = '', theme }) => {
    const color = getBadgeColor(variant, value)
    return css`
      background: ${variant === 'tag' || variant === 'type' ? theme.colors.bg.surface : `${color}10`};
      color: ${color};
      border: 1px solid ${variant === 'tag' || variant === 'type' ? theme.colors.border.default : `${color}24`};
    `
  }}
`
