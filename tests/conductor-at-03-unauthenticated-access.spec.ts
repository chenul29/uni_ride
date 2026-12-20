import { test, expect } from '@playwright/test'
import { openConductor } from './conductor.helpers'

test('AT-03: unauthenticated visit to the conductor route shows the login gate', async ({ page }) => {
  await openConductor(page)

  await expect(page.getByLabel('Username')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Verify a student ticket' })).toHaveCount(0)
})
