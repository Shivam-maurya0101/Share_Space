import { expect, test } from '@playwright/test'
import { loginAs, resetApp } from './helpers'

test.beforeEach(async ({ page }) => {
  await resetApp(page)
})

test('student cannot open the admin console', async ({ page }) => {
  await loginAs(page, 'maya.chen@riverside.edu')
  await page.goto('/admin')
  await expect(page.getByText('Permission denied')).toBeVisible()
})

test('owner lands on the owner desk', async ({ page }) => {
  await loginAs(page, 'priya.raman@riverside.edu')
  await expect(page).toHaveURL(/owner\/dashboard/)
  await expect(page.getByRole('heading', { name: 'Owner desk' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Booking Requests', exact: true })).toBeVisible()
})

test('manager can open incidents and not users', async ({ page }) => {
  await loginAs(page, 'nina.voss@riverside.edu')
  await expect(page).toHaveURL(/\/manager$/)
  await page.getByRole('link', { name: 'Incidents', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Incident desk' })).toBeVisible()
  await page.goto('/admin/users')
  await expect(page.getByText('Permission denied')).toBeVisible()
})

test('administrator can open analytics', async ({ page }) => {
  await loginAs(page, 'admin@riverside.edu')
  await page.getByRole('link', { name: 'Analytics', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Usage analytics' })).toBeVisible()
})
