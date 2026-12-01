import { test, expect } from './fixtures.js'

test.describe('blog', () => {
  test('search, open a post, and come back', async ({ page }) => {
    await page.goto('./blog')
    await page.getByLabel('Search posts').fill('crash')
    await expect(page.getByText(/matching “crash”/)).toBeVisible()
    await page.getByRole('link', { name: /From Tax to Crash Detection/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: /From Tax to Crash Detection/ })).toBeVisible()
    await page.getByRole('link', { name: 'All writing' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Writing' })).toBeVisible()
  })

  test('a direct link to a post works (GitHub Pages SPA fallback)', async ({ page }) => {
    await page.goto('./blog/crash-detection-ingestion-endpoint-end-to-end')
    await expect(page.getByRole('heading', { level: 1, name: /From Tax to Crash Detection/ })).toBeVisible()
  })

  test('an unknown address shows the 404 page with a way home', async ({ page }) => {
    await page.goto('./no-such-page')
    await expect(page.getByRole('heading', { name: 'Nothing recorded at this address.' })).toBeVisible()
    await page.getByRole('link', { name: 'Go to the home page' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Johnson Zhang' })).toBeVisible()
  })
})

test.describe('Ask Virtual Johnson', () => {
  test('a starter question gets a streamed answer', async ({ page }) => {
    await page.goto('./ask-me')
    await page.getByRole('button', { name: /crash-detection project/ }).click()
    await expect(page.getByText('I build telemetry APIs at EROAD.')).toBeVisible()
    await expect(page.getByRole('button', { name: /Clear/ })).toBeVisible()
  })

  test.describe('when the AI is busy', () => {
    test.use({ chatReply: { status: 503, body: { error: 'rate_limited_upstream', retryAfterSeconds: 30 } } })

    test('the visitor sees a clear, retryable message', async ({ page }) => {
      await page.goto('./ask-me')
      await page.getByLabel('Your question').fill('Hello?')
      await page.getByRole('button', { name: 'Send message' }).click()
      await expect(page.getByRole('alert')).toContainText('try again in about 30s')
    })
  })
})

test.describe('contact form', () => {
  const fill = async (page) => {
    await page.goto('./#contact')
    await page.getByLabel('Name').fill('Test Visitor')
    await page.getByLabel('Email').fill('visitor@example.com')
    await page.getByLabel('Message').fill('Hello from the E2E suite.')
    await page.getByRole('button', { name: 'Send message' }).click()
  }

  test('sends and confirms', async ({ page }) => {
    const sent = page.waitForRequest((r) => r.url().includes('api.emailjs.com') && r.method() === 'POST')
    await fill(page)
    const body = (await sent).postDataJSON()
    expect(body.template_params).toMatchObject({ from_name: 'Test Visitor', from_email: 'visitor@example.com' })
    await expect(page.getByRole('heading', { name: 'Thanks, message received.' })).toBeVisible()
  })

  test.describe('when EmailJS fails', () => {
    test.use({ emailStatus: 412 })

    test('keeps the message and offers another route', async ({ page }) => {
      await fill(page)
      await expect(page.getByText(/didn't send/)).toBeVisible()
      await expect(page.getByLabel('Message')).toHaveValue('Hello from the E2E suite.')
    })
  })
})
