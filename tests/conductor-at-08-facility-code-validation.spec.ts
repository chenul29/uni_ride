import { test, expect } from '@playwright/test'
import { captureDemoQr, openConductor } from './conductor.helpers'

test.describe('AT-08: optional facility code validation', () => {
  test('a short code is invalid', async ({ page }) => {
    await openConductor(page)
    await captureDemoQr(page)
    const facilityCode = page.getByLabel('6-digit facility code (optional)')
    await facilityCode.fill('123')

    await expect(facilityCode).toHaveValue('123')
    expect(await facilityCode.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false)
  })

  test('non-numeric characters are removed and the resulting short code is invalid', async ({ page }) => {
    await openConductor(page)
    await captureDemoQr(page)
    const facilityCode = page.getByLabel('6-digit facility code (optional)')
    await facilityCode.fill('abc12!')

    await expect(facilityCode).toHaveValue('12')
    expect(await facilityCode.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false)
  })

  test('an empty facility code is valid because the field is optional', async ({ page }) => {
    await openConductor(page)
    await captureDemoQr(page)
    const facilityCode = page.getByLabel('6-digit facility code (optional)')
    await facilityCode.fill('')

    expect(await facilityCode.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true)
  })
})
