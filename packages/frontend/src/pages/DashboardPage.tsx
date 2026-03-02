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

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
`

const SuiteCard = styled(Card)`
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};

  &:hover {
    border-color: ${({ theme }) => theme.colors.border.default};
  }
`

const SuiteName = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`

const SuiteMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const Count = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`

const DeleteBtn = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.text.muted};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing[1]};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 14px;

  &:hover {
    color: #ef4444;
    background: #ef444420;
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
      <div>📁</div>
      <SuiteName>{suite.name}</SuiteName>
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
          🗑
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
      <PageHeader>
        <Title>Test Suites</Title>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          + New Suite
        </Button>
      </PageHeader>

      {isLoading ? (
        <SkeletonGrid>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height="120px" />
          ))}
        </SkeletonGrid>
      ) : !suites?.length ? (
        <EmptyState
          icon="📁"
          title="No test suites yet"
          description="Create your first test suite to start organizing your test cases."
          action={{ label: '+ New Suite', onClick: () => setModalOpen(true) }}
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
              {creating ? 'Creating…' : 'Create Suite'}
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
