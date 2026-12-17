import { expect, test } from '@playwright/test';

test('Christmas hours open once, can be reopened, and appear on the contact page', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T10:00:00Z'));
  await page.goto('/');
  const dialog = page.getByRole('dialog', { name: 'Christmas opening hours' });
  const trigger = page.getByRole('button', { name: 'Christmas hours', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('dd')).toHaveText(['Closed', 'Closed', 'Closed', '09:00–16:00', '09:00–16:00']);
  await expect(dialog.locator('time')).toHaveText(['25 December 2026', '26 December 2026', '27 December 2026', '31 December 2026', '1 January 2027']);
  await dialog.getByRole('button', { name: 'Got it' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator('.dc-christmas-snow span').first()).toHaveCSS('animation-name', 'dc-christmas-fall');
  await expect(page.locator('.dc-christmas-snow span').first()).toHaveCSS('animation-iteration-count', 'infinite');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.dc-christmas-snow')).toBeHidden();
  await expect(page.locator('.dc-christmas-frost')).toBeVisible();
  await page.reload();
  await expect(trigger).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.goto('/contact/');
  await expect(page.locator('main .dc-christmas-inline')).toContainText('25 December 2026');
  await expect(page.locator('main .dc-christmas-inline')).toContainText('1 January 2027');
  await expect(page.locator('.dc-christmas-frost')).toBeVisible();
});

test('Christmas music attempts autoplay and remains manually controllable when blocked', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T10:00:00Z'));
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    let musicRequested = false;
    document.addEventListener('click', event => {
      if (event.target.closest('[aria-label="Play Christmas music"]')) musicRequested = true;
    }, true);
    HTMLMediaElement.prototype.play = function () {
      if (this.tagName === 'AUDIO' && !musicRequested) {
        document.documentElement.dataset.musicAutoplayBlocked = 'true';
        return Promise.reject(new DOMException('Autoplay blocked for this test', 'NotAllowedError'));
      }
      return play.call(this);
    };
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-music-autoplay-blocked', 'true');
  const dialog = page.getByRole('dialog', { name: 'Christmas opening hours' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Christmas music/ })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Got it' }).click();
  await page.getByRole('button', { name: 'Play Christmas music' }).click();
  const track = page.locator('audio');
  await expect.poll(() => track.evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
  await expect(track).toHaveAttribute('loop', '');
  await page.getByRole('button', { name: 'Pause Christmas music' }).click();
  await expect.poll(() => track.evaluate(audio => audio.paused)).toBe(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Play Christmas music' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-music-autoplay-blocked', 'true');
});

test('the preference picker follows Christmas hours and the notice expires after New Year', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T10:00:00Z'));
  await page.goto('/book/');
  await page.getByRole('checkbox', { name: 'I have a preferred date and time.' }).check();
  await expect(page.getByRole('button', { name: '25 December 2026', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '26 December 2026', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '27 December 2026', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '31 December 2026', exact: true }).click();
  const slots = page.getByLabel('Preferred time').locator('option');
  await expect(slots.last()).toHaveText('15:30');
  await page.getByRole('button', { name: 'Next month' }).click();
  await page.getByRole('button', { name: '1 January 2027', exact: true }).click();
  await expect(slots.last()).toHaveText('15:30');
  await page.clock.setFixedTime(new Date('2027-01-02T10:00:00Z'));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Christmas hours', exact: true })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Christmas opening hours' })).toHaveCount(0);
  await expect(page.locator('audio, .dc-christmas-frost')).toHaveCount(0);
});
