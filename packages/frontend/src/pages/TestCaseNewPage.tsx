import React from 'react'
import styled from 'styled-components'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { RootState } from '../store'
import { useCreateTestCaseMutation } from '../api/testCasesApi'
import { TestCaseForm, TestCaseFormValues } from '../components/testCase/TestCaseForm'
import { CreateTestCaseInput } from '@testloft/shared'

const PageHeader = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin-top: ${({ theme }) => theme.spacing[1]};
`

function parseTags(tagsStr: string): string[] {
  return tagsStr
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

export function TestCaseNewPage() {
  const { suiteName } = useParams<{ suiteName: string }>()
  const navigate = useNavigate()
  const user = useSelector((state: RootState) => state.auth.user)
  const [createTestCase] = useCreateTestCaseMutation()

  async function handleSubmit(values: TestCaseFormValues) {
    const input: CreateTestCaseInput & { suite: string } = {
      suite: suiteName!,
      title: values.title,
      status: values.status as CreateTestCaseInput['status'],
      priority: values.priority as CreateTestCaseInput['priority'],
      type: values.type as CreateTestCaseInput['type'],
      automationStatus: values.automationStatus as CreateTestCaseInput['automationStatus'],
      tags: parseTags(values.tags),
      preconditions: values.preconditions || undefined,
      expectedResult: values.expectedResult || undefined,
      body: values.body,
      createdBy: user?.username ?? 'unknown',
    }

    try {
      await createTestCase(input).unwrap()
      toast.success('Test case created!')
      navigate(`/suite/${suiteName}`)
    } catch {
      toast.error('Failed to create test case')
      throw new Error('create failed')
    }
  }

  return (
    <>
      <PageHeader>
        <Title>New Test Case</Title>
        <Subtitle>Suite: {suiteName}</Subtitle>
      </PageHeader>

      <TestCaseForm
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/suite/${suiteName}`)}
        submitLabel="Create Test Case"
      />
    </>
  )
}
