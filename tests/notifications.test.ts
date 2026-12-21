import { afterEach, expect, it, vi } from 'vitest';
import { contactDisclosureVersion, disclosureVersion } from '../src/shared/content';
import { estimateFormIds } from '../src/shared/estimates';
import { sendEstimateEmails } from '../src/server/notifications';
import type { Env } from '../src/server/env';

const env: Env = {
  ASSETS: {} as Fetcher,
  ENVIRONMENT: 'production',
  RESEND_API_KEY: 'test-key',
  EMAIL_FROM: 'support@premier.example.invalid',
  LEAD_EMAIL: 'support@premier.example.invalid',
};
const booking = {
  key: '472e8c2d-74af-4791-b8ea-a2d880405e3b',
  formId: estimateFormIds.hero,
  source: 'hero',
  name: 'Test Customer',
  email: 'customer@example.invalid',
  phone: '240-555-0142',
  zip: '20850',
  category: 'standard',
  propertyType: 'residential-cleaning',
  description: '',
  disclosureVersion,
  token: 'private-verification-token',
} as const;

afterEach(() => vi.unstubAllGlobals());

it('sends an internal estimate request and a separate customer acknowledgment', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    Response.json({ data: [{ id: 'lead' }, { id: 'receipt' }] })
  );
  vi.stubGlobal('fetch', fetch);

  expect(await sendEstimateEmails(env, booking, 'review')).toBe('accepted');
  expect(await sendEstimateEmails(env, {
    ...booking,
    token: 'another-private-token',
  }, 'review')).toBe('accepted');

  const [url, init] = fetch.mock.calls[0];
  const [, retry] = fetch.mock.calls[1];
  expect(url).toBe('https://api.resend.com/emails/batch');
  expect(retry?.headers).toEqual(init?.headers);
  expect(retry?.body).toBe(init?.body);

  const headers = new Headers(init?.headers);
  expect(headers.get('Idempotency-Key')).toMatch(
    new RegExp(`premier.*booking.*${booking.key}`, 'i')
  );

  const [lead, receipt] = JSON.parse(init?.body as string);
  expect(lead.to).toEqual([env.LEAD_EMAIL]);
  expect(lead.reply_to).toBe(booking.email);
  expect(lead.subject).toMatch(/Premier Finish.*estimate request/i);
  for (const value of [
    booking.formId,
    booking.source,
    booking.name,
    booking.email,
    booking.phone,
    booking.zip,
    'Standard Cleaning',
    'Property type: Homes & Residential Buildings',
    'Manual review',
  ]) {
    expect(lead.text).toContain(value);
  }
  expect(lead.text).not.toContain(booking.token);

  expect(receipt.to).toEqual([booking.email]);
  expect(receipt.subject).toMatch(/Premier Finish.*estimate request/i);
  expect(receipt.text).toContain(booking.key);
  expect(receipt.text).toMatch(/follow up with you/i);
  expect(receipt.text).not.toContain(booking.token);
});

it('labels Contact messages separately and includes their message only in the lead email', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    Response.json({ data: [{ id: 'lead' }, { id: 'receipt' }] })
  );
  vi.stubGlobal('fetch', fetch);
  const contact = {
    ...booking,
    source: 'contact' as const,
    formId: estimateFormIds.contact,
    category: 'move',
    description: 'Please contact me about move-out cleaning.',
  };

  expect(await sendEstimateEmails(env, contact, 'review')).toBe('accepted');
  const [lead, receipt] = JSON.parse(fetch.mock.calls[0][1]?.body as string);
  expect(lead.subject).toMatch(/estimate request/i);
  expect(lead.text).toContain('Contact page form');
  expect(lead.text).toContain(contact.description);
  expect(lead.text).toContain('Move-In & Move-Out Cleaning');
  expect(receipt.subject).toMatch(/estimate request/i);
  expect(receipt.text).not.toContain(contact.description);

  expect(await sendEstimateEmails(env, { ...contact, disclosureVersion: contactDisclosureVersion }, 'review')).toBe('accepted');
  const [messageLead, messageReceipt] = JSON.parse(fetch.mock.calls[1][1]?.body as string);
  expect(messageLead.subject).toMatch(/contact message/i);
  expect(messageLead.text).toContain('about your message');
  expect(messageReceipt.subject).toMatch(/received.*message/i);
  expect(messageReceipt.text).not.toContain(contact.description);
});

it('distinguishes a changed idempotent request from provider failure', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(
      Response.json({ name: 'invalid_idempotent_request' }, { status: 409 })
    )
    .mockResolvedValueOnce(
      Response.json({ name: 'rate_limit_exceeded' }, { status: 429 })
    );
  vi.stubGlobal('fetch', fetch);

  expect(await sendEstimateEmails(env, booking, 'review')).toBe('changed');
  expect(await sendEstimateEmails(env, {
    ...booking,
    key: '579a0114-7665-4f6e-bc92-96bf877a3012',
  }, 'review')).toBe('unavailable');
});
