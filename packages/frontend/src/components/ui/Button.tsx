import styled, { css } from 'styled-components'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

export const Button = styled.button.withConfig({
  shouldForwardProp: (prop) => !['variant', 'size', 'fullWidth'].includes(prop),
})<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  letter-spacing: 0.01em;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  white-space: nowrap;
  position: relative;
  overflow: hidden;

  ${({ size = 'md', theme }) =>
    ({
      sm: css`
        min-height: 36px;
        padding: ${theme.spacing[1]} ${theme.spacing[3]};
        font-size: ${theme.typography.fontSize.sm};
      `,
      md: css`
        min-height: 44px;
        padding: ${theme.spacing[2]} ${theme.spacing[4]};
        font-size: ${theme.typography.fontSize.sm};
      `,
      lg: css`
        min-height: 52px;
        padding: ${theme.spacing[3]} ${theme.spacing[6]};
        font-size: ${theme.typography.fontSize.base};
      `,
    }[size])}

  ${({ variant = 'primary', theme }) =>
    ({
      primary: css`
        background: ${theme.colors.accent.base};
        color: ${theme.colors.text.inverse};
        &:hover:not(:disabled) {
          background: ${theme.colors.accent.hover};
        }
      `,
      secondary: css`
        background: ${theme.colors.bg.elevated};
        color: ${theme.colors.text.primary};
        border: 1px solid ${theme.colors.border.default};
        &:hover:not(:disabled) {
          background: ${theme.colors.bg.surface};
          border-color: ${theme.colors.text.primary};
        }
      `,
      ghost: css`
        background: transparent;
        color: ${theme.colors.text.muted};
        border-color: transparent;
        &:hover:not(:disabled) {
          background: ${theme.colors.bg.surface};
          color: ${theme.colors.text.primary};
        }
      `,
      danger: css`
        background: #ffffff;
        color: ${theme.colors.priority.critical};
        border: 1px solid rgba(220, 38, 38, 0.22);
        &:hover:not(:disabled) {
          background: rgba(220, 38, 38, 0.06);
        }
      `,
    }[variant])}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.accent.soft};
    outline-offset: 2px;
  }

  ${({ fullWidth }) =>
    fullWidth &&
    css`
      width: 100%;
    `}
`
