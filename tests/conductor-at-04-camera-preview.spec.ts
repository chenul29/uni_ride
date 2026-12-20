import { test, expect } from '@playwright/test'
import { openConductor, signInAsConductor } from './conductor.helpers'

test('AT-04: camera scanner area opens with the fake camera enabled', async ({ page }) => {
  await openConductor(page)
  await signInAsConductor(page)
  await page.getByRole('button', { name: 'Open camera' }).click()

  await expect(page.locator('#qr-reader')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close camera' })).toBeVisible()
})
