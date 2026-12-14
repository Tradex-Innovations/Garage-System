export function addHeroChecks(test, expect, base = '') {
  test('clear video hero autoplays without controls and keeps navigation and current services usable', async ({ page }) => {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/`);
    const video = page.locator('.dc-hero-video');
    await expect.poll(() => video.evaluate(v => v.readyState)).toBeGreaterThanOrEqual(2);
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    expect(await video.evaluate(v => ({ muted: v.muted, loop: v.loop, inline: v.playsInline, duration: Math.round(v.duration) }))).toEqual({ muted: true, loop: true, inline: true, duration: 25 });
    const hero = await page.locator('.dc-video-hero').boundingBox();
    const media = await video.boundingBox();
    expect(hero.x).toBe(0); expect(hero.y).toBe(0);
    expect(media.width).toBe(hero.width); expect(media.height).toBe(hero.height);
    await expect(page.locator('.dc-hero-shade, .dc-video-toggle')).toHaveCount(0);
    expect(await video.evaluate(v => v.controls)).toBe(false);
    for (const selector of ['.dc-home-chrome .dc-utility', '.dc-home-chrome .dc-header']) {
      expect(await page.locator(selector).evaluate(el => getComputedStyle(el).borderBottomWidth)).toBe('0px');
    }
    await expect(page.locator('.dc-home-chrome')).not.toHaveClass(/dc-home-chrome-solid/);
    await page.getByRole('button', { name: 'Get a repair quote', exact: true }).click();
    await expect(page.getByRole('dialog').getByLabel('How can we help?')).toHaveValue('general-repairs');
    await page.getByRole('button', { name: 'Close enquiry' }).click();
    await page.locator('#services').scrollIntoViewIfNeeded();
    await expect(page.locator('.dc-home-chrome')).toHaveClass(/dc-home-chrome-solid/);
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await expect(page.locator('.dc-services h3')).toHaveText([
      'MOT + service package', 'MOT testing', 'Pre-MOT check', 'Full service', 'Major service',
      'Diagnostic check', 'Winter health check', 'Brake repairs', 'General repairs', 'Clutch replacement',
    ]);
    await expect(page.locator('#customise, .dc-sales')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('muted autoplay is in the initial HTML and starts without waiting for JavaScript', async ({ browser, baseURL, viewport, userAgent, isMobile, hasTouch, deviceScaleFactor }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport, userAgent, isMobile, hasTouch, deviceScaleFactor });
    try {
      const page = await context.newPage();
      await page.goto(`${baseURL}${base}/`);
      const video = page.locator('.dc-hero-video');
      await expect(video).toHaveAttribute('autoplay', '');
      await expect(video).toHaveAttribute('muted', '');
      await expect(video).toHaveAttribute('playsinline', '');
      await expect(video).toHaveAttribute('src', `${base}/website/hero.mp4`);
      await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    } finally { await context.close(); }
  });

  test('video starts on opening with reduced motion or data saving enabled', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
    });
    await page.goto(`${base}/`);
    const video = page.locator('.dc-hero-video');
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    await expect(page.locator('.dc-video-toggle')).toHaveCount(0);
    await page.locator('#services').scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(false);
  });
}
