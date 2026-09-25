import React from 'react'
import styled from 'styled-components'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import { useListSuitesQuery } from '../../api/suitesApi'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Spinner'

const Wrapper = styled(Card)`
  display: flex;
  flex-direction: column;
  height: calc(100vh - ${({ theme }) => theme.spacing[8]});
  padding: ${({ theme }) => theme.spacing[5]};
  background: rgba(255, 255, 255, 0.94);
  overflow: hidden;
`

const Brand = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`

const BrandRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing[2]};
`

const BrandCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`

const BrandTitle = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const BrandSubtle = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.colors.text.muted};
`

const LogoMark = styled.span`
  width: 10px;
  height: 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.text.primary};
  display: inline-flex;
`

const RepoCard = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
`

const RepoLabel = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.colors.text.muted};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`

const RepoName = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`

const RepoMeta = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
  margin-top: ${({ theme }) => theme.spacing[1]};
`

const SectionLabel = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: ${({ theme }) => theme.colors.text.muted};
  margin: ${({ theme }) => theme.spacing[5]} 0 ${({ theme }) => theme.spacing[2]};
`

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  text-decoration: none;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  background: ${({ theme }) => theme.colors.bg.elevated};

  &:hover {
    background: ${({ theme }) => theme.colors.bg.surface};
    border-color: ${({ theme }) => theme.colors.text.primary};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &.active {
    background: ${({ theme }) => theme.colors.bg.active};
    color: ${({ theme }) => theme.colors.text.primary};
    border-color: ${({ theme }) => theme.colors.text.primary};
  }
`

const NavIcon = styled.span`
  width: 8px;
  height: 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  display: grid;
  place-items: center;
  background: ${({ theme }) => theme.colors.text.primary};
  flex-shrink: 0;
`

const NavText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
`

const NavLabel = styled.span`
  color: inherit;
`

const NavHint = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text.muted};
`

const SuitesScroll = styled.div`
  overflow-y: auto;
  padding-right: ${({ theme }) => theme.spacing[1]};
`

const Avatar = styled.div`
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding-top: ${({ theme }) => theme.spacing[4]};
  border-top: 1px solid ${({ theme }) => theme.colors.border.default};
`

const AvatarCircle = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.bg.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  display: grid;
  place-items: center;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`

const AccountText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`

const Username = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const Provider = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  text-transform: capitalize;
`

const Count = styled.span`
  margin-left: auto;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  background: ${({ theme }) => theme.colors.bg.surface};
  padding: 3px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
`

interface SidebarProps {
  onNavigate?: () => void
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const user = useSelector((state: RootState) => state.auth.user)
  const hasRepo = !!user?.repoConfig
  const { data: suites, isLoading } = useListSuitesQuery(undefined, { skip: !hasRepo })
  const sortedSuites = [...(suites ?? [])].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <Wrapper>
      <Brand>
        <BrandRow>
          <LogoMark />
          <BrandCopy>
            <BrandTitle>testloft</BrandTitle>
            <BrandSubtle>git-native quality</BrandSubtle>
          </BrandCopy>
        </BrandRow>

        {user?.repoConfig && (
          <RepoCard>
            <RepoLabel>Active workspace</RepoLabel>
            <RepoName>
              {user.repoConfig.owner}/{user.repoConfig.repo}
            </RepoName>
            <RepoMeta>Branch {user.repoConfig.branch}</RepoMeta>
          </RepoCard>
        )}
      </Brand>

      <NavItem to="/dashboard" end onClick={onNavigate}>
        <NavIcon />
        <NavText>
          <NavLabel>Suites</NavLabel>
          <NavHint>Library and overview</NavHint>
        </NavText>
      </NavItem>

      {hasRepo && (
        <>
          <NavItem to="/runs" onClick={onNavigate}>
            <NavIcon />
            <NavText>
              <NavLabel>Runs</NavLabel>
              <NavHint>Execution history</NavHint>
            </NavText>
          </NavItem>
          <NavItem to="/analytics" onClick={onNavigate}>
            <NavIcon />
            <NavText>
              <NavLabel>Analytics</NavLabel>
              <NavHint>Reliability signals</NavHint>
            </NavText>
          </NavItem>
          <SectionLabel>Suites</SectionLabel>
          <SuitesScroll>
            {isLoading
              ? [1, 2, 3].map((i) => (
                  <Skeleton key={i} height="58px" style={{ marginBottom: '8px' } as React.CSSProperties} />
                ))
              : sortedSuites.map((suite) => (
                  <NavItem key={suite.slug} to={`/suite/${suite.slug}`} onClick={onNavigate}>
                    <NavIcon />
                    <NavText>
                      <NavLabel>{suite.name}</NavLabel>
                      <NavHint>{suite.testCaseCount} cases tracked</NavHint>
                    </NavText>
                    <Count>{suite.testCaseCount}</Count>
                  </NavItem>
                ))}
          </SuitesScroll>
        </>
      )}

      {user && (
        <Avatar>
          <AvatarCircle>{user.username[0]?.toUpperCase()}</AvatarCircle>
          <AccountText>
            <Username>{user.username}</Username>
            <Provider>{user.provider}</Provider>
          </AccountText>
        </Avatar>
      )}
    </Wrapper>
  )
}
