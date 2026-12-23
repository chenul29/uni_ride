import { test, expect } from '@playwright/test'
import { openConductor } from './conductor.helpers'

test('AT-02: wrong conductor password shows an error and stays on login', async ({ page }) => {
  await openConductor(page)
  await page.getByLabel('Username').fill('conductor')
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('alert')).toHaveText('Invalid username or password.')
  await expect(page.getByRole('heading', { name: 'Conductor login' })).toBeVisible()
})
