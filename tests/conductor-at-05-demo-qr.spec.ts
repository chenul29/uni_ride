import { test, expect } from '@playwright/test'
import { captureDemoQr, openConductor } from './conductor.helpers'

test('AT-05: demo QR is marked as captured and shows the optional facility code', async ({ page }) => {
  await openConductor(page)
  await captureDemoQr(page)

  await expect(page.getByText('Valid ticket QR scanned')).toBeVisible()
  await expect(page.getByLabel('6-digit facility code (optional)')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Verify ticket' })).toBeVisible()
})
