// tests/trade-dashboard.spec.js
// Sample Playwright E2E tests leveraging the data-test attributes.
// Run with: npx playwright test

import { test, expect } from '@playwright/test'

test.describe('TradePulse Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  // ── Header Tests ──────────────────────────────────────────────────────────

  test('header renders brand and stat summary', async ({ page }) => {
    await expect(page.getByTestId('trade-header')).toBeVisible()
    await expect(page.getByTestId('brand-logo')).toBeVisible()
    await expect(page.getByTestId('stat-total')).toBeVisible()
    await expect(page.getByTestId('stat-executed')).toBeVisible()
    await expect(page.getByTestId('stat-pending')).toBeVisible()
    await expect(page.getByTestId('stat-cancelled')).toBeVisible()
  })

  test('live feed starts active and shows LIVE label', async ({ page }) => {
    await expect(page.getByTestId('feed-status-dot')).toHaveClass(/tp-feed-dot--active/)
    await expect(page.getByTestId('feed-status-label')).toHaveText('LIVE')
  })

  test('pause button stops the live feed', async ({ page }) => {
    await page.getByTestId('btn-pause-feed').click()
    await expect(page.getByTestId('feed-status-label')).toHaveText('PAUSED')
    await expect(page.getByTestId('btn-start-feed')).toBeVisible()
  })

  // ── Search Tests ──────────────────────────────────────────────────────────

  test('search input filters by symbol', async ({ page }) => {
    const input = page.getByTestId('search-input')
    await input.fill('AAPL')
    // Every visible symbol cell should contain AAPL
    const symbols = page.locator('[data-test^="trade-symbol-"]')
    for (const cell of await symbols.all()) {
      await expect(cell).toHaveText('AAPL')
    }
  })

  test('clear button resets the search', async ({ page }) => {
    await page.getByTestId('search-input').fill('TSLA')
    await page.getByTestId('search-clear-btn').click()
    await expect(page.getByTestId('search-input')).toHaveValue('')
  })

  test('empty state shows when no results match', async ({ page }) => {
    await page.getByTestId('search-input').fill('ZZZNOTREAL')
    await expect(page.getByTestId('trade-table-empty')).toBeVisible()
    await expect(page.getByTestId('trade-table')).not.toBeVisible()
  })

  // ── Table Tests ───────────────────────────────────────────────────────────

  test('table renders header columns', async ({ page }) => {
    await expect(page.getByTestId('col-header-symbol')).toBeVisible()
    await expect(page.getByTestId('col-header-status')).toBeVisible()
  })

  test('execute button changes trade status to Executed', async ({ page }) => {
    // Find the first Pending trade's execute button
    const execBtn = page.locator('[data-test^="btn-execute-"]').first()
    const tradeId = (await execBtn.getAttribute('data-test'))?.replace('btn-execute-', '')

    await execBtn.click()

    // Status cell should now show Executed badge
    await expect(page.locator(`[data-test="trade-status-${tradeId}"]`))
      .toContainText('Executed')
  })

  test('cancel button changes trade status to Cancelled', async ({ page }) => {
    const cancelBtn = page.locator('[data-test^="btn-cancel-"]').first()
    const tradeId = (await cancelBtn.getAttribute('data-test'))?.replace('btn-cancel-', '')

    await cancelBtn.click()

    await expect(page.locator(`[data-test="trade-status-${tradeId}"]`))
      .toContainText('Cancelled')
  })

  // ── Live Feed Reactivity Test ─────────────────────────────────────────────

  test('new trade appears within 6 seconds when feed is active', async ({ page }) => {
    const countBefore = await page.locator('[data-test^="trade-row-"]').count()
    // Wait up to 6 seconds for a new row to appear
    await page.waitForFunction(
      (before) => document.querySelectorAll('[data-test^="trade-row-"]').length > before,
      countBefore,
      { timeout: 6000 },
    )
    const countAfter = await page.locator('[data-test^="trade-row-"]').count()
    expect(countAfter).toBeGreaterThan(countBefore)
  })
})