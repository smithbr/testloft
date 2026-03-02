import React from 'react'
import styled from 'styled-components'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useGetTestCaseQuery, useUpdateTestCaseMutation } from '../api/testCasesApi'
import { TestCaseForm, TestCaseFormValues } from '../components/testCase/TestCaseForm'
import { UpdateTestCaseInput } from '@testloft/shared'
import { Spinner, SpinnerWrapper } from '../components/ui/Spinner'

const PageHeader = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`

function parseTags(tagsStr: string): string[] {
  return tagsStr
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

export function TestCaseEditPage() {
  const { suiteName, id } = useParams<{ suiteName: string; id: string }>()
  const navigate = useNavigate()
  const filePath = decodeURIComponent(id!)
  const { data: tc, isLoading } = useGetTestCaseQuery(filePath)
  const [updateTestCase] = useUpdateTestCaseMutation()

  async function handleSubmit(values: TestCaseFormValues) {
    if (!tc) return

    const input: UpdateTestCaseInput = {
      title: values.title,
      status: values.status as UpdateTestCaseInput['status'],
      priority: values.priority as UpdateTestCaseInput['priority'],
      type: values.type as UpdateTestCaseInput['type'],
      automationStatus: values.automationStatus as UpdateTestCaseInput['automationStatus'],
      tags: parseTags(values.tags),
      preconditions: values.preconditions || undefined,
      expectedResult: values.expectedResult || undefined,
      body: values.body,
    }

    try {
      await updateTestCase({
        filePath: tc.filePath,
        sha: tc.sha,
        suite: suiteName!,
        ...input,
      }).unwrap()
      toast.success('Test case updated!')
      navigate(`/suite/${suiteName}/${id}`)
    } catch {
      toast.error('Failed to update test case')
      throw new Error('update failed')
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

  const initialValues: TestCaseFormValues = {
    title: tc.title,
    status: tc.status,
    priority: tc.priority,
    type: tc.type,
    automationStatus: tc.automationStatus,
    tags: tc.tags.join(', '),
    preconditions: tc.preconditions ?? '',
    expectedResult: tc.expectedResult ?? '',
    body: tc.body,
  }

  return (
    <>
      <PageHeader>
        <Title>Edit Test Case</Title>
      </PageHeader>

      <TestCaseForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/suite/${suiteName}/${id}`)}
        submitLabel="Update Test Case"
      />
    </>
  )
}
