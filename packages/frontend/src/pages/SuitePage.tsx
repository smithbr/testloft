import React from 'react'
import styled from 'styled-components'
import { useParams } from 'react-router-dom'
import { useListTestCasesQuery } from '../api/testCasesApi'
import { TestCaseList } from '../components/testCase/TestCaseList'
import {
  Eyebrow,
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
} from '../components/layout/PagePrimitives'

const Meta = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
`

export function SuitePage() {
  const { suiteName } = useParams<{ suiteName: string }>()
  const { data: testCases, isLoading } = useListTestCasesQuery(suiteName!, {
    skip: !suiteName,
  })
  const prettySuiteName = suiteName
    ?.replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
  const activeCount = testCases?.filter((testCase) => testCase.status === 'active').length ?? 0
  const automatedCount = testCases?.filter((testCase) => testCase.automationStatus === 'automated').length ?? 0
  const highPriorityCount =
    testCases?.filter((testCase) => ['critical', 'high'].includes(testCase.priority)).length ?? 0

  return (
    <PageStack>
      <PageHeader>
        <HeaderCopy>
          <Eyebrow>Suite</Eyebrow>
          <PageTitle>{prettySuiteName}</PageTitle>
          <PageSubtitle>
            Review every case in this suite, prioritise what matters, and keep the library readable
            enough to scan at a glance.
          </PageSubtitle>
        </HeaderCopy>
      </PageHeader>

      <MetricsGrid>
        <MetricCard>
          <div>
            <MetricLabel>Total cases</MetricLabel>
            <MetricValue>{testCases?.length ?? 0}</MetricValue>
          </div>
          <MetricHint>Markdown-backed coverage currently assigned to this suite.</MetricHint>
        </MetricCard>
        <MetricCard>
          <div>
            <MetricLabel>Active</MetricLabel>
            <MetricValue>{activeCount}</MetricValue>
          </div>
          <MetricHint>Cases marked active and ready for routine execution.</MetricHint>
        </MetricCard>
        <MetricCard>
          <div>
            <MetricLabel>Automated</MetricLabel>
            <MetricValue>{automatedCount}</MetricValue>
          </div>
          <MetricHint>Cases already linked to automated coverage or execution.</MetricHint>
        </MetricCard>
        <MetricCard>
          <div>
            <MetricLabel>High priority</MetricLabel>
            <MetricValue>{highPriorityCount}</MetricValue>
          </div>
          <MetricHint>Critical and high-priority cases that deserve fastest visibility.</MetricHint>
        </MetricCard>
      </MetricsGrid>

      <TestCaseList
        testCases={testCases}
        isLoading={isLoading}
        suiteName={suiteName!}
      />
      {!isLoading && (
        <Meta>
          {testCases?.length ?? 0} test {testCases?.length === 1 ? 'case' : 'cases'}
        </Meta>
      )}
    </PageStack>
  )
}
