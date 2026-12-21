import { contactDisclosure, contactDisclosureVersion, disclosure, disclosureVersion, displayedCategories, marketingConsentText, priorContactDisclosureVersion, priorEstimateDisclosureVersion, site } from '../shared/content';
import { estimateFormIds, legacyBookingDisclosureVersion, previousDisclosureVersion, propertyTypes, reviewDisclosureVersion, type EstimateRequest, type EstimateSource } from '../shared/estimates';
import { bookingKoala } from '../shared/booking';
import type { Env } from './env';

const previousDisclosure = 'Premier Finish Cleaning will use these details to review and respond to your request.';
const reviewDisclosure = 'We use your information to review your project, check coverage, and follow up with you.';
const legacyBookingDisclosure = `By submitting this form, you authorize ${site.businessName} to contact you by phone or email about your cleaning request.`;
const sources: Record<EstimateSource, string> = {
  hero: 'Homepage hero (' + estimateFormIds.hero + ')',
  sticky: 'Sticky booking bar (' + estimateFormIds.sticky + ')',
  inline: 'Bottom of homepage (' + estimateFormIds.inline + ')',
  banner: 'Legacy homepage booking form or sticky bar',
  header: 'Header booking button',
  services: 'Service booking request',
  footer: 'Footer booking button',
  contact: 'Contact page booking button',
};

export async function sendEstimateEmails(env: Env, data: EstimateRequest, coverage: 'covered' | 'review') {
  const { RESEND_API_KEY: key, EMAIL_FROM: from, LEAD_EMAIL: recipient } = env;
  if (!key || !from || !recipient) return 'unavailable';
  const contact = data.formId === estimateFormIds.contact;
  const estimate = data.disclosureVersion === disclosureVersion || data.disclosureVersion === priorEstimateDisclosureVersion;
  const category = displayedCategories.find(item => item.id === data.category)?.name ?? (data.category === 'other' ? 'Other' : 'Not sure');
  const propertyType = propertyTypes.find(item => item.id === data.propertyType)?.label;
  const intakeDisclosure = data.disclosureVersion === previousDisclosureVersion ? previousDisclosure
    : data.disclosureVersion === reviewDisclosureVersion ? reviewDisclosure
    : data.disclosureVersion === contactDisclosureVersion || data.disclosureVersion === priorContactDisclosureVersion ? contactDisclosure
    : data.disclosureVersion === legacyBookingDisclosureVersion ? legacyBookingDisclosure : disclosure;
  const leadType = estimate ? 'estimate request' : contact ? 'contact message' : 'booking request';
  const receiptType = estimate ? 'estimate request' : contact ? 'message' : 'booking request';
  const receiptMessage = estimate ? 'We received your cleaning estimate request. Our team will review the details and follow up with you.'
    : contact ? 'Thanks for contacting us. Our team will follow up with you.'
    : 'We received your cleaning request. Our team will review the details and contact you to confirm scope, pricing, and availability. Your appointment is not confirmed yet.';
  const tags = [{ name: 'form_id', value: data.formId }, { name: 'source', value: data.source }];
  const details = [
    `Reference: ${data.key}`,
    `Form ID: ${data.formId}`,
    `Entry point: ${contact ? 'Contact page form' : estimate && data.source === 'services' ? 'Service page estimate form' : sources[data.source]} [${data.source}]`,
    `Name: ${data.name}`,
    ...(data.organization ? [`Organization: ${data.organization}`] : []),
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `${contact ? 'ZIP code' : 'Home ZIP'}: ${data.zip}`,
    ...(data.category ? [`Cleaning service: ${category} [${data.category}]`] : []),
    ...(propertyType ? [`Property type: ${propertyType}`] : []),
    ...(contact ? [] : [
      `Coverage: ${coverage === 'covered' ? 'Covered' : 'Manual review'}`,
    ]),
    `Marketing email opt-in: ${data.marketingConsentVersion ? 'Yes' : 'No'}`,
    ...(data.marketingConsentVersion ? [
      `Marketing consent version: ${data.marketingConsentVersion}`,
      `Marketing consent wording: ${marketingConsentText}`,
      `Consent timestamp (UTC): ${data.marketingConsentedAt ?? 'See email timestamp for this older form'}`,
    ] : []),
    `Intake disclosure (${data.disclosureVersion}): ${intakeDisclosure}`,
    ...(contact || data.description ? ['', contact ? 'Message:' : 'Cleaning details:', data.description] : []),
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `premier-finish/booking-request/${data.key}`,
      },
      signal: AbortSignal.timeout(8_000),
      body: JSON.stringify([
        {
          from, to: [recipient], reply_to: data.email, tags,
          subject: `New Premier Finish ${leadType} [${data.formId}]`,
          text: details,
        },
        {
          from, to: [data.email], reply_to: site.email, tags,
          subject: `We received your Premier Finish ${receiptType}`,
          text: `${receiptMessage}\n\nReference: ${data.key}\n\n${site.businessName}`,
        },
      ]),
    });
    if (response.ok) {
      const result = await response.json<{ data?: { id?: unknown }[] }>();
      if (result.data?.length === 2 && result.data.every(item => typeof item?.id === 'string' && !!item.id)) return 'accepted';
    } else if (response.status === 409) {
      const result = await response.json<{ name?: string }>();
      if (result.name === 'invalid_idempotent_request') return 'changed';
    }
  } catch {
    // A timeout can follow provider acceptance. The next attempt uses the same key and payload.
  }
  return 'unavailable';
}

export async function sendFirstCleanOffer(env: Env, data: { name: string; email: string; key: string }) {
  const { RESEND_API_KEY: key, EMAIL_FROM: from, FIRST_CLEAN_COUPON_CODE: coupon } = env;
  if (!key || !from || !coupon?.trim() || !bookingKoala.bookingUrl) return 'unavailable';

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `premier-finish/first-clean-offer/${data.key}`,
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from, to: [data.email], reply_to: site.email,
        subject: 'Your 10% off code from Premier Finish Cleaning',
        text: `Hi ${data.name},\n\nUse ${coupon.trim()} at checkout for 10% off your first cleaning with ${site.businessName}.\n\nBook online: ${bookingKoala.bookingUrl}\n\nThis offer is for new clients.`,
      }),
    });
    if (response.ok) {
      const result = await response.json<{ id?: unknown }>();
      if (typeof result.id === 'string' && result.id) return 'accepted';
    } else if (response.status === 409) {
      const result = await response.json<{ name?: string }>();
      if (result.name === 'invalid_idempotent_request') return 'changed';
    }
  } catch {
    // Preserve the request key in the browser so a retry can recover ambiguous provider acceptance.
  }
  return 'unavailable';
}

