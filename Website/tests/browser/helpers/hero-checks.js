export function addHeroChecks(test, expect, base = '') {
  test('video hero plays, pauses, and keeps navigation and current services usable', async ({ page }) => {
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
    const mobileActions = page.locator('.dc-mobile-actions');
    if (await mobileActions.isVisible()) {
      const toggle = await page.getByRole('button', { name: 'Pause background video' }).boundingBox();
      const actions = await mobileActions.boundingBox();
      expect(toggle.y + toggle.height).toBeLessThanOrEqual(actions.y);
    }
    await expect(page.locator('.dc-home-chrome')).not.toHaveClass(/dc-home-chrome-solid/);
    await page.getByRole('button', { name: 'Pause background video' }).click();
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await page.getByRole('button', { name: 'Play background video' }).click();
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(false);
    await page.getByRole('button', { name: 'Get a repair quote', exact: true }).click();
    await expect(page.getByRole('dialog').getByLabel('How can we help?')).toHaveValue('general-repairs');
    await page.getByRole('button', { name: 'Close enquiry' }).click();
    await page.locator('#services').scrollIntoViewIfNeeded();
    await expect(page.locator('.dc-home-chrome')).toHaveClass(/dc-home-chrome-solid/);
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await expect(page.locator('.dc-services h3')).toHaveText(['MOT testing', 'Full service', 'Major service', 'MOT + service package', 'Diagnostic check', 'Clutch replacement', 'General repairs']);
    await expect(page.locator('#customise, .dc-sales')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('reduced motion shows the poster without downloading the video until requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const downloads = []; page.on('request', request => { if (request.url().includes('hero.mp4')) downloads.push(request.url()); });
    await page.goto(`${base}/`);
    await expect(page.getByRole('button', { name: 'Play background video' })).toBeVisible();
    const video = page.locator('.dc-hero-video');
    await expect(video).not.toHaveAttribute('src');
    await expect(page.locator('.dc-hero-poster')).toBeVisible();
    expect(downloads).toEqual([]);
    await page.getByRole('button', { name: 'Play background video' }).click();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pause background video' }).click();
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
  });
}
