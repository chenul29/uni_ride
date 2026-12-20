import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { prepareFeedbackApp, signInAsAdmin, type WalletTransactionRecord } from './feedback.helpers'

test('AT-12: wallet activity PDF includes transactions in the selected range', async ({ page }) => {
  const transaction: WalletTransactionRecord = {
    booking_token: 'URREPORT12',
    route: 'Campus to City',
    tickets: 1,
    payment_method: 'Card',
    amount: 500,
    balance_after: 500,
    status: 'completed',
    created_at: new Date().toISOString(),
  }
  await prepareFeedbackApp(page, [], [transaction])
  await signInAsAdmin(page)

  const reportCard = page.locator('.report-card').filter({
    has: page.getByRole('heading', { name: 'Student Wallet Activity Report' }),
  })
  await reportCard.getByLabel('Student Wallet Activity Report date range').selectOption('Last 30 days')
  const downloadPromise = page.waitForEvent('download')
  await reportCard.getByRole('button', { name: 'Download Student Wallet Activity Report as PDF' }).click()
  const download = await downloadPromise
  const path = await download.path()
  if (!path) throw new Error('The wallet activity PDF was not saved.')
  const pdf = await readFile(path, 'latin1')

  expect(pdf).toContain('URREPORT12')
  expect(pdf).toContain('Campus to City')
})
