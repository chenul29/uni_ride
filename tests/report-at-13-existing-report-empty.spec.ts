import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { prepareFeedbackApp, signInAsAdmin } from './feedback.helpers'

test('AT-13: empty wallet activity report includes its no-records message', async ({ page }) => {
  await prepareFeedbackApp(page)
  await signInAsAdmin(page)

  const reportCard = page.locator('.report-card').filter({
    has: page.getByRole('heading', { name: 'Student Wallet Activity Report' }),
  })
  await reportCard.getByLabel('Student Wallet Activity Report date range').selectOption('Last 30 days')
  const downloadPromise = page.waitForEvent('download')
  await reportCard.getByRole('button', { name: 'Download Student Wallet Activity Report as PDF' }).click()
  const download = await downloadPromise
  const path = await download.path()
  if (!path) throw new Error('The empty wallet activity PDF was not saved.')
  const pdf = await readFile(path, 'latin1')

  expect(pdf).toContain('No wallet transactions were recorded during this period.')
})
