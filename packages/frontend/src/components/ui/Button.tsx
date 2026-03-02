import styled, { css } from 'styled-components'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

export const Button = styled.button<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;

  ${({ size = 'md', theme }) =>
    ({
      sm: css`
        padding: ${theme.spacing[1]} ${theme.spacing[3]};
        font-size: ${theme.typography.fontSize.sm};
      `,
      md: css`
        padding: ${theme.spacing[2]} ${theme.spacing[4]};
        font-size: ${theme.typography.fontSize.sm};
      `,
      lg: css`
        padding: ${theme.spacing[3]} ${theme.spacing[6]};
        font-size: ${theme.typography.fontSize.base};
      `,
    }[size])}

  ${({ variant = 'primary', theme }) =>
    ({
      primary: css`
        background: ${theme.colors.accent.base};
        color: #fff;
        box-shadow: ${theme.shadows.glow};
        &:hover { background: ${theme.colors.accent.hover}; }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      `,
      secondary: css`
        background: ${theme.colors.bg.elevated};
        color: ${theme.colors.text.primary};
        border: 1px solid ${theme.colors.border.default};
        &:hover { background: ${theme.colors.bg.hover}; }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      `,
      ghost: css`
        background: transparent;
        color: ${theme.colors.text.secondary};
        &:hover { background: ${theme.colors.bg.hover}; color: ${theme.colors.text.primary}; }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      `,
      danger: css`
        background: #ef444420;
        color: #ef4444;
        border: 1px solid #ef444440;
        &:hover { background: #ef444430; }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      `,
    }[variant])}

  ${({ fullWidth }) => fullWidth && css`width: 100%;`}
`
