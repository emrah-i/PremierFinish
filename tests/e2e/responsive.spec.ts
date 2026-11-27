import { expect } from '@playwright/test';
import { bookingButton, dialog, test } from './fixtures';

const routes = [
  '/',
  '/services/standard-cleaning',
  '/services/deep-cleaning',
  '/services/recurring-cleaning',
  '/services/move-in-move-out-cleaning',
  '/services/specialty-cleaning-add-ons',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];

test('has no horizontal overflow from 320 through 1440 pixels', async ({ page }) => {
  for (const width of [320, 390, 768, 860, 861, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes) {
      await page.goto(path);
      await expect(page.getByRole('main')).toBeVisible();
      expect(
        await page.evaluate(() =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
        ),
        `${path} at ${width}px`,
      ).toBeLessThanOrEqual(1);
      for (const image of await page.getByRole('main').getByRole('img').all()) {
        await expect.poll(() => image.evaluate((node: HTMLImageElement) =>
          node.complete ? node.naturalWidth : 0
        )).toBeGreaterThan(0);
      }
    }
  }
});

test('switches between mobile and desktop navigation at the reference breakpoint', async ({ page }) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  for (const width of [320, 860]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.getByRole('button', { name: 'Open menu' })).toBeVisible();
    await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
  }
  for (const width of [861, 1100, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.getByRole('button', { name: 'Open menu' })).toBeHidden();
    await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  }
});

test('stacks the Contact layout on narrow screens and aligns it on desktop', async ({ page }) => {
  for (const width of [320, 390, 780, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/contact');
    const layout = page.locator('.contact-page');
    await expect.poll(() => layout.evaluate((main, width) => {
      const details = main.querySelector('.contact-details')!.getBoundingClientRect();
      const panel = main.querySelector('.contact-panel')!.getBoundingClientRect();
      const stacked = getComputedStyle(main).gridTemplateColumns.split(' ').length === 1;
      return width < 861
        ? stacked && panel.top >= details.bottom
        : !stacked && panel.left >= details.right;
    }, width)).toBe(true);
  }
});

test('keeps the booking modal usable on short and narrow viewports', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 500 },
    { width: 1100, height: 600 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const trigger = viewport.width < 861
      ? page.getByRole('main').getByRole('link', { name: bookingButton }).first()
      : page.getByRole('banner').getByRole('link', { name: bookingButton });
    await trigger.click();
    const quote = dialog(page);
    await expect(quote).toBeVisible();
    await expect(quote.getByLabel('Full Name')).toBeInViewport();
    await expect(quote.getByRole('button', { name: /Close/i })).toBeInViewport();
    await expect.poll(() => quote.evaluate(element =>
      element.scrollHeight >= element.clientHeight &&
      element.getBoundingClientRect().top >= -1 &&
      element.getBoundingClientRect().bottom <= innerHeight + 1
    )).toBe(true);
    await page.keyboard.press('Escape');
    await expect(quote).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('shows the full hero form only when space allows and keeps the mobile CTA visible', async ({ page }) => {
  await page.goto('/services/recurring-cleaning');
  for (const width of [320, 390, 768, 860]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('#hero-estimate-form')).toBeHidden();
    await expect(page.getByRole('main').getByRole('link', { name: bookingButton }).first())
      .toBeVisible();
  }
  for (const width of [1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('#hero-estimate-form')).toBeVisible();
  }
});
