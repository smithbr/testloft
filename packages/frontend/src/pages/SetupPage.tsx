import React, { useState } from 'react'
import styled from 'styled-components'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { useListReposQuery } from '../api/reposApi'
import { useSaveRepoMutation } from '../api/authApi'
import { setUser } from '../store/authSlice'
import { useGetMeQuery } from '../api/authApi'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Label, FormGroup, Input } from '../components/ui/Input'
import { Spinner, SpinnerWrapper } from '../components/ui/Spinner'

const Page = styled.div`
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(0, 84, 161, 0.08), transparent 22%),
    linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[6]};
`

const Container = styled.div`
  max-width: 620px;
  width: 100%;
`

const Header = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`

const Eyebrow = styled.div`
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.text.muted};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`

const Title = styled.h1`
  font-size: clamp(36px, 7vw, ${({ theme }) => theme.typography.fontSize['4xl']});
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  line-height: 1.02;
  letter-spacing: -0.05em;
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  line-height: 1.7;
`

const Card = styled.div`
  background: ${({ theme }) => theme.colors.bg.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
`

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing[6]};
`

const RepoNote = styled.p`
  margin-top: ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

export function SetupPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { data: repos, isLoading: reposLoading, isError: reposError } = useListReposQuery()
  const [saveRepo, { isLoading: saving }] = useSaveRepoMutation()
  const { refetch } = useGetMeQuery()

  const [selectedFullName, setSelectedFullName] = useState('')
  const [branch, setBranch] = useState('main')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFullName) return

    const [owner, repo] = selectedFullName.split('/')
    try {
      await saveRepo({ owner, repo, branch }).unwrap()
      const { data: user } = await refetch()
      if (user) dispatch(setUser(user))
      toast.success('Repository connected!')
      navigate('/dashboard')
    } catch {
      toast.error('Failed to save repository config')
    }
  }

  const selectedRepo = repos?.find((repo) => repo.fullName === selectedFullName)

  return (
    <Page>
      <Container>
        <Header>
          <Eyebrow>Repository setup</Eyebrow>
          <Title>Connect the repository behind your quality system.</Title>
          <Subtitle>
            Choose the repo and branch where Testloft will read and write test definitions. The app
            stores suites under <code>testloft/suites/</code> and keeps the workflow versioned from
            day one.
          </Subtitle>
        </Header>

        <Card>
          {reposLoading ? (
            <SpinnerWrapper>
              <Spinner size={24} />
            </SpinnerWrapper>
          ) : reposError ? (
            <p style={{ color: '#dc2626', fontSize: '0.875rem' }}>
              Failed to load repositories. Your session may have expired. Try signing in again and
              check the backend logs for more detail.
            </p>
          ) : (
            <form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Repository</Label>
                <Select
                  value={selectedFullName}
                  onChange={(e) => {
                    setSelectedFullName(e.target.value)
                    const repo = repos?.find((item) => item.fullName === e.target.value)
                    if (repo) setBranch(repo.defaultBranch)
                  }}
                >
                  <option value="">Select a repository…</option>
                  {repos?.map((repo) => (
                    <option key={repo.id} value={repo.fullName}>
                      {repo.fullName} {repo.private ? 'private' : 'public'}
                    </option>
                  ))}
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>Branch</Label>
                <Input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main"
                />
              </FormGroup>

              {selectedRepo && (
                <RepoNote>
                  Default branch detected as <strong>{selectedRepo.defaultBranch}</strong>. You can
                  point Testloft somewhere else if your workflow requires it.
                </RepoNote>
              )}

              <Actions>
                <Button type="submit" variant="primary" disabled={!selectedFullName || saving}>
                  {saving ? 'Connecting…' : 'Connect repository'}
                </Button>
              </Actions>
            </form>
          )}
        </Card>
      </Container>
    </Page>
  )
}
