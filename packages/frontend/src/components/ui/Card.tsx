import styled, { css } from 'styled-components'

interface CardProps {
  hoverable?: boolean
  active?: boolean
}

export const Card = styled.div<CardProps>`
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[5]};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  ${({ hoverable, theme }) =>
    hoverable &&
    css`
      cursor: pointer;
      &:hover {
        border-color: ${theme.colors.border.default};
        box-shadow: ${theme.shadows.md};
      }
    `}

  ${({ active, theme }) =>
    active &&
    css`
      border-color: ${theme.colors.accent.base};
      box-shadow: ${theme.shadows.glow};
    `}
`
