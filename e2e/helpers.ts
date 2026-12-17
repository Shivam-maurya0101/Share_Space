import { expect, type Page } from '@playwright/test'

export async function resetApp(page: Page) {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.removeItem('sharespace.mock.v1')
    localStorage.removeItem('sharespace.session')
  })
  await page.reload()
  await expect(page.getByRole('link', { name: /SHARESPACE/i }).first()).toBeVisible()
}

export async function loginAs(page: Page, email: string) {
  await page.goto('/login')
  await page.getByRole('button', { name: email }).click()
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

export async function openNav(page: Page, name: string) {
  const desktop = page.locator('aside').getByRole('link', { name, exact: true })
  if (await desktop.isVisible()) {
    await desktop.click()
    return
  }
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('dialog').getByRole('link', { name, exact: true }).click()
}

export async function signOut(page: Page) {
  const desktop = page.getByRole('button', { name: 'Sign out' }).first()
  if (!(await desktop.isVisible())) {
    await page.getByRole('button', { name: 'Open navigation' }).click()
  }
  await page.getByRole('button', { name: 'Sign out' }).last().click()
  await expect(page).toHaveURL(/login/)
}
