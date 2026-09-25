import styled from 'styled-components'
import { Card } from '../ui/Card'

export const PageStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[8]};
`

export const PageHeader = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[6]};
  flex-wrap: wrap;
`

export const HeaderCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
  max-width: 760px;
`

export const Eyebrow = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.text.muted};
`

export const PageTitle = styled.h1`
  font-size: clamp(36px, 6vw, ${({ theme }) => theme.typography.fontSize['4xl']});
  line-height: 1.02;
  letter-spacing: -0.05em;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`

export const PageSubtitle = styled.p`
  max-width: 680px;
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  line-height: 1.7;
`

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
`

export const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1px;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.border.default};
  overflow: hidden;
`

export const MetricCard = styled.div<{ $accent?: boolean }>`
  min-height: 152px;
  background: ${({ theme, $accent }) =>
    $accent ? theme.colors.text.primary : theme.colors.bg.elevated};
  color: ${({ theme, $accent }) =>
    $accent ? theme.colors.text.inverse : theme.colors.text.primary};
  padding: ${({ theme }) => theme.spacing[6]};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[4]};
`

export const MetricLabel = styled.span<{ $accent?: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme, $accent }) =>
    $accent ? 'rgba(255, 255, 255, 0.72)' : theme.colors.text.muted};
`

export const MetricValue = styled.strong<{ $accent?: boolean }>`
  display: block;
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  line-height: 1;
  letter-spacing: -0.04em;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: inherit;
`

export const MetricHint = styled.p<{ $accent?: boolean }>`
  color: ${({ theme, $accent }) =>
    $accent ? 'rgba(255, 255, 255, 0.8)' : theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: 1.65;
`

export const SectionCard = styled(Card)`
  padding: ${({ theme }) => theme.spacing[6]};
`

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[5]};
  flex-wrap: wrap;
`

export const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`

export const SectionMeta = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`
