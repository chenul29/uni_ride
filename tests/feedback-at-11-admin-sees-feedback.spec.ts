import { test, expect } from '@playwright/test'
import { prepareFeedbackApp, type FeedbackRecord } from './feedback.helpers'

test('AT-11: admin sees submitted feedback, its rating, and comment', async ({ page }) => {
  const seededFeedback: FeedbackRecord = {
    id: 'test-feedback-at-09',
    student_name: 'Test Student',
    feedback: 'Bus was on time',
    rating: 4,
    created_at: '2026-11-18T12:00:00.000Z',
  }
  await prepareFeedbackApp(page, [seededFeedback])
  await page.goto('/admin')
  await page.getByPlaceholder('admin@uniride.lk').fill('admin@example.test')
  await page.locator('input[type="password"]').fill('test-password')
  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(page).toHaveURL(/\/admin\/dashboard$/)
  const feedbackPanel = page.locator('#feedback')
  await expect(feedbackPanel.getByText('"Bus was on time"')).toBeVisible()
  await expect(feedbackPanel.getByText('Test Student')).toBeVisible()
  await expect(feedbackPanel.locator('.feedback-meta .stars > span')).toHaveText('★')
})
