import { expect } from '@playwright/test';
import {
  customer,
  expectInvalid,
  fillRequest,
  formattedPhone,
  service,
  submitEstimate,
  submitMessage,
  submitToPreview,
  test,
  watchSubmissions,
} from './fixtures';

test('uses the same field order, placeholders, and focus ring across customer forms', async ({ page }) => {
  for (const [path, selector, labels] of [
    ['/contact', '#contact-form', ['Full Name', 'Email Address', 'Phone Number', 'ZIP Code', 'Cleaning Service', 'Message']],
    ['/services/deep-cleaning', '#bottom-estimate-form', ['Full Name', 'Email Address', 'Phone Number', 'ZIP Code', 'Cleaning Service']],
  ] as const) {
    await page.goto(path);
    const form = page.locator(selector);
    await expect(form.locator('.dialog-field > label')).toHaveText(labels);
    for (const [label, placeholder] of [
      ['Full Name', 'Jane Smith'],
      ['Email Address', 'jane@example.com'],
      ['Phone Number', '(614) 555-0142'],
      ['ZIP Code', '20852'],
    ] as const) {
      await expect(form.getByLabel(label, { exact: true })).toHaveAttribute('placeholder', placeholder);
    }
    await expect(service(form).locator('option').first()).toHaveText('Select Service');
    await form.getByLabel('Email Address', { exact: true }).focus();
    await expect(form.getByLabel('Email Address', { exact: true })).toHaveCSS('outline-width', '3px');
    await expect(form.getByLabel('Email Address', { exact: true })).toHaveCSS('outline-color', 'rgb(96, 181, 245)');
  }
});

test('validates and submits the homepage hero estimate request', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The full hero form is desktop-only.');
  const posts = watchSubmissions(page);
  await page.goto('/');
  const hero = page.locator('#hero-estimate-form');
  await submitEstimate(hero).click();

  await expect(hero.getByLabel('Full Name')).toBeFocused();
  await expectInvalid(hero.getByLabel('Full Name'), /Enter your name/i);
  await expectInvalid(hero.getByLabel('Phone Number'), /valid phone/i);
  await expectInvalid(service(hero), /Select a cleaning service/i);
  expect(posts).toHaveLength(0);

  await fillRequest(hero);
  await expect(hero.getByLabel('Phone Number')).toHaveValue(formattedPhone);
  const payload = await submitToPreview(page, submitEstimate(hero));
  expect(payload).toMatchObject({
    ...customer,
    description: '',
    phone: formattedPhone,
    source: 'hero',
    formId: 'hero-estimate-form',
  });
  expect(posts).toHaveLength(1);
  await expect(page.getByRole('status')).toContainText('Preview Estimate Request Accepted');
});

test('submits a Contact message with its own disclosure and confirmation', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('#contact-form');
  await fillRequest(form, {
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
  }, true);

  const payload = await submitToPreview(page, submitMessage(form));
  expect(payload).toMatchObject({
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
    source: 'contact',
    formId: 'contact-form',
    disclosureVersion: 'contact-message-intake-v1',
  });
  await expect(page.getByRole('status')).toContainText('Preview Message Accepted');
});

test('prefills each service page form with its cleaning category', async ({ page, isMobile }) => {
  const routes = [
    ['/services/standard-cleaning', 'standard'],
    ['/services/deep-cleaning', 'deep'],
    ['/services/recurring-cleaning', 'recurring'],
    ['/services/airbnb-vacation-rental-cleaning', 'vacation-rental'],
    ['/services/move-in-move-out-cleaning', 'move'],
    ['/services/specialty-cleaning', 'specialty'],
  ] as const;

  for (const [path, category] of routes) {
    await page.goto(path);
    const form = page.locator(isMobile ? '#bottom-estimate-form' : '#hero-estimate-form');
    await expect(service(form)).toHaveValue(category);
  }
});

test('opens the booking page from every former modal entry point', async ({ page, isMobile }) => {
  for (const [path, selector] of [
    ['/', '#home-hero .booking-action'],
    ['/', '#standard .booking-action'],
    ['/', '.site-footer .booking-action'],
    ['/about', 'main .booking-action'],
    ['/services/deep-cleaning', '#service-details .booking-action'],
    ...(!isMobile ? [['/', '.desktop-nav .nav-booking-text'], ['/', '.header-booking-action']] : []),
  ]) {
    await page.goto(path);
    const booking = page.locator(selector).first();
    await expect(booking).toHaveAttribute('href', '/book-a-cleaning');
    await booking.click();
    await expect(page).toHaveURL(/\/book-a-cleaning$/);
    await expect(page.getByRole('heading', { name: 'Book a Cleaning', level: 1 })).toBeVisible();
    await expect(page.locator('#estimate-modal-form')).toHaveCount(0);
  }
});

test('keeps lower-page estimate submissions separate from scheduling', async ({ page }) => {
  await page.goto('/services/deep-cleaning');
  const form = page.locator('#bottom-estimate-form');
  await expect(form).toContainText(/follow up about your estimate/i);
  await fillRequest(form, { category: 'deep' });
  expect(await submitToPreview(page, submitEstimate(form))).toMatchObject({
    category: 'deep',
    source: 'inline',
    formId: 'bottom-estimate-form',
    disclosureVersion: 'estimate-intake-v1',
  });
  await expect(page.getByRole('status')).toContainText(/Preview Estimate Request Accepted/i);
});
