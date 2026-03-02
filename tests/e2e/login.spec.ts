import { test, expect } from '@playwright/test'

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000')
  })

  test('navigating to / redirects to /login', async ({ page }) => {
    await expect(page).toHaveURL(/\/login/)
  })

  test('has visible "Continue with GitHub" button', async ({ page }) => {
    await expect(page.getByText('Continue with GitHub')).toBeVisible()
  })

  test('has visible "Continue with GitLab" button', async ({ page }) => {
    await expect(page.getByText('Continue with GitLab')).toBeVisible()
  })

  test('GitHub button links to /auth/github', async ({ page }) => {
    const link = page.getByText('Continue with GitHub')
    await expect(link).toHaveAttribute('href', '/auth/github')
  })
})
