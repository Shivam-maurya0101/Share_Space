import { expect, test } from '@playwright/test'
import { loginAs, resetApp } from './helpers'

test.beforeEach(async ({ page }) => {
  await resetApp(page)
  await loginAs(page, 'maya.chen@riverside.edu')
})

test('student can search the catalogue', async ({ page }) => {
  await page.goto('/explore?q=Canon')
  await expect(page.getByRole('heading', { name: /Canon EOS/ })).toBeVisible()
})

test('student booking history lists the active camera loan', async ({ page }) => {
  await page.getByRole('link', { name: 'My Bookings', exact: true }).click()
  await page.getByRole('tab', { name: 'Active' }).click()
  await expect(page.getByText('Canon EOS R6 Mark II')).toBeVisible()
})
