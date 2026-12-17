import { expect, test } from '@playwright/test'
import { loginAs, resetApp } from './helpers'

test.beforeEach(async ({ page }) => {
  await resetApp(page)
})

test('student can sign in and is sent to the student desk', async ({ page }) => {
  await loginAs(page, 'maya.chen@riverside.edu')
  await expect(page).toHaveURL(/dashboard/)
  await expect(page.getByRole('heading', { name: /Hello, Maya/ })).toBeVisible()
})

test('invalid credentials stay on login', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('College email').fill('maya.chen@riverside.edu')
  await page.getByLabel('Password').fill('wrongpass')
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page.getByRole('alert')).toContainText(/incorrect/i)
})
