import React, { useState } from 'react'
import styled from 'styled-components'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import moment from 'moment'
import { useGetRunQuery, useUpdateRunStatusMutation } from '../api/runsApi'
import { RunStatusBadge } from '../components/ui/RunStatus'
import { Button } from '../components/ui/Button'
import { Spinner, SpinnerWrapper } from '../components/ui/Spinner'
import { ResultStatus, RunStatus } from '@testloft/shared'

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  gap: ${({ theme }) => theme.spacing[4]};
`

const TitleBlock = styled.div``

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`

const Meta = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  align-items: center;
  flex-wrap: wrap;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-shrink: 0;
`

const Filters = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  flex-wrap: wrap;
`

const FilterBtn = styled.button<{ active: boolean }>`
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  border: 1px solid ${({ theme, active }) => (active ? theme.colors.accent.base : theme.colors.border.default)};
  background: ${({ theme, active }) => (active ? theme.colors.accent.muted : 'transparent')};
  color: ${({ theme, active }) => (active ? theme.colors.accent.base : theme.colors.text.secondary)};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent.base};
    color: ${({ theme }) => theme.colors.accent.base};
  }
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

const Th = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.default};
  color: ${({ theme }) => theme.colors.text.muted};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.subtle};
  color: ${({ theme }) => theme.colors.text.primary};
  vertical-align: middle;
`

const Tr = styled.tr`
  &:hover td {
    background: ${({ theme }) => theme.colors.bg.hover};
  }
`

const FilePath = styled(Link)`
  font-family: monospace;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.accent.base};
  text-decoration: none;
  word-break: break-all;

  &:hover {
    text-decoration: underline;
  }
`

const Notes = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
`

const SummaryRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.bg.elevated};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

const SumItem = styled.div<{ color: string }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  span:first-child {
    font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
    color: ${({ color }) => color};
  }
  span:last-child {
    color: ${({ theme }) => theme.colors.text.muted};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`

const ALL_FILTERS: Array<ResultStatus | 'all'> = ['all', 'passed', 'failed', 'skipped', 'blocked']

function testCaseUrl(filePath: string): string {
  // filePath: testloft/suites/<suite>/<slug>.md
  // Maps to: /suite/<suite>/<encoded-path>
  const parts = filePath.split('/')
  if (parts.length >= 4) {
    const suite = parts[2]
    return `/suite/${suite}/${encodeURIComponent(filePath)}`
  }
  return '#'
}

export function RunDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: run, isLoading } = useGetRunQuery(id!)
  const [updateStatus] = useUpdateRunStatusMutation()
  const [filter, setFilter] = useState<ResultStatus | 'all'>('all')

  async function handleClose(status: RunStatus) {
    try {
      await updateStatus({ id: id!, status }).unwrap()
      toast.success(`Run marked as ${status}`)
    } catch {
      toast.error('Failed to update run status')
    }
  }

  function handleExport() {
    window.open(`/api/runs/${id}/export`, '_blank')
  }

  if (isLoading) {
    return (
      <SpinnerWrapper>
        <Spinner size={32} />
      </SpinnerWrapper>
    )
  }

  if (!run) return null

  const filtered = filter === 'all' ? run.results : run.results.filter((r) => r.status === filter)

  const passed = run.results.filter((r) => r.status === 'passed').length
  const failed = run.results.filter((r) => r.status === 'failed').length
  const skipped = run.results.filter((r) => r.status === 'skipped').length
  const blocked = run.results.filter((r) => r.status === 'blocked').length

  return (
    <>
      <Header>
        <TitleBlock>
          <Title>{run.label}</Title>
          <Meta>
            <RunStatusBadge status={run.status}>{run.status}</RunStatusBadge>
            <span>by {run.triggeredBy}</span>
            <span title={run.startedAt}>Started {moment(run.startedAt).fromNow()}</span>
            {run.completedAt && (
              <span title={run.completedAt}>Completed {moment(run.completedAt).fromNow()}</span>
            )}
            <span>{run.suites.join(', ')}</span>
          </Meta>
        </TitleBlock>
        <Actions>
          <Button variant="secondary" onClick={handleExport}>
            Export CSV
          </Button>
          {run.status === 'in-progress' && (
            <>
              <Button variant="secondary" onClick={() => handleClose('failed')}>
                Mark Failed
              </Button>
              <Button variant="primary" onClick={() => handleClose('passed')}>
                Mark Passed
              </Button>
            </>
          )}
        </Actions>
      </Header>

      <SummaryRow>
        <SumItem color="#22c55e">
          <span>{passed}</span>
          <span>Passed</span>
        </SumItem>
        <SumItem color="#ef4444">
          <span>{failed}</span>
          <span>Failed</span>
        </SumItem>
        <SumItem color="#f59e0b">
          <span>{skipped}</span>
          <span>Skipped</span>
        </SumItem>
        <SumItem color="#8b5cf6">
          <span>{blocked}</span>
          <span>Blocked</span>
        </SumItem>
        <SumItem color="#6b7280">
          <span>{run.results.length}</span>
          <span>Total</span>
        </SumItem>
      </SummaryRow>

      <Filters>
        {ALL_FILTERS.map((f) => (
          <FilterBtn key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? `All (${run.results.length})` : f}
          </FilterBtn>
        ))}
      </Filters>

      {filtered.length === 0 ? (
        <div style={{ color: '#6b7280', fontSize: '14px', padding: '24px 0' }}>No results match this filter.</div>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Test Case</Th>
              <Th>Status</Th>
              <Th>Duration</Th>
              <Th>Notes</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((result, i) => (
              <Tr key={`${result.testCaseId}-${i}`}>
                <Td>
                  <FilePath to={testCaseUrl(result.filePath)}>
                    {result.filePath.split('/').pop()?.replace('.md', '') ?? result.testCaseId}
                  </FilePath>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{result.testCaseId}</div>
                </Td>
                <Td>
                  <RunStatusBadge status={result.status}>{result.status}</RunStatusBadge>
                </Td>
                <Td>{result.durationMs != null ? `${result.durationMs}ms` : '—'}</Td>
                <Td>
                  <Notes>{result.notes || '—'}</Notes>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  )
}
