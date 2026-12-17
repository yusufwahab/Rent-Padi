import { expect, test, type Page } from '@playwright/test'

const DEMO = 'demo1234'

async function login(page: Page, email: string) {
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(DEMO)
  await page.getByRole('button', { name: 'Login' }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'))
}

function tomorrow() {
  const d = new Date(Date.now() + 86_400_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

test('search and filter, then open a home', async ({ page }) => {
  await page.goto('/properties')
  await expect(page.getByText(/homes found/)).toBeVisible()
  await page.getByRole('searchbox', { name: /Search by keyword/ }).fill('aguda')
  await expect(page.getByText('1 home found')).toBeVisible()
  await expect(page).toHaveURL(/q=aguda/)
  await page.getByRole('link', { name: '2 bedroom shortlet' }).click()
  await expect(page.getByRole('heading', { level: 1, name: '2 bedroom shortlet' })).toBeVisible()
  await expect(page.getByText('₦800,000').first()).toBeVisible()
})

test('sign up, save a home and see it in Saved', async ({ page }) => {
  await page.goto('/properties/p-3')
  // Signed-out users are sent to login and come back afterwards.
  await page.getByRole('button', { name: 'Save property' }).first().click()
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await page.getByRole('link', { name: 'Sign up' }).click()
  await page.getByLabel('Name').fill('Ada Lovelace')
  await page.getByLabel('E-mail').fill('ada@example.test')
  await page.getByLabel('Password', { exact: true }).fill('longenough1')
  await page.getByLabel('Confirm Password').fill('longenough1')
  await page.getByRole('button', { name: 'Sign up' }).click()
  await expect(page).toHaveURL(/\/properties\/p-3/)
  await page.getByRole('button', { name: 'Save property' }).first().click()
  await expect(page.getByText('Saved to your list')).toBeVisible()
  await page.goto('/saved')
  await expect(page.getByRole('link', { name: '3 bedroom flat' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: '3 bedroom flat' })).toBeVisible()
})

test('message an agent', async ({ page }) => {
  await login(page, 'renter@rentpadi.test')
  await page.goto('/properties/p-9')
  await page.getByRole('button', { name: 'Message' }).first().click()
  await expect(page).toHaveURL(/\/messages\/c-/)
  await page.getByLabel('Message', { exact: true }).fill('Is this still available?')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByLabel('Conversation').getByText('Is this still available?')).toBeVisible()
  await expect(
    page.getByLabel('Conversation').getByText('Automatic demo reply').first(),
  ).toBeVisible({ timeout: 10_000 })
})

test('request an inspection', async ({ page }) => {
  await login(page, 'renter@rentpadi.test')
  await page.goto('/properties/p-3')
  await page.getByRole('button', { name: /Book/ }).first().click()
  await page.getByLabel('Date').fill(tomorrow())
  await page.getByLabel('Time').fill('11:00')
  await page.getByRole('button', { name: 'Request inspection' }).click()
  await expect(page.getByText(/Inspection requested/)).toBeVisible()
  await page.goto('/inspections')
  await expect(page.getByRole('link', { name: '3 bedroom flat' })).toBeVisible()
  await expect(page.getByText('Awaiting reply').first()).toBeVisible()
})

test('agent submits a listing, admin approves it, and it appears in search', async ({ page }) => {
  const title = 'E2E Garden Duplex'
  await login(page, 'agent@rentpadi.test')
  await page.goto('/agent/listings/new')
  await page.getByLabel('Title').fill(title)
  await page
    .getByLabel('Description')
    .fill('A bright duplex with a garden and plenty of parking for the whole family.')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Street address').fill('12 Test Street')
  await page.getByLabel('Area').fill('Ikeja')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Price (₦)').fill('3500000')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAX+XDSwAAAABJRU5ErkJggg==',
    'base64',
  )
  await page
    .getByLabel('Upload photos')
    .setInputFiles({ name: 'front.png', mimeType: 'image/png', buffer: png })
  await expect(page.getByText('Cover', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Submit for review' }).click()
  await expect(page).toHaveURL(/\/agent\/listings$/)
  await expect(page.getByText(title)).toBeVisible()
  await expect(page.getByText('Pending review').first()).toBeVisible()

  // Not public yet.
  await page.goto(`/properties?q=${encodeURIComponent(title)}`)
  await expect(page.getByText('0 homes found')).toBeVisible()

  // Admin approves.
  await page.getByRole('button', { name: 'Open demo panel' }).click()
  await page.getByRole('button', { name: /^Admin/ }).click()
  await expect(page).toHaveURL(/\/admin/)
  const row = page.getByRole('listitem').filter({ hasText: title })
  await row.getByRole('button', { name: 'Approve' }).click()
  await expect(row).toHaveCount(0)

  await page.goto(`/properties?q=${encodeURIComponent(title)}`)
  await expect(page.getByText('1 home found')).toBeVisible()
  await expect(page.getByRole('link', { name: title })).toBeVisible()
})
