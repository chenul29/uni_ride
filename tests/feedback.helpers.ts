import { expect, type Page, type Route } from '@playwright/test'

export type FeedbackRecord = {
  id: string
  student_name: string
  feedback: string
  rating: number
  created_at: string
}

export type WalletTransactionRecord = {
  booking_token: string
  route: string
  tickets: number
  payment_method: string
  amount: number
  balance_after: number
  status: string
  created_at: string
}

const testUser = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'student@example.test',
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  created_at: '2026-01-01T00:00:00.000Z',
}

const mockAdmin = [{ email: 'admin@example.test', name: 'Test Admin' }]

async function fulfillJson(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    json: body,
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'access-control-allow-headers': '*',
    },
  })
}

export async function prepareFeedbackApp(
  page: Page,
  initialFeedback: FeedbackRecord[] = [],
  initialWalletTransactions: WalletTransactionRecord[] = [],
) {
  const feedback = [...initialFeedback]
  let supabaseOrigin = ''

  await page.route('**/rest/v1/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    supabaseOrigin = url.origin

    if (request.method() === 'OPTIONS') {
      await fulfillJson(route, null, 204)
      return
    }

    const table = url.pathname.split('/').pop()
    if (table === 'feedback' && request.method() === 'POST') {
      const submitted = request.postDataJSON() as Omit<FeedbackRecord, 'id' | 'created_at'>
      feedback.unshift({
        ...submitted,
        id: `test-feedback-${feedback.length + 1}`,
        created_at: '2026-11-18T12:00:00.000Z',
      })
      await fulfillJson(route, [])
      return
    }

    if (table === 'feedback' && request.method() === 'GET') {
      await fulfillJson(route, feedback)
      return
    }

    if (table === 'wallet_transactions' && request.method() === 'GET') {
      const createdAtFilter = url.searchParams.get('created_at') || ''
      const minimumCreatedAt = createdAtFilter.startsWith('gte.')
        ? Date.parse(createdAtFilter.slice(4))
        : Number.NEGATIVE_INFINITY
      await fulfillJson(route, initialWalletTransactions.filter(
        (transaction) => Date.parse(transaction.created_at) >= minimumCreatedAt,
      ))
      return
    }

    if (table === 'admins' && request.method() === 'GET') {
      await fulfillJson(route, mockAdmin)
      return
    }

    await fulfillJson(route, [])
  })

  await page.route('**/auth/v1/user**', async (route) => {
    supabaseOrigin = new URL(route.request().url()).origin
    if (route.request().method() === 'OPTIONS') {
      await fulfillJson(route, null, 204)
      return
    }
    await fulfillJson(route, testUser)
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'What Students Say About UniRide' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add Your Feedback' })).toBeVisible()
  expect(supabaseOrigin, 'The app should contact the configured Supabase project').not.toBe('')

  const storageKey = `sb-${new URL(supabaseOrigin).hostname.split('.')[0]}-auth-token`
  await page.evaluate(({ key, user }) => {
    localStorage.setItem(key, JSON.stringify({
      access_token: 'playwright-test-access-token',
      refresh_token: 'playwright-test-refresh-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user,
    }))
  }, { key: storageKey, user: testUser })
  await page.reload()
  return feedback
}

export async function signInAsAdmin(page: Page) {
  await page.goto('/admin')
  await page.getByPlaceholder('admin@uniride.lk').fill('admin@example.test')
  await page.locator('input[type="password"]').fill('test-password')
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard$/)
}
