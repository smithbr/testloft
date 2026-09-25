import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  background: transparent;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`

const SidebarArea = styled.aside`
  position: sticky;
  top: 0;
  height: 100vh;
  padding: ${({ theme }) => theme.spacing[4]};

  @media (max-width: 960px) {
    display: none;
  }
`

const MobileSidebar = styled.aside<{ $open: boolean }>`
  display: none;

  @media (max-width: 960px) {
    display: block;
    position: fixed;
    inset: 0 auto 0 0;
    width: min(86vw, 320px);
    padding: ${({ theme }) => theme.spacing[4]};
    background: ${({ theme }) => theme.colors.bg.base};
    transform: translateX(${({ $open }) => ($open ? '0' : '-110%')});
    transition: transform 0.24s ease;
    z-index: 40;
  }
`

const Backdrop = styled.button<{ $open: boolean }>`
  display: none;

  @media (max-width: 960px) {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    border: none;
    background: rgba(15, 23, 42, 0.12);
    z-index: 30;
  }
`

const MainArea = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[8]} 0;

  @media (max-width: 960px) {
    padding: ${({ theme }) => theme.spacing[3]};
  }
`

const TopBarArea = styled.header`
  position: sticky;
  top: ${({ theme }) => theme.spacing[4]};
  z-index: 20;
  margin-bottom: ${({ theme }) => theme.spacing[4]};

  @media (max-width: 960px) {
    top: ${({ theme }) => theme.spacing[3]};
  }
`

const Content = styled.main`
  min-width: 0;
  width: min(100%, 1180px);
  margin: 0 auto;
`

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  return (
    <Shell>
      <SidebarArea>
        <Sidebar />
      </SidebarArea>
      <MobileSidebar $open={mobileNavOpen}>
        <Sidebar onNavigate={() => setMobileNavOpen(false)} />
      </MobileSidebar>
      <Backdrop $open={mobileNavOpen} onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" />
      <MainArea>
        <TopBarArea>
          <TopBar onToggleNav={() => setMobileNavOpen((open) => !open)} />
        </TopBarArea>
        <Content>{children}</Content>
      </MainArea>
    </Shell>
  )
}
