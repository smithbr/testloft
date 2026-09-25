import React, { useState } from 'react'
import styled from 'styled-components'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useListSuitesQuery, useCreateSuiteMutation, useDeleteSuiteMutation } from '../api/suitesApi'
import { Suite } from '@testloft/shared'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal, ConfirmModal, ModalActions } from '../components/ui/Modal'
import { Input, FormGroup, Label } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Spinner'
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
  SectionHeader,
  SectionMeta,
  SectionTitle,
} from '../components/layout/PagePrimitives'

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1px;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.border.default};
  overflow: hidden;
`

const SuiteCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  min-height: 220px;
  border: none;
  border-radius: 0;
`

const SuiteKicker = styled.span`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.colors.text.muted};
`

const SuiteName = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  line-height: 1.08;
  letter-spacing: -0.03em;
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`

const SuiteBody = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: 1.7;
`

const SuiteMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-top: auto;
`

const Count = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
`

const DeleteBtn = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  color: ${({ theme }) => theme.colors.text.muted};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.12em;

  &:hover {
    color: #dc2626;
    border-color: rgba(220, 38, 38, 0.24);
    background: rgba(220, 38, 38, 0.06);
  }
`

const SkeletonGrid = styled(Grid)``

function SuiteCardItem({
  suite,
  onDelete,
}: {
  suite: Suite
  onDelete: (suite: Suite) => void
}) {
  const navigate = useNavigate()
  return (
    <SuiteCard hoverable onClick={() => navigate(`/suite/${suite.slug}`)}>
      <SuiteKicker>Suite</SuiteKicker>
      <SuiteName>{suite.name}</SuiteName>
      <SuiteBody>
        Stored in <code>testloft/suites/{suite.slug}</code> and ready for markdown-backed cases.
      </SuiteBody>
      <SuiteMeta>
        <Count>
          {suite.testCaseCount} test {suite.testCaseCount === 1 ? 'case' : 'cases'}
        </Count>
        <DeleteBtn
          onClick={(e) => {
            e.stopPropagation()
            onDelete(suite)
          }}
          title="Delete suite"
        >
          Delete
        </DeleteBtn>
      </SuiteMeta>
    </SuiteCard>
  )
}

export function DashboardPage() {
  const { data: suites, isLoading } = useListSuitesQuery()
  const [createSuite, { isLoading: creating }] = useCreateSuiteMutation()
  const [deleteSuite, { isLoading: deleting }] = useDeleteSuiteMutation()

  const [modalOpen, setModalOpen] = useState(false)
  const [newSuiteName, setNewSuiteName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Suite | null>(null)
  const totalCases = suites?.reduce((count, suite) => count + suite.testCaseCount, 0) ?? 0
  const largestSuite = suites?.reduce<Suite | null>(
    (current, suite) => (!current || suite.testCaseCount > current.testCaseCount ? suite : current),
    null,
  )

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newSuiteName.trim()) return
    try {
      await createSuite({ name: newSuiteName.trim() }).unwrap()
      toast.success(`Suite "${newSuiteName}" created`)
      setNewSuiteName('')
      setModalOpen(false)
    } catch {
      toast.error('Failed to create suite')
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteSuite(deleteTarget.slug).unwrap()
      toast.success(`Suite "${deleteTarget.name}" deleted`)
      setDeleteTarget(null)
    } catch {
      toast.error('Failed to delete suite')
    }
  }

  return (
    <>
      <PageStack>
        <PageHeader>
          <HeaderCopy>
            <Eyebrow>Workspace</Eyebrow>
            <PageTitle>Your test inventory, stored in git.</PageTitle>
            <PageSubtitle>
              Suites are the top-level structure of the repo. Organize your coverage like code,
              review it like code, and keep the product surface aligned with the Testloft promise.
            </PageSubtitle>
          </HeaderCopy>
          <HeaderActions>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              New suite
            </Button>
          </HeaderActions>
        </PageHeader>

        <MetricsGrid>
          <MetricCard>
            <div>
              <MetricLabel>Suites</MetricLabel>
              <MetricValue>{suites?.length ?? 0}</MetricValue>
            </div>
            <MetricHint>Top-level folders currently tracking product coverage.</MetricHint>
          </MetricCard>
          <MetricCard>
            <div>
              <MetricLabel>Cases</MetricLabel>
              <MetricValue>{totalCases}</MetricValue>
            </div>
            <MetricHint>Total markdown-backed cases across the connected repository.</MetricHint>
          </MetricCard>
          <MetricCard>
            <div>
              <MetricLabel>Largest suite</MetricLabel>
              <MetricValue>{largestSuite?.name ?? 'None yet'}</MetricValue>
            </div>
            <MetricHint>
              {largestSuite
                ? `${largestSuite.testCaseCount} cases currently live in the deepest library area.`
                : 'Create a suite to start building coverage.'}
            </MetricHint>
          </MetricCard>
          <MetricCard $accent>
            <div>
              <MetricLabel $accent>Source of truth</MetricLabel>
              <MetricValue $accent>Repository first</MetricValue>
            </div>
            <MetricHint $accent>
              Everything here maps back to versioned files under <code>testloft/suites/</code>.
            </MetricHint>
          </MetricCard>
        </MetricsGrid>

        <div>
          <SectionHeader>
            <div>
              <SectionTitle>Test suites</SectionTitle>
              <SectionMeta>
                Review the structure, then open a suite to work at the test-case level.
              </SectionMeta>
            </div>
          </SectionHeader>

          {isLoading ? (
            <SkeletonGrid>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} height="220px" />
              ))}
            </SkeletonGrid>
          ) : !suites?.length ? (
            <EmptyState
              icon="suite"
              title="No test suites yet"
              description="Create your first suite to start organizing product coverage inside the connected repository."
              action={{ label: 'New suite', onClick: () => setModalOpen(true) }}
            />
          ) : (
            <Grid>
              {suites.map((suite) => (
                <SuiteCardItem
                  key={suite.slug}
                  suite={suite}
                  onDelete={setDeleteTarget}
                />
              ))}
            </Grid>
          )}
        </div>
      </PageStack>

      <Modal isOpen={modalOpen} title="New Suite" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <FormGroup>
            <Label>Suite Name</Label>
            <Input
              type="text"
              value={newSuiteName}
              onChange={(e) => setNewSuiteName(e.target.value)}
              placeholder="e.g. Authentication"
              autoFocus
            />
          </FormGroup>
          <ModalActions>
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={creating || !newSuiteName.trim()}>
              {creating ? 'Creating…' : 'Create suite'}
            </Button>
          </ModalActions>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Suite"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All test cases in this suite will be permanently deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleting}
      />
    </>
  )
}
