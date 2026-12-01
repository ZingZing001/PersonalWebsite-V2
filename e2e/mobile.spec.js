import { test, expect, expectNoHorizontalScroll } from './fixtures.js'

// Phone-specific checks. Run on the iPhone (WebKit) and Pixel (Chromium) projects.
test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'Phone-only checks')

  test('no page scrolls sideways', async ({ page }) => {
    for (const path of ['./', './blog', './blog/crash-detection-ingestion-endpoint-end-to-end', './ask-me', './no-such-page']) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      await expectNoHorizontalScroll(page)
    }
  })

  test('the menu opens full width, navigates, and closes itself', async ({ page }) => {
    await page.goto('./')
    const toggle = page.getByRole('button', { name: 'Open menu' })
    await toggle.tap()
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    await page.locator('#mobile-menu').getByRole('link', { name: 'Writing' }).tap()
    await expect(page).toHaveURL(/\/blog$/)
    await expect(page.locator('#mobile-menu')).toHaveCount(0)
  })

  test('the menu marks the current section, underlined only under the word', async ({ page }) => {
    await page.goto('./')
    await page.locator('#projects').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.getByRole('button', { name: 'Open menu' }).tap()
    const current = page.locator('#mobile-menu [aria-current="location"]')
    await expect(current).toHaveText('Projects')
    const box = await current.boundingBox()
    expect(box.width).toBeLessThan(page.viewportSize().width / 2)
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width)
  })

  test('tap targets are at least 44px tall', async ({ page }) => {
    await page.goto('./')
    const targets = page.locator(
      'header button, #hero a, #contact a, #contact button, #contact input, #contact textarea, footer a, #writing a',
    )
    const small = []
    for (const el of await targets.all()) {
      if (!(await el.isVisible())) continue
      const box = await el.boundingBox()
      if (box && box.height < 44) small.push(`${(await el.textContent())?.trim() || (await el.getAttribute('aria-label'))} (${Math.round(box.height)}px)`)
    }
    expect(small, 'targets smaller than 44px').toEqual([])
  })

  test('work details fold away behind a toggle', async ({ page }) => {
    await page.goto('./#eroad-crash')
    const entry = page.locator('#eroad-crash')
    const details = entry.locator('details')
    await expect(details).not.toHaveAttribute('open', '')
    await details.locator('summary').tap()
    await expect(details.getByText(/99\.9% of lines/)).toBeVisible()
  })

  test('the hero actions sit above the event list, full width', async ({ page }) => {
    await page.goto('./')
    const cv = await page.locator('#hero a[download]').boundingBox()
    const list = await page.getByRole('list', { name: 'Career events' }).boundingBox()
    const width = page.viewportSize().width
    expect(cv.y).toBeLessThan(list.y)
    expect(cv.width).toBeGreaterThan(width * 0.8)
  })
})
