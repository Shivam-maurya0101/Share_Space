import { expect, test } from '@playwright/test'
import { loginAs, resetApp } from './helpers'

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
]

for (const viewport of viewports) {
  test(`explore remains usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await resetApp(page)
    await loginAs(page, 'maya.chen@riverside.edu')
    await page.goto('/explore')
    await expect(page.getByRole('heading', { name: 'Campus catalogue' })).toBeVisible()
    if (viewport.width < 1024) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await expect(page.getByRole('link', { name: 'My Bookings' })).toBeVisible()
    }
  })
}
