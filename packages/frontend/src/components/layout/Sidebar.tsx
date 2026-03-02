import React from 'react'
import styled, { useTheme } from 'styled-components'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import { useListSuitesQuery } from '../../api/suitesApi'
import { Skeleton } from '../ui/Spinner'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: ${({ theme }) => theme.spacing[4]};
`

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[2]} 0;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const LogoMark = styled.span`
  background: ${({ theme }) => theme.colors.accent.base};
  color: #fff;
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 2px 8px;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

const SectionLabel = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.text.muted};
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[2]};
  margin-top: ${({ theme }) => theme.spacing[4]};
`

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  transition: all 0.15s ease;
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.colors.bg.hover};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &.active {
    background: ${({ theme }) => theme.colors.accent.muted};
    color: ${({ theme }) => theme.colors.accent.base};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  }
`

const Avatar = styled.div`
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]};
  border-top: 1px solid ${({ theme }) => theme.colors.border.subtle};
`

const AvatarImg = styled.img`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.full};
`

const Username = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`

const Count = styled.span`
  margin-left: auto;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  background: ${({ theme }) => theme.colors.bg.elevated};
  padding: 1px 6px;
  border-radius: ${({ theme }) => theme.radii.full};
`

export function Sidebar() {
  const theme = useTheme()
  const user = useSelector((state: RootState) => state.auth.user)
  const hasRepo = !!user?.repoConfig
  const { data: suites, isLoading } = useListSuitesQuery(undefined, { skip: !hasRepo })

  return (
    <Wrapper>
      <Logo>
        <LogoMark>TL</LogoMark>
        Testloft
      </Logo>

      <NavItem to="/dashboard" end>
        <span>🏠</span> Dashboard
      </NavItem>

      {hasRepo && (
        <>
          <SectionLabel>Suites</SectionLabel>
          {isLoading
            ? [1, 2, 3].map((i) => (
                <Skeleton key={i} height="32px" style={{ marginBottom: '4px' } as React.CSSProperties} />
              ))
            : suites?.map((suite) => (
                <NavItem key={suite.slug} to={`/suite/${suite.slug}`}>
                  <span>📁</span>
                  {suite.name}
                  <Count>{suite.testCaseCount}</Count>
                </NavItem>
              ))}
        </>
      )}

      {user && (
        <Avatar>
          {user.avatarUrl ? (
            <AvatarImg src={user.avatarUrl} alt={user.username} />
          ) : (
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: theme.colors.accent.base,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                color: '#fff',
              }}
            >
              {user.username[0]?.toUpperCase()}
            </div>
          )}
          <Username>{user.username}</Username>
        </Avatar>
      )}
    </Wrapper>
  )
}
