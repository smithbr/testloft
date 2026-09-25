import React from 'react'
import styled from 'styled-components'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const Bar = styled(Card)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);

  @media (max-width: 960px) {
    flex-wrap: wrap;
  }
`

const Primary = styled.div`
  min-width: 0;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
`

const Wordmark = styled.div`
  display: none;
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};

  @media (max-width: 960px) {
    display: inline-flex;
  }
`

const MenuButton = styled(Button)`
  display: none;

  @media (max-width: 960px) {
    display: inline-flex;
  }
`

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`

const Breadcrumb = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
  flex-wrap: wrap;
`

const BreadcrumbLink = styled(Link)`
  color: ${({ theme }) => theme.colors.text.secondary};
  text-decoration: none;
  &:hover { color: ${({ theme }) => theme.colors.text.primary}; }
`

const BreadcrumbSep = styled.span`
  color: ${({ theme }) => theme.colors.border.strong};
`

const BreadcrumbCurrent = styled.span`
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`

const Context = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.text.muted};
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  margin-left: auto;

  @media (max-width: 960px) {
    width: 100%;
    justify-content: space-between;
  }
`

const RepoPill = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[3]};
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.text.primary};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`

interface TopBarProps {
  onToggleNav: () => void
}

function useBreadcrumbs() {
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)
  const crumbs: { label: string; path: string }[] = []
  const humanize = (value: string) =>
    value
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())

  if (parts[0] === 'dashboard') {
    crumbs.push({ label: 'Suites', path: '/dashboard' })
  } else if (parts[0] === 'suite') {
    crumbs.push({ label: 'Suites', path: '/dashboard' })
    if (parts[1]) {
      crumbs.push({ label: humanize(parts[1]), path: `/suite/${parts[1]}` })
    }
    if (parts[2] === 'new') {
      crumbs.push({ label: 'New case', path: '' })
    } else if (parts[2] && parts[3] === 'edit') {
      crumbs.push({ label: 'Edit case', path: '' })
    } else if (parts[2]) {
      crumbs.push({ label: 'Case detail', path: '' })
    }
  } else if (parts[0] === 'setup') {
    crumbs.push({ label: 'Repository setup', path: '/setup' })
  } else if (parts[0] === 'runs') {
    crumbs.push({ label: 'Runs', path: '/runs' })
    if (parts[1]) crumbs.push({ label: 'Run detail', path: '' })
  } else if (parts[0] === 'analytics') {
    crumbs.push({ label: 'Analytics', path: '/analytics' })
  }

  return crumbs
}

export function TopBar({ onToggleNav }: TopBarProps) {
  const user = useSelector((state: RootState) => state.auth.user)
  const navigate = useNavigate()
  const crumbs = useBreadcrumbs()
  const location = useLocation()

  const isSuitePage = location.pathname.match(/^\/suite\/([^/]+)$/)
  const suiteName = isSuitePage ? isSuitePage[1] : null

  const sectionLabel =
    location.pathname.startsWith('/runs')
      ? 'Delivery'
      : location.pathname.startsWith('/analytics')
        ? 'Insights'
        : location.pathname.startsWith('/suite')
          ? 'Library'
          : 'Workspace'

  return (
    <Bar>
      <Primary>
        <MenuButton variant="secondary" size="sm" onClick={onToggleNav}>
          Menu
        </MenuButton>
        <Wordmark>testloft</Wordmark>
        <TitleBlock>
          <Context>{sectionLabel}</Context>
          <Breadcrumb>
            {crumbs.map((crumb, i) => (
              <React.Fragment key={crumb.path || crumb.label}>
                {i > 0 && <BreadcrumbSep>/</BreadcrumbSep>}
                {i < crumbs.length - 1 && crumb.path ? (
                  <BreadcrumbLink to={crumb.path}>{crumb.label}</BreadcrumbLink>
                ) : (
                  <BreadcrumbCurrent>{crumb.label}</BreadcrumbCurrent>
                )}
              </React.Fragment>
            ))}
          </Breadcrumb>
        </TitleBlock>
      </Primary>

      <Actions>
        {user?.repoConfig && (
          <RepoPill onClick={() => navigate('/setup')}>
            Workspace {user.repoConfig.owner}/{user.repoConfig.repo}
          </RepoPill>
        )}

        {suiteName && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/suite/${suiteName}/new`)}
          >
            New test case
          </Button>
        )}
      </Actions>
    </Bar>
  )
}
