import { test, expect } from '@playwright/test'
import { captureDemoQr, openConductor } from './conductor.helpers'

test('AT-06: after a QR is captured, the scanner cannot capture another until reset', async ({ page }) => {
  await openConductor(page)
  await captureDemoQr(page)

  await expect(page.getByRole('button', { name: 'Use demo QR' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open camera' })).toHaveCount(0)
})
