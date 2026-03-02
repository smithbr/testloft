import React, { useState } from 'react'
import styled from 'styled-components'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useGetTestCaseQuery, useDeleteTestCaseMutation } from '../api/testCasesApi'
import { TestCaseDetail } from '../components/testCase/TestCaseDetail'
import { Button } from '../components/ui/Button'
import { ConfirmModal } from '../components/ui/Modal'
import { Spinner, SpinnerWrapper } from '../components/ui/Spinner'

const PageHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
  gap: ${({ theme }) => theme.spacing[4]};
`

const TitleArea = styled.div``

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  line-height: 1.3;
`

const IdText = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  font-family: monospace;
  margin-top: ${({ theme }) => theme.spacing[1]};
`

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[2]};
  flex-shrink: 0;
`

export function TestCaseDetailPage() {
  const { suiteName, id } = useParams<{ suiteName: string; id: string }>()
  const navigate = useNavigate()
  const filePath = decodeURIComponent(id!)
  const { data: tc, isLoading } = useGetTestCaseQuery(filePath)
  const [deleteTestCase, { isLoading: deleting }] = useDeleteTestCaseMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  async function handleDelete() {
    if (!tc) return
    try {
      await deleteTestCase({
        filePath: tc.filePath,
        sha: tc.sha,
        title: tc.title,
        suite: suiteName!,
      }).unwrap()
      toast.success('Test case deleted')
      navigate(`/suite/${suiteName}`)
    } catch {
      toast.error('Failed to delete test case')
    }
  }

  if (isLoading) {
    return (
      <SpinnerWrapper>
        <Spinner size={32} />
      </SpinnerWrapper>
    )
  }

  if (!tc) return null

  return (
    <>
      <PageHeader>
        <TitleArea>
          <IdText>{tc.id}</IdText>
          <Title>{tc.title}</Title>
        </TitleArea>
        <Actions>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/suite/${suiteName}/${id}/edit`)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmOpen(true)}
          >
            Delete
          </Button>
        </Actions>
      </PageHeader>

      <TestCaseDetail testCase={tc} />

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Test Case"
        message={`Are you sure you want to delete "${tc.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
        isLoading={deleting}
      />
    </>
  )
}
