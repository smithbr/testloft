import React from 'react'
import styled from 'styled-components'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import { Button } from '../ui/Button'

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  padding: 0 ${({ theme }) => theme.spacing[6]};
  height: 100%;
`

const Breadcrumb = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  flex: 1;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.muted};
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
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`

const RepoPill = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[3]};
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.border.strong};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`

function useBreadcrumbs() {
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)
  const crumbs: { label: string; path: string }[] = []

  if (parts[0] === 'dashboard') {
    crumbs.push({ label: 'Dashboard', path: '/dashboard' })
  } else if (parts[0] === 'suite') {
    crumbs.push({ label: 'Dashboard', path: '/dashboard' })
    if (parts[1]) {
      crumbs.push({ label: parts[1], path: `/suite/${parts[1]}` })
    }
    if (parts[2] === 'new') {
      crumbs.push({ label: 'New Test Case', path: '' })
    } else if (parts[2] && parts[3] === 'edit') {
      crumbs.push({ label: 'Edit', path: '' })
    }
  } else if (parts[0] === 'setup') {
    crumbs.push({ label: 'Setup', path: '/setup' })
  }

  return crumbs
}

export function TopBar() {
  const user = useSelector((state: RootState) => state.auth.user)
  const navigate = useNavigate()
  const crumbs = useBreadcrumbs()
  const location = useLocation()

  const isSuitePage = location.pathname.match(/^\/suite\/([^/]+)$/)
  const suiteName = isSuitePage ? isSuitePage[1] : null

  return (
    <Bar>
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

      {user?.repoConfig && (
        <RepoPill onClick={() => navigate('/setup')}>
          📦 {user.repoConfig.owner}/{user.repoConfig.repo}
        </RepoPill>
      )}

      {suiteName && (
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(`/suite/${suiteName}/new`)}
        >
          + New Test Case
        </Button>
      )}
    </Bar>
  )
}
