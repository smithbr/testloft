import React, { useState } from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'
import { useGetFlakinessQuery, useGetTrendsQuery } from '../api/analyticsApi'
import { useListSuitesQuery } from '../api/suitesApi'
import { Skeleton } from '../components/ui/Spinner'
import { TrendPoint } from '@testloft/shared'
import {
  Eyebrow,
  HeaderCopy,
  MetricCard,
  MetricHint,
  MetricLabel,
  MetricsGrid,
  MetricValue,
  PageHeader,
  PageStack,
  PageSubtitle,
  PageTitle,
  SectionCard,
  SectionHeader,
  SectionMeta,
  SectionTitle,
} from '../components/layout/PagePrimitives'

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[6]};

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`

const SuiteFilter = styled.select`
  padding: 4px 8px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  background: ${({ theme }) => theme.colors.bg.base};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

const Th = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.default};
  color: ${({ theme }) => theme.colors.text.muted};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.subtle};
  color: ${({ theme }) => theme.colors.text.primary};
`

const FlakyBar = styled.div<{ score: number }>`
  height: 6px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ score }) => {
    if (score > 0.7) return '#ef4444'
    if (score > 0.4) return '#f59e0b'
    return '#22c55e'
  }};
  width: ${({ score }) => `${Math.round(score * 100)}%`};
  min-width: 4px;
`

const FlakyBarBg = styled.div`
  background: ${({ theme }) => theme.colors.bg.base};
  border-radius: ${({ theme }) => theme.radii.full};
  height: 6px;
  width: 100%;
  min-width: 80px;
`

const FilePath = styled.span`
  font-family: monospace;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  word-break: break-all;
`

const EmptyMsg = styled.div`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  padding: ${({ theme }) => theme.spacing[4]} 0;
  text-align: center;
`

// Simple SVG line chart for pass rate trend
function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length < 2) {
    return <EmptyMsg>Not enough data to show a trend.</EmptyMsg>
  }

  const W = 400
  const H = 140
  const PAD = { top: 12, right: 12, bottom: 28, left: 36 }

  const minRate = 0
  const maxRate = 1
  const xStep = (W - PAD.left - PAD.right) / (points.length - 1)

  function x(i: number) {
    return PAD.left + i * xStep
  }

  function y(rate: number) {
    return PAD.top + (1 - (rate - minRate) / (maxRate - minRate)) * (H - PAD.top - PAD.bottom)
  }

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p.passRate).toFixed(1)}`)
    .join(' ')

  const areaD =
    pathD +
    ` L ${x(points.length - 1).toFixed(1)} ${y(0).toFixed(1)} L ${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`

  // Y axis labels
  const yLabels = [0, 0.25, 0.5, 0.75, 1]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
      {/* Grid lines */}
      {yLabels.map((v) => (
        <g key={v}>
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y(v)}
            y2={y(v)}
            stroke="#e5e7eb"
            strokeWidth="1"
          />
          <text
            x={PAD.left - 6}
            y={y(v) + 4}
            textAnchor="end"
            fontSize="10"
            fill="#9ca3af"
          >
            {Math.round(v * 100)}%
          </text>
        </g>
      ))}

      {/* Area fill */}
      <path d={areaD} fill="#3b82f620" />

      {/* Line */}
      <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" />

      {/* Data points */}
      {points.map((p, i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(p.passRate)}
          r="3"
          fill="#3b82f6"
          stroke="white"
          strokeWidth="1.5"
        >
          <title>{`${new Date(p.startedAt).toLocaleDateString()} — ${Math.round(p.passRate * 100)}% (${p.total} tests)`}</title>
        </circle>
      ))}

      {/* X axis labels — show first, last, middle */}
      {[0, Math.floor((points.length - 1) / 2), points.length - 1]
        .filter((v, i, arr) => arr.indexOf(v) === i && v < points.length)
        .map((i) => (
          <text
            key={i}
            x={x(i)}
            y={H - 4}
            textAnchor="middle"
            fontSize="10"
            fill="#9ca3af"
          >
            {new Date(points[i].startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </text>
        ))}
    </svg>
  )
}

export function AnalyticsPage() {
  const { data: suites } = useListSuitesQuery()
  const [suite, setSuite] = useState<string>('')

  const { data: flaky, isLoading: flakyLoading } = useGetFlakinessQuery(suite ? { suite } : undefined)
  const { data: trends, isLoading: trendsLoading } = useGetTrendsQuery(suite ? { suite } : undefined)
  const highestFlakiness = flaky?.reduce((max, item) => Math.max(max, item.flakinessScore), 0) ?? 0

  return (
    <PageStack>
      <PageHeader>
        <HeaderCopy>
          <Eyebrow>Insights</Eyebrow>
          <PageTitle>Reliability signals, not dashboard noise.</PageTitle>
          <PageSubtitle>
            Focus on pass-rate movement, unstable tests, and the parts of the library that need
            attention next.
          </PageSubtitle>
        </HeaderCopy>
      </PageHeader>

      <MetricsGrid>
        <MetricCard>
          <div>
            <MetricLabel>Filter</MetricLabel>
            <MetricValue>{suite || 'All suites'}</MetricValue>
          </div>
          <MetricHint>Scope the analytics view to one suite or keep the full product lens.</MetricHint>
        </MetricCard>
        <MetricCard>
          <div>
            <MetricLabel>Trend points</MetricLabel>
            <MetricValue>{trends?.length ?? 0}</MetricValue>
          </div>
          <MetricHint>Completed runs currently contributing to the pass-rate chart.</MetricHint>
        </MetricCard>
        <MetricCard>
          <div>
            <MetricLabel>Flaky tests</MetricLabel>
            <MetricValue>{flaky?.length ?? 0}</MetricValue>
          </div>
          <MetricHint>Cases that recently oscillated between pass and fail.</MetricHint>
        </MetricCard>
        <MetricCard $accent>
          <div>
            <MetricLabel $accent>Highest flakiness</MetricLabel>
            <MetricValue $accent>{Math.round(highestFlakiness * 100)}%</MetricValue>
          </div>
          <MetricHint $accent>The sharpest instability score in the current filtered dataset.</MetricHint>
        </MetricCard>
      </MetricsGrid>

      <SectionHeader>
        <div>
          <SectionTitle>Analytics scope</SectionTitle>
          <SectionMeta>Switch between the whole library and a single suite lens.</SectionMeta>
        </div>
        <SuiteFilter value={suite} onChange={(e) => setSuite(e.target.value)}>
          <option value="">All suites</option>
          {suites?.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </SuiteFilter>
      </SectionHeader>

      <Grid>
        <SectionCard>
          <SectionTitle>Pass rate trend</SectionTitle>
          {trendsLoading ? (
            <Skeleton height="140px" />
          ) : trends?.length ? (
            <TrendChart points={trends} />
          ) : (
            <EmptyMsg>No completed runs to chart.</EmptyMsg>
          )}
        </SectionCard>

        <SectionCard>
          <SectionTitle>Flaky tests</SectionTitle>
          {flakyLoading ? (
            <Skeleton height="200px" />
          ) : !flaky?.length ? (
            <EmptyMsg>No flaky tests detected in recent runs.</EmptyMsg>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Test</Th>
                  <Th>Fail Rate</Th>
                  <Th>Flakiness</Th>
                  <Th>Runs</Th>
                </tr>
              </thead>
              <tbody>
                {flaky.map((ft) => (
                  <tr key={ft.testCaseId}>
                    <Td>
                      <FilePath>{ft.filePath.split('/').pop()?.replace('.md', '') ?? ft.testCaseId}</FilePath>
                      <div style={{ fontSize: '11px', color: '#9ca3af' }}>{ft.testCaseId}</div>
                    </Td>
                    <Td>{Math.round(ft.failRate * 100)}%</Td>
                    <Td>
                      <FlakyBarBg>
                        <FlakyBar score={ft.flakinessScore} />
                      </FlakyBarBg>
                    </Td>
                    <Td>{ft.runCount}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </SectionCard>
      </Grid>
    </PageStack>
  )
}
