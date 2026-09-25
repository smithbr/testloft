import React, { useState, useRef, useEffect } from 'react'
import styled from 'styled-components'
import { useNavigate } from 'react-router-dom'
import { TestCase } from '@testloft/shared'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'

const StyledCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  position: relative;
`

const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[2]};
`

const Title = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 1.1;
  letter-spacing: -0.03em;
`

const IdText = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
`

const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[1]};
`

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[1]};
`

const MenuButton = styled.button`
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  color: ${({ theme }) => theme.colors.text.muted};
  cursor: pointer;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  line-height: 1;
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.12em;
  flex-shrink: 0;

  &:hover {
    background: ${({ theme }) => theme.colors.bg.active};
    border-color: ${({ theme }) => theme.colors.text.primary};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`

const Dropdown = styled.div`
  position: absolute;
  top: 52px;
  right: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  z-index: 100;
  min-width: 140px;
  overflow: hidden;
`

const DropdownItem = styled.button<{ danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  width: 100%;
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  background: none;
  border: none;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ danger, theme }) => (danger ? '#ef4444' : theme.colors.text.primary)};
  cursor: pointer;
  text-align: left;

  &:hover {
    background: ${({ theme, danger }) =>
      danger ? 'rgba(239, 68, 68, 0.08)' : theme.colors.bg.surface};
  }
`

const Summary = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: 1.7;
  margin: 0;
`

interface TestCaseCardProps {
  testCase: TestCase
  suiteName: string
  onDelete: (tc: TestCase) => void
}

export function TestCaseCard({ testCase, suiteName, onDelete }: TestCaseCardProps) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const encodedPath = encodeURIComponent(testCase.filePath)

  function handleCardClick(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest('[data-menu]')) return
    navigate(`/suite/${suiteName}/${encodedPath}`)
  }

  return (
    <StyledCard hoverable onClick={handleCardClick}>
      <CardHeader>
        <div>
          <IdText>{testCase.id}</IdText>
          <Title style={{ marginTop: '4px' }}>{testCase.title}</Title>
        </div>
        <div ref={menuRef} data-menu>
          <MenuButton
            onClick={(e) => {
              e.stopPropagation()
              setMenuOpen((v) => !v)
            }}
          >
            Manage
          </MenuButton>
          {menuOpen && (
            <Dropdown>
              <DropdownItem
                onClick={(e) => {
                  e.stopPropagation()
                  setMenuOpen(false)
                  navigate(`/suite/${suiteName}/${encodedPath}/edit`)
                }}
              >
                Edit
              </DropdownItem>
              <DropdownItem
                danger
                onClick={(e) => {
                  e.stopPropagation()
                  setMenuOpen(false)
                  onDelete(testCase)
                }}
              >
                Delete
              </DropdownItem>
            </Dropdown>
          )}
        </div>
      </CardHeader>

      <Summary>
        {testCase.automationStatus === 'automated'
          ? 'Already connected to automation and ready to review alongside execution data.'
          : 'Maintained as a manual test case with repo-backed metadata and markdown steps.'}
      </Summary>

      <Badges>
        <Badge variant="status" value={testCase.status}>
          {testCase.status}
        </Badge>
        <Badge variant="priority" value={testCase.priority}>
          {testCase.priority}
        </Badge>
        <Badge variant="type" value={testCase.type}>
          {testCase.type}
        </Badge>
      </Badges>

      {testCase.tags.length > 0 && (
        <Tags>
          {testCase.tags.map((tag) => (
            <Badge key={tag} variant="tag" value={tag}>
              {tag}
            </Badge>
          ))}
        </Tags>
      )}
    </StyledCard>
  )
}
