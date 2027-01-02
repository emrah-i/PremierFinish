import { expect, test as base, type Locator, type Page, type Request } from '@playwright/test';
import type { EstimateFields, EstimateRequest } from '../../src/shared/estimates';

export const bookingApi = '**/api/booking-requests';
export const widgetScript = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
export const customer = {
  name: 'Test Customer',
  email: 'customer@example.invalid',
  phone: '2405550142',
  zip: '20850',
  category: 'standard',
  propertyType: 'residential-cleaning',
  description: 'Please tell me about availability for a residential cleaning.',
};
export const formattedPhone = '+1 (240) 555-0142';
export const bookingButton = /^Book a Cleaning$/i;
export const service = (form: Locator) => form.getByLabel('Cleaning Service');
export const message = (form: Locator) => form.getByLabel('Message', { exact: true });
export const submitEstimate = (form: Locator) => form.getByRole('button', { name: 'Request a FREE Estimate', exact: true });
export const submitMessage = (form: Locator) => form.getByRole('button', { name: 'Send Message', exact: true });
export const submission = (request: Request) => request.postDataJSON() as EstimateRequest;

export function watchSubmissions(page: Page) {
  const payloads: EstimateRequest[] = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/api/booking-requests' && request.method() === 'POST') {
      payloads.push(submission(request));
    }
  });
  return payloads;
}

export async function expectInvalid(field: Locator, guidance: RegExp) {
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(guidance);
}

export const test = base.extend<{ autoOffer: boolean; browserChecks: void }>({
  autoOffer: [false, { option: true }],
  browserChecks: [async ({ context, autoOffer }, use) => {
    const errors: Error[] = [];
    if (!autoOffer) await context.addInitScript(() => {
      try { localStorage.setItem('premier-finish-cleaning.first-clean-offer-dismissed', 'true'); } catch { /* Cross-origin frames may deny storage. */ }
    });
    const watch = (page: Page) => page.on('pageerror', error => errors.push(error));
    context.on('page', watch);
    context.pages().forEach(watch);
    // The service area map draws its outlines without street tiles, so tests never contact the tile service.
    await context.route('https://tiles.openfreemap.org/**', route => route.abort());
    await context.route(widgetScript, route => route.fulfill({
      contentType: 'application/javascript',
      body: `
        let sequence = 0;
        const widgets = new Map();
        window.turnstile = {
          render(element, options) {
            if (options.sitekey !== 'synthetic-browser-key' || options.appearance !== 'interaction-only' ||
                !['booking', 'booking_request', 'estimate', 'first-clean-offer'].includes(options.action)) {
              throw new Error('Unexpected Turnstile configuration');
            }
            const id = String(++sequence);
            const complete = () => {
              options.callback('synthetic-token-' + id);
              element.setAttribute('data-test-verified', '');
            };
            const controls = [];
            if (window.manualTestVerification) {
              const verify = document.createElement('button');
              verify.type = 'button';
              verify.textContent = 'Complete test verification';
              verify.addEventListener('click', complete);
              const expire = document.createElement('button');
              expire.type = 'button';
              expire.textContent = 'Expire test verification';
              expire.addEventListener('click', () => {
                element.removeAttribute('data-test-verified');
                options['expired-callback']();
              });
              element.append(verify, expire);
              controls.push(verify, expire);
            } else {
              queueMicrotask(complete);
            }
            widgets.set(id, () => {
              element.removeAttribute('data-test-verified');
              controls.forEach(control => control.remove());
            });
            return id;
          },
          remove(id) { widgets.get(id)?.(); widgets.delete(id); },
        };
      `,
    }));
    await use();
    expect(errors.map(error => error.message), 'Uncaught browser errors').toEqual([]);
  }, { auto: true }],
});

export async function fillRequest(form: Locator, overrides: Partial<EstimateFields> = {}, contact = false) {
  const values = { ...customer, ...overrides };
  await form.getByLabel('Full Name').fill(values.name);
  await form.getByLabel('Email Address', { exact: true }).fill(values.email);
  await form.getByLabel('Phone Number', { exact: true }).fill(values.phone);
  await form.getByLabel('ZIP Code').fill(values.zip);
  await service(form).selectOption(values.category);
  const property = form.getByLabel('Property Type', { exact: true });
  if (overrides.propertyType !== undefined || !await property.inputValue()) await property.selectOption(values.propertyType);
  if (contact) await message(form).fill(values.description);
}

export async function submitToPreview(page: Page, button: Locator) {
  await expect(button.locator('xpath=ancestor::form').locator('[data-test-verified]')).toHaveCount(1);
  const [response] = await Promise.all([
    page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/booking-requests' &&
      response.request().method() === 'POST'
    ),
    button.click(),
  ]);
  const payload = submission(response.request());
  expect(response.status()).toBe(202);
  expect(await response.json()).toEqual({ accepted: true, preview: true, reference: payload.key });
  const confirmation = page.getByRole('status').filter({ hasText: payload.key });
  await expect(confirmation).toBeVisible();
  await expect(confirmation).toContainText(payload.key);
  await expect(confirmation.getByRole('heading')).toBeFocused();
  return payload;
}
