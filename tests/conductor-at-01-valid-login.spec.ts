import { test, expect } from '@playwright/test'
import { openConductor, signInAsConductor } from './conductor.helpers'

test('AT-01: conductor signs in with the current demo credentials', async ({ page }) => {
  await openConductor(page)
  await signInAsConductor(page)

  await expect(page.getByRole('button', { name: 'Open camera' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Use demo QR' })).toBeVisible()
})
