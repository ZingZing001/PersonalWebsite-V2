import { test, expect, expectNoHorizontalScroll } from './fixtures.js'

test.describe('home page', () => {
  test('first screen: who, what, and the two main actions', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 1, name: 'Johnson Zhang' })).toBeVisible()
    await expect(page.getByText('Graduate Software Engineer at EROAD.')).toBeVisible()
    const cv = page.locator('#hero a[download]')
    await expect(cv).toBeInViewport()
    await expect(page.locator('#hero').getByRole('link', { name: 'Ask Virtual Johnson' })).toBeInViewport()
  })

  test('the CV download serves the PDF', async ({ page, request }) => {
    await page.goto('./')
    const href = await page.locator('#hero a[download]').getAttribute('href')
    const res = await request.get(href)
    expect(res.ok()).toBeTruthy()
    expect(res.headers()['content-type']).toContain('pdf')
  })

  test('a timeline event jumps to its work-log entry', async ({ page }) => {
    await page.goto('./')
    // Desktop shows the trace labels, phones the event list; only the visible one is in the accessibility tree.
    const list = page.getByRole('list', { name: 'Career events' })
    await list.getByRole('link', { name: /Graduate Software Engineer, EROAD/ }).click()
    await expect(page.locator('#eroad-crash')).toBeInViewport()
  })

  test('every section is reachable and nothing scrolls sideways', async ({ page }) => {
    await page.goto('./')
    for (const id of ['work', 'projects', 'toolkit', 'writing', 'contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded()
      await expect(page.locator(`#${id} h2`)).toBeVisible()
    }
    await expectNoHorizontalScroll(page)
  })

  test('deep links land on their section on a fresh load', async ({ page }) => {
    await page.goto('./#off-the-clock')
    await expect(page.locator('#off-the-clock')).toBeInViewport()
  })

  test('the theme toggle switches and survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./')
    await page.getByRole('button', { name: 'Switch to dark theme' }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('reduced motion: the timeline is drawn still, with no live control', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The full trace is desktop-only.')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await expect(page.getByRole('list', { name: 'Career events' }).getByRole('link').first()).toBeVisible()
    await expect(page.getByRole('button', { name: /pause the trace animation/i })).toBeHidden()
  })

  test('the live trace can be paused', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The full trace is desktop-only.')
    await page.goto('./')
    await page.getByRole('button', { name: /pause the trace animation/i }).click()
    // The control renames itself to the action it now offers.
    const resume = page.getByRole('button', { name: /resume the trace animation/i })
    await expect(resume).toHaveAttribute('aria-pressed', 'true')
    await resume.click()
    await expect(page.getByRole('button', { name: /pause the trace animation/i })).toHaveAttribute('aria-pressed', 'false')
  })

  test('the nav underline follows the section on screen', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones use the menu instead.')
    await page.goto('./')
    const nav = page.getByRole('navigation', { name: 'Main' })
    for (const [id, name] of [['projects', 'Projects'], ['writing', 'Writing'], ['contact', 'Contact']]) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'location')
    }
    await expect(page.getByTestId('nav-indicator')).toHaveCSS('opacity', '1')
  })
})
