import React, { useState } from 'react'
import styled from 'styled-components'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useGetTestCaseQuery, useDeleteTestCaseMutation } from '../api/testCasesApi'
import { TestCaseDetail } from '../components/testCase/TestCaseDetail'
import { Button } from '../components/ui/Button'
import { ConfirmModal } from '../components/ui/Modal'
import { Spinner, SpinnerWrapper } from '../components/ui/Spinner'
import {
  Eyebrow,
  HeaderActions,
  HeaderCopy,
  PageHeader,
  PageStack,
  PageSubtitle,
  PageTitle,
} from '../components/layout/PagePrimitives'

const IdText = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  font-family: monospace;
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
      <PageStack>
        <PageHeader>
          <HeaderCopy>
            <Eyebrow>Case detail</Eyebrow>
            <PageTitle>{tc.title}</PageTitle>
            <PageSubtitle>
              Review the markdown body, metadata, and expected outcome for this repo-backed case.
            </PageSubtitle>
            <IdText>{tc.id}</IdText>
          </HeaderCopy>
          <HeaderActions>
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
          </HeaderActions>
        </PageHeader>

        <TestCaseDetail testCase={tc} />
      </PageStack>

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
