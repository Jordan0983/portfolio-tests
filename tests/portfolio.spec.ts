import { test, expect } from '@playwright/test';

test.describe('Portfolio site', () => {
  test('home page responds successfully', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('page has a title and a visible main heading', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/.+/);
    await expect(page.locator('h1').first()).toBeVisible();
  });

  test('no JavaScript console errors on load', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('all images load', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src)
    );
    expect(broken).toEqual([]);
  });

  test('internal links do not return errors', async ({ page, request, baseURL }) => {
    await page.goto('/');
    const hrefs = await page.$$eval('a[href]', (as) =>
      as.map((a) => (a as HTMLAnchorElement).href)
    );
    const internal = [...new Set(hrefs)].filter(
      (h) => h.startsWith(baseURL!) && !h.includes('#')
    );
    for (const url of internal) {
      const res = await request.get(url);
      expect(res.status(), `Broken link: ${url}`).toBeLessThan(400);
    }
  });

  test('no horizontal scroll on a phone-sized screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('every form field has a label or accessible name', async ({ page }) => {
    await page.goto('/');
    const fields = page.locator('input:not([type=hidden]):not([type=submit]), textarea, select');
    const count = await fields.count();
    test.skip(count === 0, 'No form fields on this page');
    for (let i = 0; i < count; i++) {
      const f = fields.nth(i);
      const name = await f.evaluate((el: HTMLElement) =>
        el.getAttribute('aria-label') ||
        el.getAttribute('placeholder') ||
        (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent) ||
        el.closest('label')?.textContent ||
        ''
      );
      expect(name.trim().length, `Field ${i + 1} has no label`).toBeGreaterThan(0);
    }
  });

  test('contact form requires input before it can be sent', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('form').first();
    test.skip((await form.count()) === 0, 'No form on this page');
    // Checks validation rules only. It never clicks Submit, so no message is sent.
    const invalidWhenEmpty = await form.evaluate((f: HTMLFormElement) => !f.checkValidity());
    expect(invalidWhenEmpty).toBe(true);
  });
});
