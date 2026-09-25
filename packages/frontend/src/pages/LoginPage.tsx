import React from 'react'
import styled from 'styled-components'

const Page = styled.div`
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(0, 84, 161, 0.08), transparent 22%),
    linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
`

const Container = styled.div`
  max-width: 520px;
  width: 100%;
  padding: ${({ theme }) => theme.spacing[6]};
`

const LogoArea = styled.div`
  text-align: left;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`

const Wordmark = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[5]};
  color: ${({ theme }) => theme.colors.text.primary};
`

const Dot = styled.span`
  width: 10px;
  height: 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.text.primary};
`

const Title = styled.h1`
  font-size: clamp(40px, 7vw, ${({ theme }) => theme.typography.fontSize['4xl']});
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  line-height: 1.02;
  letter-spacing: -0.05em;
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`

const Subtitle = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  color: ${({ theme }) => theme.colors.text.muted};
  line-height: 1.7;
`

const Card = styled.div`
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
`

const CardTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: ${({ theme }) => theme.spacing[5]};
`

const OAuthButton = styled.a`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
  margin-bottom: ${({ theme }) => theme.spacing[3]};

  &:hover {
    background: ${({ theme }) => theme.colors.bg.surface};
    border-color: ${({ theme }) => theme.colors.text.primary};
  }

  &:last-child {
    margin-bottom: 0;
  }
`

const OAuthIcon = styled.span`
  position: absolute;
  left: ${({ theme }) => theme.spacing[4]};
  display: flex;
  align-items: center;
  font-size: 20px;
`

const Footer = styled.p`
  text-align: left;
  margin-top: ${({ theme }) => theme.spacing[5]};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.muted};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  letter-spacing: 0.08em;
  text-transform: uppercase;
`

export function LoginPage() {
  return (
    <Page>
      <Container>
        <LogoArea>
          <Wordmark>
            <Dot />
            testloft
          </Wordmark>
          <Title>Test case management that lives in your repo.</Title>
          <Subtitle>
            Sign in with the provider that already owns the source of truth, then manage suites,
            cases, runs, and analytics in the same visual language as the marketing site.
          </Subtitle>
        </LogoArea>

        <Card>
          <CardTitle>Sign in to continue</CardTitle>

          <OAuthButton href="/auth/github">
            <OAuthIcon>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </OAuthIcon>
            Continue with GitHub
          </OAuthButton>

          <OAuthButton href="/auth/gitlab">
            <OAuthIcon>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fc6d26">
                <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z" />
              </svg>
            </OAuthIcon>
            Continue with GitLab
          </OAuthButton>
        </Card>

        <Footer>Open-source · No database · Repo-native by default</Footer>
      </Container>
    </Page>
  )
}
