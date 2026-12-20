import { expect, type Page } from '@playwright/test'

export async function openConductor(page: Page) {
  await page.addInitScript(() => {
    localStorage.removeItem('conductorAuthenticated')
  })
  await page.goto('/conductor')
  await expect(page.getByRole('heading', { name: 'Conductor login' })).toBeVisible()
}

export async function signInAsConductor(page: Page) {
  await page.getByLabel('Username').fill('conductor')
  await page.getByLabel('Password').fill('conductor123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Verify a student ticket' })).toBeVisible()
}

export async function captureDemoQr(page: Page) {
  await signInAsConductor(page)
  await page.getByRole('button', { name: 'Use demo QR' }).click()
}
