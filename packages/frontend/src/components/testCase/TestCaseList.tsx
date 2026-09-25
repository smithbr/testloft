import React, { useState } from 'react'
import styled from 'styled-components'
import toast from 'react-hot-toast'
import { TestCase } from '@testloft/shared'
import { TestCaseCard } from './TestCaseCard'
import { ConfirmModal } from '../ui/Modal'
import { Skeleton } from '../ui/Spinner'
import { EmptyState } from '../ui/EmptyState'
import { useDeleteTestCaseMutation } from '../../api/testCasesApi'
import { useNavigate } from 'react-router-dom'

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
`

interface TestCaseListProps {
  testCases?: TestCase[]
  isLoading: boolean
  suiteName: string
}

export function TestCaseList({ testCases, isLoading, suiteName }: TestCaseListProps) {
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<TestCase | null>(null)
  const [deleteTestCase, { isLoading: deleting }] = useDeleteTestCaseMutation()

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteTestCase({
        filePath: deleteTarget.filePath,
        sha: deleteTarget.sha,
        title: deleteTarget.title,
        suite: suiteName,
      }).unwrap()
      toast.success(`"${deleteTarget.title}" deleted`)
      setDeleteTarget(null)
    } catch {
      toast.error('Failed to delete test case')
    }
  }

  if (isLoading) {
    return (
      <Grid>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} height="140px" />
        ))}
      </Grid>
    )
  }

  if (!testCases?.length) {
    return (
        <EmptyState
        icon="cases"
        title="No test cases yet"
        description="Add the first case to this suite and start shaping the repo-backed library."
        action={{
          label: 'New test case',
          onClick: () => navigate(`/suite/${suiteName}/new`),
        }}
      />
    )
  }

  return (
    <>
      <Grid>
        {testCases.map((tc) => (
          <TestCaseCard
            key={tc.filePath}
            testCase={tc}
            suiteName={suiteName}
            onDelete={setDeleteTarget}
          />
        ))}
      </Grid>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Test Case"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will remove the file from your repository.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleting}
      />
    </>
  )
}
