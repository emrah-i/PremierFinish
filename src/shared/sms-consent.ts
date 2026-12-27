import { site } from './content';
import { normalizeFields, validateFields } from './estimates';

export const smsConsentPath = '/sms-consent';
export const smsConsentStorageKey = 'premier-finish-cleaning.sms-consent';
export const privacyPolicyPath = '/privacy-policy';
export const termsPath = '/terms-and-conditions';

// Saved with every choice. Change a version whenever the matching wording changes.
export const smsConsentVersion = 'sms-consent-v1';
export const privacyPolicyVersion = '2026-12-27';
export const termsVersion = '2026-12-27';

export const smsConsentText = `By checking this box, I agree to receive SMS messages from ${site.businessName} regarding appointment confirmations, reminders, service updates, payment reminders, and customer support. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for assistance. Consent to receive SMS messages is not a condition of purchase.`;
/** The page renders the two policy names in this sentence as links. */
export const smsPolicyText = 'View our Privacy Policy and Terms and Conditions.';

export type SmsConsentFields = { firstName: string; lastName: string; email: string; phone: string };
export type SmsConsentErrors = Partial<Record<keyof SmsConsentFields, string>>;
export const smsNameLimit = 100;

/** Convert a US number to E.164. Returns undefined when the area code or exchange cannot exist. */
export function toE164(phone: string) {
  const digits = phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? `+1${digits}` : undefined;
}

export function normalizeSmsConsent(input: Partial<Record<keyof SmsConsentFields, unknown>>): SmsConsentFields {
  const { email, phone } = normalizeFields(input);
  return {
    firstName: normalizeFields({ name: input.firstName }).name,
    lastName: normalizeFields({ name: input.lastName }).name,
    email,
    phone,
  };
}

export function validateSmsConsentFields(fields: SmsConsentFields): SmsConsentErrors {
  const errors: SmsConsentErrors = {};
  const first = validateFields(normalizeFields({ name: fields.firstName, email: fields.email, phone: fields.phone }));
  const last = validateFields(normalizeFields({ name: fields.lastName }));
  if (first.name) errors.firstName = 'Enter your first name (up to 100 characters)';
  if (last.name) errors.lastName = 'Enter your last name (up to 100 characters)';
  if (first.email) errors.email = first.email;
  if (first.phone || !toE164(fields.phone)) errors.phone = 'Enter a valid US mobile number';
  return errors;
}

/** The choice as saved in the customer's browser. */
export function smsConsentRecord(fields: SmsConsentFields, consent: boolean) {
  return {
    ...fields,
    phone: toE164(fields.phone),
    status: consent ? 'opted_in' : 'not_opted_in',
    recordedAt: new Date().toISOString(),
    source: `web:${smsConsentPath}`,
    consentVersion: smsConsentVersion,
    consentText: `${smsConsentText} ${smsPolicyText}`,
    privacyVersion: privacyPolicyVersion,
    termsVersion,
  };
}
