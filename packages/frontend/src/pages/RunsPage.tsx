import React, { useState } from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import moment from 'moment'
import { useListRunsQuery, useCreateRunMutation } from '../api/runsApi'
import { useListSuitesQuery } from '../api/suitesApi'
import { RunStatusBadge } from '../components/ui/RunStatus'
import { Button } from '../components/ui/Button'
import { Modal, ModalActions } from '../components/ui/Modal'
import { Input, FormGroup, Label } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Spinner'
import { RunSummary } from '@testloft/shared'
import {
  Eyebrow,
  HeaderActions,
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
} from '../components/layout/PagePrimitives'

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

const RunLabel = styled(Link)`
  color: ${({ theme }) => theme.colors.accent.base};
  text-decoration: none;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};

  &:hover {
    text-decoration: underline;
  }
`

const Totals = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
`

const TotalItem = styled.span<{ color: string }>`
  color: ${({ color }) => color};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`

const SuiteTag = styled.span`
  display: inline-block;
  padding: 1px 6px;
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-right: ${({ theme }) => theme.spacing[1]};
`

function RunTotals({ totals }: { totals: RunSummary['totals'] }) {
  return (
    <Totals>
      <TotalItem color="#22c55e">{totals.passed}P</TotalItem>
      <TotalItem color="#ef4444">{totals.failed}F</TotalItem>
      {totals.skipped > 0 && <TotalItem color="#f59e0b">{totals.skipped}S</TotalItem>}
      {totals.blocked > 0 && <TotalItem color="#8b5cf6">{totals.blocked}B</TotalItem>}
    </Totals>
  )
}

export function RunsPage() {
  const { data: runs, isLoading } = useListRunsQuery()
  const { data: suites } = useListSuitesQuery()
  const [createRun, { isLoading: creating }] = useCreateRunMutation()

  const [modalOpen, setModalOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [selectedSuites, setSelectedSuites] = useState<string[]>([])
  const completedRuns = runs?.filter((run) => run.status !== 'in-progress').length ?? 0
  const activeRuns = runs?.filter((run) => run.status === 'in-progress').length ?? 0
  const totalResults =
    runs?.reduce((count, run) => count + run.totals.passed + run.totals.failed + run.totals.skipped + run.totals.blocked, 0) ?? 0

  function toggleSuite(slug: string) {
    setSelectedSuites((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    )
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!label.trim() || selectedSuites.length === 0) return
    try {
      await createRun({ label: label.trim(), suites: selectedSuites }).unwrap()
      toast.success('Run created')
      setLabel('')
      setSelectedSuites([])
      setModalOpen(false)
    } catch {
      toast.error('Failed to create run')
    }
  }

  return (
    <>
      <PageStack>
        <PageHeader>
          <HeaderCopy>
            <Eyebrow>Delivery</Eyebrow>
            <PageTitle>Execution history that stays tied to the repo.</PageTitle>
            <PageSubtitle>
              Track every run, see how suites were exercised, and keep the operational story of
              quality as versioned as the tests themselves.
            </PageSubtitle>
          </HeaderCopy>
          <HeaderActions>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              New run
            </Button>
          </HeaderActions>
        </PageHeader>

        <MetricsGrid>
          <MetricCard>
            <div>
              <MetricLabel>Runs</MetricLabel>
              <MetricValue>{runs?.length ?? 0}</MetricValue>
            </div>
            <MetricHint>Total execution entries currently available in the repository.</MetricHint>
          </MetricCard>
          <MetricCard>
            <div>
              <MetricLabel>In progress</MetricLabel>
              <MetricValue>{activeRuns}</MetricValue>
            </div>
            <MetricHint>Runs still gathering results or awaiting a final state.</MetricHint>
          </MetricCard>
          <MetricCard>
            <div>
              <MetricLabel>Completed</MetricLabel>
              <MetricValue>{completedRuns}</MetricValue>
            </div>
            <MetricHint>Closed runs that can already feed analytics and exports.</MetricHint>
          </MetricCard>
          <MetricCard $accent>
            <div>
              <MetricLabel $accent>Recorded results</MetricLabel>
              <MetricValue $accent>{totalResults}</MetricValue>
            </div>
            <MetricHint $accent>
              Individual case outcomes captured across all visible runs.
            </MetricHint>
          </MetricCard>
        </MetricsGrid>

        {isLoading ? (
          <div>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height="48px" style={{ marginBottom: '4px' } as React.CSSProperties} />
            ))}
          </div>
        ) : !runs?.length ? (
          <EmptyState
            icon="runs"
            title="No test runs yet"
            description="Create a run to start recording execution results against the repo-backed suite library."
            action={{ label: 'New run', onClick: () => setModalOpen(true) }}
          />
        ) : (
          <SectionCard>
            <Table>
              <thead>
                <tr>
                  <Th>Label</Th>
                  <Th>Status</Th>
                  <Th>Suites</Th>
                  <Th>Results</Th>
                  <Th>Triggered By</Th>
                  <Th>Started</Th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <Tr key={run.id}>
                    <Td>
                      <RunLabel to={`/runs/${run.id}`}>{run.label}</RunLabel>
                    </Td>
                    <Td>
                      <RunStatusBadge status={run.status}>{run.status}</RunStatusBadge>
                    </Td>
                    <Td>
                      {run.suites.map((suite) => (
                        <SuiteTag key={suite}>{suite}</SuiteTag>
                      ))}
                    </Td>
                    <Td>
                      <RunTotals totals={run.totals} />
                    </Td>
                    <Td>{run.triggeredBy}</Td>
                    <Td title={run.startedAt}>{moment(run.startedAt).fromNow()}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </SectionCard>
        )}
      </PageStack>

      <Modal isOpen={modalOpen} title="New Run" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <FormGroup>
            <Label>Label</Label>
            <Input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Smoke - v2.1.0 deploy"
              autoFocus
            />
          </FormGroup>
          <FormGroup>
            <Label>Suites</Label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
              {suites?.map((suite) => (
                <label
                  key={suite.slug}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '14px' }}
                >
                  <input
                    type="checkbox"
                    checked={selectedSuites.includes(suite.slug)}
                    onChange={() => toggleSuite(suite.slug)}
                  />
                  {suite.name}
                </label>
              ))}
            </div>
          </FormGroup>
          <ModalActions>
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={creating || !label.trim() || selectedSuites.length === 0}
            >
              {creating ? 'Creating…' : 'Create Run'}
            </Button>
          </ModalActions>
        </form>
      </Modal>
    </>
  )
}
