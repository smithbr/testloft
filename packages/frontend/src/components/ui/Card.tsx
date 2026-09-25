import styled, { css } from 'styled-components'

interface CardProps {
  hoverable?: boolean
  active?: boolean
}

export const Card = styled.div.withConfig({
  shouldForwardProp: (prop) => !['hoverable', 'active'].includes(prop),
})<CardProps>`
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[5]};
  transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;

  ${({ hoverable, theme }) =>
    hoverable &&
    css`
      &:hover {
        background: ${theme.colors.bg.hover};
        border-color: ${theme.colors.text.primary};
        box-shadow: ${theme.shadows.sm};
      }
    `}

  ${({ active, theme }) =>
    active &&
    css`
      border-color: ${theme.colors.accent.base};
      box-shadow: ${theme.shadows.glow};
    `}
`
