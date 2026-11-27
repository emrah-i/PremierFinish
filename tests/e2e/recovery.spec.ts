import { expect } from '@playwright/test';
import {
  bookingApi,
  customer,
  dialog,
  fillRequest,
  service,
  submitBooking,
  submitToPreview,
  test,
  watchSubmissions,
  widgetScript,
} from './fixtures';

test('maps server errors and keeps a stable request reference across temporary failures', async ({ page }) => {
  const posts = watchSubmissions(page);
  const responses = [
    {
      status: 429,
      json: { message: 'Please wait a minute before trying again.' },
      headers: { 'Retry-After': '60' },
    },
    {
      status: 503,
      json: { message: "We couldn't confirm your request. Please try again or contact us by email." },
    },
  ];
  await page.route(bookingApi, route => {
    const response = responses.shift();
    return response ? route.fulfill(response) : route.continue();
  });

  await page.goto('/contact');
  const form = page.locator('#contact-form');
  const button = submitBooking(form);
  await fillRequest(form, {}, true);

  await button.click();
  await expect(form.getByRole('alert')).toHaveText(/wait a minute/i);
  await button.click();
  await expect(form.getByRole('alert')).toHaveText(/couldn't confirm/i);

  const accepted = await submitToPreview(page, button);
  expect(posts).toHaveLength(3);
  expect(posts.map(post => post.key)).toEqual([
    accepted.key,
    accepted.key,
    accepted.key,
  ]);
});

test('recovers from verification load failure, expiry, and server rejection', async ({ page }) => {
  const posts = watchSubmissions(page);
  await page.addInitScript(() => {
    Reflect.set(window, 'manualTestVerification', true);
  });
  await page.route(widgetScript, route => route.abort());
  await page.route(bookingApi, route => posts.length === 1
    ? route.fulfill({
      status: 403,
      json: {
        message: 'Please complete verification again.',
        refreshToken: true,
      },
    })
    : route.continue()
  );

  await page.goto('/contact');
  const form = page.locator('#contact-form');
  const button = submitBooking(form);
  await fillRequest(form, {}, true);

  const retry = form.getByRole('button', { name: 'Retry verification' });
  await expect(retry).toBeVisible();
  await button.click();
  await expect(form.getByRole('alert')).toHaveText(/complete verification/i);
  expect(posts).toHaveLength(0);

  await page.unroute(widgetScript);
  await retry.click();
  await form.getByRole('button', { name: 'Complete test verification' }).click();
  await form.getByRole('button', { name: 'Expire test verification' }).click();
  await button.click();
  await expect(form.getByRole('alert')).toHaveText(/complete verification/i);

  await form.getByRole('button', { name: 'Complete test verification' }).click();
  await button.click();
  await expect(form.getByRole('alert')).toHaveText(/complete verification again/i);
  expect(posts).toHaveLength(1);

  await form.getByRole('button', { name: 'Complete test verification' }).click();
  const accepted = await submitToPreview(page, button);
  expect(accepted.key).toBe(posts[0].key);
  expect(accepted.token).not.toBe(posts[0].token);
});

test('shares draft contact details across pages and clears only submitted service details', async ({ page, context }) => {
  await page.goto('/');
  const bottom = page.locator('#bottom-estimate-form');
  await fillRequest(bottom, {
    category: 'recurring',
  });

  await page.goto('/contact');
  const contact = page.locator('#contact-form');
  await expect(contact.getByLabel('Full Name')).toHaveValue(customer.name);
  await expect(contact.getByLabel('Email Address')).toHaveValue(customer.email);
  await expect(service(contact)).toHaveValue('recurring');
  await contact.getByLabel('Message').fill('Please call about a bi-weekly cleaning plan.');

  const second = await context.newPage();
  await second.goto('/contact');
  const secondForm = second.locator('#contact-form');
  await expect(secondForm.getByLabel('Message')).toHaveValue(
    'Please call about a bi-weekly cleaning plan.'
  );

  await submitToPreview(page, submitBooking(contact));
  await page.reload();
  await expect(contact.getByLabel('Full Name')).toHaveValue(customer.name);
  await expect(contact.getByLabel('Email Address')).toHaveValue(customer.email);
  await expect(contact.getByLabel('Message')).toHaveValue('');
  await expect(service(contact)).toHaveValue('');
  await second.close();
});

test('prevents duplicate sends while a modal request is pending', async ({ page, isMobile }) => {
  const posts = watchSubmissions(page);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(bookingApi, async route => {
    await pending;
    await route.continue();
  });

  await page.goto('/');
  const trigger = isMobile
    ? page.getByRole('main').getByRole('link', { name: /Book a Cleaning/i }).first()
    : page.getByRole('banner').getByRole('link', { name: /Book a Cleaning/i });
  await trigger.click();
  const quote = dialog(page);
  await fillRequest(quote);
  try {
    await submitBooking(quote).click();
    await expect(quote.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    await quote.getByRole('form').evaluate((form: HTMLFormElement) =>
      form.requestSubmit()
    );
    expect(posts).toHaveLength(1);
    release();
    await expect(quote.getByRole('status')).toBeVisible();
    expect(posts).toHaveLength(1);
  } finally {
    release();
  }
});
