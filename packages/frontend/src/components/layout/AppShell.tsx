import React from 'react'
import styled from 'styled-components'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

const Grid = styled.div`
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 56px 1fr;
  height: 100vh;
  overflow: hidden;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-template-rows: 56px 1fr;
  }
`

const SidebarArea = styled.aside`
  grid-row: 1 / -1;
  overflow-y: auto;
  border-right: 1px solid ${({ theme }) => theme.colors.border.subtle};
  background: ${({ theme }) => theme.colors.bg.surface};

  @media (max-width: 768px) {
    display: none;
  }
`

const TopBarArea = styled.header`
  grid-column: 2;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.subtle};
  background: ${({ theme }) => theme.colors.bg.surface};

  @media (max-width: 768px) {
    grid-column: 1;
  }
`

const Content = styled.main`
  grid-column: 2;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing[6]};
  background: ${({ theme }) => theme.colors.bg.base};

  @media (max-width: 768px) {
    grid-column: 1;
  }
`

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <Grid>
      <SidebarArea>
        <Sidebar />
      </SidebarArea>
      <TopBarArea>
        <TopBar />
      </TopBarArea>
      <Content>{children}</Content>
    </Grid>
  )
}
