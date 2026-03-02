import React from 'react'
import styled from 'styled-components'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import moment from 'moment'
import { TestCase } from '@testloft/shared'
import { Badge } from '../ui/Badge'

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: ${({ theme }) => theme.spacing[6]};

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`

const Main = styled.div``

const MarkdownBody = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 1.8;

  h1, h2, h3, h4 {
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    margin: ${({ theme }) => theme.spacing[4]} 0 ${({ theme }) => theme.spacing[2]};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  h2 { font-size: ${({ theme }) => theme.typography.fontSize.lg}; }
  h3 { font-size: ${({ theme }) => theme.typography.fontSize.base}; }

  p { margin-bottom: ${({ theme }) => theme.spacing[3]}; }

  ol, ul {
    padding-left: ${({ theme }) => theme.spacing[5]};
    margin-bottom: ${({ theme }) => theme.spacing[3]};
  }

  li { margin-bottom: ${({ theme }) => theme.spacing[1]}; }

  code {
    font-family: ${({ theme }) => theme.typography.fontFamily.mono};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    background: ${({ theme }) => theme.colors.bg.elevated};
    padding: 1px 4px;
    border-radius: ${({ theme }) => theme.radii.sm};
    color: ${({ theme }) => theme.colors.accent.base};
  }

  pre {
    background: ${({ theme }) => theme.colors.bg.elevated};
    border: 1px solid ${({ theme }) => theme.colors.border.subtle};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.spacing[4]};
    overflow-x: auto;
    margin-bottom: ${({ theme }) => theme.spacing[3]};

    code {
      background: none;
      padding: 0;
      color: ${({ theme }) => theme.colors.text.primary};
    }
  }

  blockquote {
    border-left: 3px solid ${({ theme }) => theme.colors.accent.base};
    padding-left: ${({ theme }) => theme.spacing[4]};
    color: ${({ theme }) => theme.colors.text.secondary};
    margin: ${({ theme }) => theme.spacing[3]} 0;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: ${({ theme }) => theme.spacing[4]};
  }

  th, td {
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
    border: 1px solid ${({ theme }) => theme.colors.border.subtle};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
  }

  th {
    background: ${({ theme }) => theme.colors.bg.elevated};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  }
`

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`

const InfoPanel = styled.div`
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[4]};
`

const InfoRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[1]};
  padding: ${({ theme }) => theme.spacing[2]} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.subtle};

  &:last-child {
    border-bottom: none;
  }
`

const InfoLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.text.muted};
`

const InfoValue = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
`

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[1]};
`

const EmptyBody = styled.div`
  color: ${({ theme }) => theme.colors.text.muted};
  font-style: italic;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  padding: ${({ theme }) => theme.spacing[4]} 0;
`

interface TestCaseDetailProps {
  testCase: TestCase
}

export function TestCaseDetail({ testCase }: TestCaseDetailProps) {
  return (
    <Layout>
      <Main>
        {testCase.body ? (
          <MarkdownBody>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{testCase.body}</ReactMarkdown>
          </MarkdownBody>
        ) : (
          <EmptyBody>No steps or body content yet.</EmptyBody>
        )}
      </Main>

      <Sidebar>
        <InfoPanel>
          <InfoRow>
            <InfoLabel>Status</InfoLabel>
            <Badge variant="status" value={testCase.status}>
              {testCase.status}
            </Badge>
          </InfoRow>

          <InfoRow>
            <InfoLabel>Priority</InfoLabel>
            <Badge variant="priority" value={testCase.priority}>
              {testCase.priority}
            </Badge>
          </InfoRow>

          <InfoRow>
            <InfoLabel>Type</InfoLabel>
            <Badge variant="type" value={testCase.type}>
              {testCase.type}
            </Badge>
          </InfoRow>

          <InfoRow>
            <InfoLabel>Automation</InfoLabel>
            <Badge variant="automation" value={testCase.automationStatus}>
              {testCase.automationStatus}
            </Badge>
          </InfoRow>

          {testCase.tags.length > 0 && (
            <InfoRow>
              <InfoLabel>Tags</InfoLabel>
              <Tags>
                {testCase.tags.map((tag) => (
                  <Badge key={tag} variant="tag" value={tag}>
                    #{tag}
                  </Badge>
                ))}
              </Tags>
            </InfoRow>
          )}

          {testCase.preconditions && (
            <InfoRow>
              <InfoLabel>Preconditions</InfoLabel>
              <InfoValue>{testCase.preconditions}</InfoValue>
            </InfoRow>
          )}

          {testCase.expectedResult && (
            <InfoRow>
              <InfoLabel>Expected Result</InfoLabel>
              <InfoValue>{testCase.expectedResult}</InfoValue>
            </InfoRow>
          )}

          <InfoRow>
            <InfoLabel>Created by</InfoLabel>
            <InfoValue>{testCase.createdBy}</InfoValue>
          </InfoRow>

          <InfoRow>
            <InfoLabel>Created</InfoLabel>
            <InfoValue title={testCase.createdAt}>
              {moment(testCase.createdAt).fromNow()}
            </InfoValue>
          </InfoRow>

          <InfoRow>
            <InfoLabel>Updated</InfoLabel>
            <InfoValue title={testCase.updatedAt}>
              {moment(testCase.updatedAt).fromNow()}
            </InfoValue>
          </InfoRow>

          <InfoRow>
            <InfoLabel>ID</InfoLabel>
            <InfoValue style={{ fontFamily: 'monospace', fontSize: '12px' }}>
              {testCase.id}
            </InfoValue>
          </InfoRow>
        </InfoPanel>
      </Sidebar>
    </Layout>
  )
}
