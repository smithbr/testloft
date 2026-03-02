import React from 'react'
import styled from 'styled-components'
import { useParams } from 'react-router-dom'
import { useListTestCasesQuery } from '../api/testCasesApi'
import { TestCaseList } from '../components/testCase/TestCaseList'

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  text-transform: capitalize;
`

const Meta = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
`

export function SuitePage() {
  const { suiteName } = useParams<{ suiteName: string }>()
  const { data: testCases, isLoading } = useListTestCasesQuery(suiteName!, {
    skip: !suiteName,
  })

  return (
    <>
      <PageHeader>
        <div>
          <Title>{suiteName}</Title>
          {!isLoading && (
            <Meta>
              {testCases?.length ?? 0} test {testCases?.length === 1 ? 'case' : 'cases'}
            </Meta>
          )}
        </div>
      </PageHeader>

      <TestCaseList
        testCases={testCases}
        isLoading={isLoading}
        suiteName={suiteName!}
      />
    </>
  )
}
