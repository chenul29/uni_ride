import { test, expect } from '@playwright/test'
import { openConductor, signInAsConductor } from './conductor.helpers'

test('AT-07: the current conductor flow accepts QR scans, not manually entered ticket codes', async ({ page }) => {
  await openConductor(page)
  await signInAsConductor(page)

  await expect(page.getByRole('button', { name: 'Open camera' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /ticket code/i })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Verify ticket' })).toHaveCount(0)
})
