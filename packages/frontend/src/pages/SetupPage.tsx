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
  background: ${({ theme }) => theme.colors.bg.base};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[6]};
`

const Container = styled.div`
  max-width: 560px;
  width: 100%;
`

const Header = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
`

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`

const Card = styled.div`
  background: ${({ theme }) => theme.colors.bg.surface};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[6]};
`

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing[6]};
`

export function SetupPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { data: repos, isLoading: reposLoading } = useListReposQuery()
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

  const selectedRepo = repos?.find((r) => r.fullName === selectedFullName)

  return (
    <Page>
      <Container>
        <Header>
          <Title>Connect your repository</Title>
          <Subtitle>
            Select the GitHub or GitLab repository where your test cases will be stored.
            Testloft will create a <code>testloft/suites/</code> directory.
          </Subtitle>
        </Header>

        <Card>
          {reposLoading ? (
            <SpinnerWrapper>
              <Spinner size={24} />
            </SpinnerWrapper>
          ) : (
            <form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Repository</Label>
                <Select
                  value={selectedFullName}
                  onChange={(e) => {
                    setSelectedFullName(e.target.value)
                    const repo = repos?.find((r) => r.fullName === e.target.value)
                    if (repo) setBranch(repo.defaultBranch)
                  }}
                >
                  <option value="">Select a repository…</option>
                  {repos?.map((r) => (
                    <option key={r.id} value={r.fullName}>
                      {r.fullName} {r.private ? '🔒' : ''}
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

              <Actions>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!selectedFullName || saving}
                >
                  {saving ? 'Connecting…' : 'Connect Repository'}
                </Button>
              </Actions>
            </form>
          )}
        </Card>
      </Container>
    </Page>
  )
}
