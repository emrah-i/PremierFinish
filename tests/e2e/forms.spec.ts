import { expect } from '@playwright/test';
import {
  bookingButton,
  customer,
  dialog,
  expectInvalid,
  fillRequest,
  formattedPhone,
  service,
  submitBooking,
  submitToPreview,
  test,
  watchSubmissions,
} from './fixtures';

test('validates and submits the homepage hero booking request', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The full hero form is desktop-only.');
  const posts = watchSubmissions(page);
  await page.goto('/');
  const hero = page.locator('#hero-estimate-form');
  await submitBooking(hero).click();

  await expect(hero.getByLabel('Full Name')).toBeFocused();
  await expectInvalid(hero.getByLabel('Full Name'), /Enter your name/i);
  await expectInvalid(hero.getByLabel('Phone Number'), /valid phone/i);
  await expectInvalid(service(hero), /Select a cleaning service/i);
  expect(posts).toHaveLength(0);

  await fillRequest(hero);
  await expect(hero.getByLabel('Phone Number')).toHaveValue(formattedPhone);
  const payload = await submitToPreview(page, submitBooking(hero));
  expect(payload).toMatchObject({
    ...customer,
    description: '',
    phone: formattedPhone,
    source: 'hero',
    formId: 'hero-estimate-form',
  });
  expect(posts).toHaveLength(1);
  await expect(page.getByRole('status')).toContainText(/request received|preview request accepted/i);
});

test('submits a Contact message and identifies its entry point', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('#contact-form');
  await fillRequest(form, {
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
  }, true);

  const payload = await submitToPreview(page, submitBooking(form));
  expect(payload).toMatchObject({
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
    source: 'contact',
    formId: 'contact-form',
  });
  await expect(page.getByRole('status')).toContainText(/Preview Request Accepted/i);
});

test('prefills each service page form with its cleaning category', async ({ page, isMobile }) => {
  const routes = [
    ['/services/standard-cleaning', 'standard'],
    ['/services/deep-cleaning', 'deep'],
    ['/services/recurring-cleaning', 'recurring'],
    ['/services/move-in-move-out-cleaning', 'move'],
    ['/services/specialty-cleaning-add-ons', 'specialty'],
  ] as const;

  for (const [path, category] of routes) {
    await page.goto(path);
    const form = page.locator(isMobile ? '#bottom-estimate-form' : '#hero-estimate-form');
    await expect(service(form)).toHaveValue(category);
  }
});

test('preserves source attribution for header, service-card, and footer requests', async ({ page, isMobile }) => {
  const quote = dialog(page);
  if (!isMobile) {
    await page.goto('/services/deep-cleaning');
    await page.getByRole('banner').getByRole('link', { name: bookingButton }).click();
    await expect(service(quote)).toHaveValue('deep');
    await fillRequest(quote, { category: 'deep' });
    expect(await submitToPreview(page, submitBooking(quote))).toMatchObject({
      source: 'header',
      formId: 'estimate-modal-form',
      category: 'deep',
    });
    await quote.getByRole('button', { name: 'Done' }).click();
  }

  await page.goto('/');
  const serviceCard = page.locator('#standard').getByRole('link', {
    name: /Book This Service.*Standard Cleaning/i,
  });
  await serviceCard.click();
  await expect(service(quote)).toHaveValue('standard');
  await quote.getByRole('button', { name: /Close/i }).click();

  const footer = page.getByRole('contentinfo').getByRole('link', { name: bookingButton });
  await footer.click();
  await fillRequest(quote, { category: 'specialty' });
  expect(await submitToPreview(page, submitBooking(quote))).toMatchObject({
    source: 'footer',
    formId: 'estimate-modal-form',
    category: 'specialty',
  });
});

test('uses booking-request semantics without implying a confirmed appointment', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toContainText(/Book a Cleaning/i);
  await page.getByRole('main').getByRole('link', { name: bookingButton }).first().click();
  const quote = dialog(page);
  await expect(quote).toContainText(/request|availability|confirm/i);
  await fillRequest(quote);
  await submitToPreview(page, submitBooking(quote));
  await expect(quote.getByRole('status')).toContainText(/Preview Request Accepted/i);
});
