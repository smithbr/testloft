import styled, { keyframes } from 'styled-components'

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

export const Spinner = styled.div<{ size?: number }>`
  width: ${({ size = 24 }) => size}px;
  height: ${({ size = 24 }) => size}px;
  border: 3px solid ${({ theme }) => theme.colors.border.default};
  border-top-color: ${({ theme }) => theme.colors.accent.base};
  border-radius: 50%;
  animation: ${spin} 0.7s linear infinite;
`

export const SpinnerWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[10]};
`

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`

export const Skeleton = styled.div<{ height?: string; width?: string }>`
  height: ${({ height = '20px' }) => height};
  width: ${({ width = '100%' }) => width};
  border-radius: ${({ theme }) => theme.radii.md};
  background: linear-gradient(
    90deg,
    rgba(231, 219, 199, 0.55) 25%,
    rgba(255, 253, 247, 0.92) 50%,
    rgba(231, 219, 199, 0.55) 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s infinite;
`
