import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Env } from '../src/server/env';
import { app } from '../src/server/index';
import { disclosureVersion } from '../src/shared/content';
import { estimateFormIds } from '../src/shared/estimates';
import { firstCleanOfferAction, firstCleanOfferPath } from '../src/shared/first-clean-offer';

vi.mock('../src/content/site.json', async importOriginal => {
  const { default: site } = await importOriginal<{ default: typeof import('../src/content/site.json') }>();
  return {
    default: {
      ...site,
      url: 'https://premier.example.invalid',
      coverageProvisional: false,
      turnstileSiteKey: 'synthetic-public-key',
      bookingKoala: { ...site.bookingKoala, bookingUrl: 'https://booking.example.invalid/book' },
      serviceAreas: [{
        name: 'Montgomery County, MD',
        services: ['standard', 'deep', 'recurring', 'vacation-rental', 'move', 'specialty'],
      }],
    },
  };
});

const origin = 'https://premier.example.invalid';
const verification = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const resend = 'https://api.resend.com/emails/batch';
const resendOffer = 'https://api.resend.com/emails';
const offerCoupon = 'FIRST10-TEST';
const booking = {
  name: 'Test Customer',
  email: 'customer@example.invalid',
  phone: '240-555-0142',
  zip: '20850',
  category: 'standard',
  propertyType: 'residential-cleaning',
  description: '',
  formId: estimateFormIds.modal,
  source: 'header',
  disclosureVersion,
  key: '472e8c2d-74af-4791-b8ea-a2d880405e3b',
  token: 'synthetic-token',
};
const verified = {
  success: true,
  action: 'booking',
  hostname: new URL(origin).hostname,
};
const limit = vi.fn<NonNullable<Env['RATE_LIMITER']>['limit']>();
const turnstile = vi.fn<typeof fetch>();
const email = vi.fn<typeof fetch>();
const env: Env = {
  ASSETS: {} as Fetcher,
  ENVIRONMENT: 'production',
  SITE_URL: origin,
  RATE_LIMITER: { limit },
  TURNSTILE_SECRET_KEY: 'synthetic-secret',
  RESEND_API_KEY: 'synthetic-resend-key',
  EMAIL_FROM: 'support@premier.example.invalid',
  LEAD_EMAIL: 'support@premier.example.invalid',
};

beforeEach(() => {
  limit.mockReset().mockResolvedValue({ success: true });
  turnstile.mockReset().mockImplementation(async () => Response.json(verified));
  email.mockReset().mockImplementation(async () =>
    Response.json({ data: [{ id: 'lead' }, { id: 'receipt' }] })
  );
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    if (url === verification) return turnstile(url, init);
    if (url === resend) return email(url, init);
    if (url === resendOffer) return email(url, init);
    throw new Error(`Unexpected provider URL: ${url}`);
  });
});
afterEach(() => vi.unstubAllGlobals());

function submit(
  body: unknown = booking,
  headers: Record<string, string> = {},
  bindings: Env = env,
  path = '/api/booking-requests',
) {
  return app.request(`${origin}${path}`, {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '192.0.2.1',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }, bindings);
}

const offerRequest = {
  propertyType: booking.propertyType,
  name: booking.name,
  email: booking.email,
  phone: booking.phone,
  zip: '01234',
  category: booking.category,
  key: booking.key,
  token: booking.token,
};
const offerEnv = { ...env, FIRST_CLEAN_COUPON_CODE: offerCoupon };

it('emails a first-clean code only to the claimant and retries with the same Resend key', async () => {
  turnstile.mockImplementation(async () => Response.json({ ...verified, action: firstCleanOfferAction }));
  email.mockResolvedValueOnce(Response.json({ message: 'Service unavailable' }, { status: 503 }));
  email.mockResolvedValueOnce(Response.json({ id: 'offer-email' }));

  const failed = await submit(offerRequest, {}, offerEnv, firstCleanOfferPath);
  expect(failed.status).toBe(503);
  const retried = await submit({ ...offerRequest, token: 'fresh-token' }, {}, offerEnv, firstCleanOfferPath);
  expect(retried.status).toBe(202);
  expect(await retried.json()).toEqual({ accepted: true, preview: false });
  expect(limit).toHaveBeenCalledWith({ key: 'first-clean-offer:192.0.2.1' });
  const [[url, first], [, second]] = email.mock.calls;
  expect(url).toBe(resendOffer);
  expect(new Headers(first?.headers).get('Idempotency-Key')).toContain(offerRequest.key);
  expect(second?.headers).toEqual(first?.headers);
  expect(second?.body).toBe(first?.body);
  const payload = JSON.parse(String(first?.body));
  expect(payload.to).toEqual([offerRequest.email]);
  expect(payload.subject).toContain('10% off');
  expect(payload.text).toContain(offerCoupon);
  expect(payload.text).toContain('10% off');
  expect(payload.text).toContain('https://booking.example.invalid/book');
  expect(payload.text).not.toContain(offerRequest.token);
});

it('stops the first-clean offer for invalid input, wrong verification, and an unconfigured coupon', async () => {
  for (const propertyType of [undefined, 'warehouse']) {
    expect((await submit({ ...offerRequest, propertyType }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  }
  expect((await submit({ ...offerRequest, zip: '12' }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  expect((await submit({ ...offerRequest, phone: '' }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  expect((await submit({ ...offerRequest, phone: 'wrong' }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  expect((await submit({ ...offerRequest, category: '' }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  expect((await submit({ ...offerRequest, category: 'commercial' }, {}, offerEnv, firstCleanOfferPath)).status).toBe(400);
  expect((await submit(offerRequest, {}, env, firstCleanOfferPath)).status).toBe(503);
  expect(turnstile).not.toHaveBeenCalled();
  expect((await submit(offerRequest, {}, offerEnv, firstCleanOfferPath)).status).toBe(403);
  expect(email).not.toHaveBeenCalled();
});

it.each<{ label: string; status: number; body: unknown; headers?: Record<string, string> }>([
  { label: 'missing origin', status: 403, body: booking, headers: { Origin: '' } },
  { label: 'foreign origin', status: 403, body: booking, headers: { Origin: 'https://elsewhere.example.invalid' } },
  { label: 'non-JSON body', status: 415, body: booking, headers: { 'Content-Type': 'text/plain' } },
  { label: 'malformed JSON', status: 400, body: '{' },
  { label: 'invalid request shape', status: 400, body: [booking] },
  { label: 'invalid fields', status: 400, body: { ...booking, phone: '', zip: '123' } },
  { label: 'unknown property type', status: 400, body: { ...booking, propertyType: 'warehouse' } },
  { label: 'oversized request', status: 413, body: { ...booking, description: 'x'.repeat(17_000) } },
])('rejects $label before contacting providers', async ({ status, body, headers }) => {
  const response = await submit(body, headers);
  expect(response.status).toBe(status);
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
  expect(await response.json()).toHaveProperty('message');
  expect(turnstile).not.toHaveBeenCalled();
  expect(email).not.toHaveBeenCalled();
});

it.each(['RATE_LIMITER', 'TURNSTILE_SECRET_KEY', 'RESEND_API_KEY', 'EMAIL_FROM', 'LEAD_EMAIL'] as const)(
  'returns a contact fallback when %s is missing',
  async binding => {
    const response = await submit(booking, {}, { ...env, [binding]: undefined });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      message: expect.stringMatching(/email/i),
    });
    expect(turnstile).not.toHaveBeenCalled();
    expect(email).not.toHaveBeenCalled();
  },
);

it('rate limits by IP with retry guidance', async () => {
  limit.mockResolvedValueOnce({ success: false });
  const response = await submit();
  expect(response.status).toBe(429);
  expect(response.headers.get('Retry-After')).toBe('60');
  expect(limit).toHaveBeenCalledWith({
    key: expect.stringMatching(/booking.*192\.0\.2\.1/i),
  });
  expect(turnstile).not.toHaveBeenCalled();
  expect(email).not.toHaveBeenCalled();
});

it('accepts a honeypot submission without provider calls', async () => {
  const response = await submit({
    ...booking,
    website: 'https://bot.example.invalid',
  });
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ accepted: true, preview: false });
  expect(turnstile).not.toHaveBeenCalled();
  expect(email).not.toHaveBeenCalled();
});

it.each([
  { success: false },
  { ...verified, action: 'another-form' },
  { ...verified, hostname: 'elsewhere.example.invalid' },
])('requests fresh verification for an invalid Turnstile result', async result => {
  turnstile.mockResolvedValueOnce(Response.json(result));
  const response = await submit();
  expect(response.status).toBe(403);
  expect(await response.json()).toMatchObject({ refreshToken: true });
  expect(email).not.toHaveBeenCalled();
});

it.each(['20850', '20901', '90210', '01234'])(
  'forwards valid ZIP %s for manual review',
  async zip => {
    const response = await submit({ ...booking, zip });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({
      accepted: true,
      preview: false,
      reference: booking.key,
    });
    expect(turnstile).toHaveBeenCalledOnce();
    expect(email).toHaveBeenCalledOnce();
    const [lead, receipt] = JSON.parse(String(email.mock.calls[0][1]?.body));
    expect(lead.text).toContain('Manual review');
    expect(receipt.to).toEqual([booking.email]);
  },
);

it.each(['standard', 'deep', 'recurring', 'vacation-rental', 'move', 'specialty'])(
  'accepts the %s cleaning service',
  async category => {
    const response = await submit({ ...booking, category });
    expect(response.status).toBe(202);
    const [lead] = JSON.parse(String(email.mock.calls[0][1]?.body));
    expect(lead.text).toContain(category);
  },
);

it('includes the organization in the business email only', async () => {
  const response = await submit({ ...booking, organization: ' Oakview Property Management ' });
  expect(response.status).toBe(202);
  const [lead, receipt] = JSON.parse(String(email.mock.calls[0][1]?.body));
  expect(lead.text).toContain('Organization: Oakview Property Management');
  expect(receipt.text).not.toContain('Oakview Property Management');
});

it('rejects categories not published on the site', async () => {
  const response = await submit({ ...booking, category: 'commercial' });
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    fields: { category: expect.any(String) },
  });
  expect(email).not.toHaveBeenCalled();
});

it.each([
  { providerStatus: 409, data: { name: 'invalid_idempotent_request' }, appStatus: 409 },
  { providerStatus: 429, data: { name: 'rate_limit_exceeded' }, appStatus: 503 },
  { providerStatus: 200, data: { data: [{ id: 'lead' }] }, appStatus: 503 },
])('withholds confirmation when Resend acceptance is incomplete', async ({
  providerStatus,
  data,
  appStatus,
}) => {
  email.mockResolvedValueOnce(Response.json(data, { status: providerStatus }));
  const response = await submit();
  expect(response.status).toBe(appStatus);
  expect(await response.json()).not.toHaveProperty('reference');
});
