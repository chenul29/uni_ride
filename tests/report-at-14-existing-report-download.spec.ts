import { test, expect } from '@playwright/test'
import { prepareFeedbackApp, signInAsAdmin } from './feedback.helpers'

test('AT-14: wallet activity report downloads as a named PDF', async ({ page }) => {
  await prepareFeedbackApp(page)
  await signInAsAdmin(page)

  const reportCard = page.locator('.report-card').filter({
    has: page.getByRole('heading', { name: 'Student Wallet Activity Report' }),
  })
  const downloadPromise = page.waitForEvent('download')
  await reportCard.getByRole('button', { name: 'Download Student Wallet Activity Report as PDF' }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toMatch(
    /^uniride-student-wallet-activity-\d{4}-\d{2}-\d{2}\.pdf$/,
  )
})
