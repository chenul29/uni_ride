import { test, expect } from '@playwright/test'
import { prepareFeedbackApp } from './feedback.helpers'

test('AT-10: current form preselects five stars when no rating is chosen', async ({ page }) => {
  const savedFeedback = await prepareFeedbackApp(page)
  await page.getByRole('button', { name: 'Add Your Feedback' }).click()
  await page.getByRole('textbox', { name: 'Student name' }).fill('Test Student')
  await page.getByRole('textbox', { name: 'Feedback' }).fill('Bus was on time')

  await expect(page.getByLabel('5 out of 5 stars selected')).toBeVisible()
  await page.getByRole('button', { name: 'Submit feedback' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you for your feedback' })).toBeVisible()
  expect(savedFeedback).toContainEqual(expect.objectContaining({
    student_name: 'Test Student',
    feedback: 'Bus was on time',
    rating: 5,
  }))
})
