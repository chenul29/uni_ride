import { test, expect } from '@playwright/test'
import { prepareFeedbackApp } from './feedback.helpers'

test('AT-09: student submits four-star feedback successfully', async ({ page }) => {
  const savedFeedback = await prepareFeedbackApp(page)
  await page.getByRole('button', { name: 'Add Your Feedback' }).click()
  await page.getByRole('textbox', { name: 'Student name' }).fill('Test Student')
  await page.getByRole('textbox', { name: 'Feedback' }).fill('Bus was on time')
  await page.getByRole('button', { name: '4 stars' }).click()
  await page.getByRole('button', { name: 'Submit feedback' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you for your feedback' })).toBeVisible()
  expect(savedFeedback).toContainEqual(expect.objectContaining({
    student_name: 'Test Student',
    feedback: 'Bus was on time',
    rating: 4,
  }))
})
