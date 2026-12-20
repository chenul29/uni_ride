import { test, expect } from '@playwright/test'
import { prepareFeedbackApp } from './feedback.helpers'

test('AT-15: current app lets a signed-in student open the admin reports dashboard directly', async ({ page }) => {
  await prepareFeedbackApp(page)
  await page.goto('/admin/dashboard')

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Student Wallet Activity Report' })).toBeVisible()
})
