import { expect, it } from 'vitest';
import { app } from '../src/server/index';
import { normalizeSmsConsent, toE164, validateSmsConsentFields } from '../src/shared/sms-consent';

it('normalizes US numbers to E.164', () => {
  for (const phone of ['2405550142', '240-555-0142', '1 240 555 0142', '+1 (240) 555-0142']) expect(toE164(phone)).toBe('+12405550142');
  for (const phone of ['', '555-0142', '1405550142', '2400550142', '+44 20 7946 0958', '24055501425']) expect(toE164(phone)).toBeUndefined();
});

it('names the fields that need attention', () => {
  const valid = { firstName: ' Test ', lastName: 'Customer', email: 'Customer@Example.invalid', phone: '2405550142' };
  expect(validateSmsConsentFields(normalizeSmsConsent(valid))).toEqual({});
  expect(Object.keys(validateSmsConsentFields(normalizeSmsConsent({}))).sort()).toEqual(['email', 'firstName', 'lastName', 'phone']);
  expect(validateSmsConsentFields(normalizeSmsConsent({ ...valid, phone: '+1 (123) 055-0142' }))).toHaveProperty('phone');
});

it('redirects the old policy addresses', async () => {
  for (const [from, to] of [['/privacy', '/privacy-policy'], ['/terms', '/terms-and-conditions']]) {
    const response = await app.request(`https://premier.example.invalid${from}`, {}, { ENVIRONMENT: 'staging' });
    expect(response.status).toBe(308);
    expect(response.headers.get('Location')).toBe(to);
  }
});
