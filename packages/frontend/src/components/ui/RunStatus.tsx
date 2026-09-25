import styled, { css } from 'styled-components'
import { RunStatus, ResultStatus } from '@testloft/shared'

type StatusValue = RunStatus | ResultStatus

function getStatusColor(status: StatusValue): string {
  const colors: Record<string, string> = {
    passed: '#22c55e',
    failed: '#ef4444',
    'in-progress': '#3b82f6',
    aborted: '#6b7280',
    skipped: '#f59e0b',
    blocked: '#8b5cf6',
  }
  return colors[status] ?? '#6b7280'
}

export const RunStatusBadge = styled.span.withConfig({
  shouldForwardProp: (prop) => prop !== 'status',
})<{ status: StatusValue }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.08em;

  ${({ status }) => {
    const color = getStatusColor(status)
    return css`
      background: ${color}12;
      color: ${color};
      border: 1px solid ${color}2f;
    `
  }}
`
