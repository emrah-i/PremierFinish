import { describe, expect, it } from 'vitest';
import { contactDisclosureVersion, disclosureVersion, priorContactDisclosureVersion, priorEstimateDisclosureVersion } from '../src/shared/content';
import {
  descriptionLimit,
  estimateFormIds,
  validateEstimate,
} from '../src/shared/estimates';

const request = {
  name: ' Customer ',
  email: ' Customer@example.invalid ',
  phone: '(240) 555-0142',
  zip: '20850',
  category: 'standard',
  propertyType: 'residential-cleaning',
  description: 'Routine cleaning request.\r\nPlease call to confirm.',
  key: '472e8c2d-74af-4791-b8ea-a2d880405e3b',
  source: 'hero',
  disclosureVersion,
};

describe('booking request intake', () => {
  it('normalizes contact details and preserves message lines', () => {
    expect(validateEstimate(request)).toMatchObject({
      ok: true,
      data: {
        name: 'Customer',
        email: 'customer@example.invalid',
        description: 'Routine cleaning request.\nPlease call to confirm.',
      },
    });
  });

  it('accepts legacy requests and validates optional organization names', () => {
    expect(validateEstimate(request)).toMatchObject({ ok: true, data: { organization: '' } });
    expect(validateEstimate({ ...request, organization: ' Oakview Property Management ' }))
      .toMatchObject({ ok: true, data: { organization: 'Oakview Property Management' } });
    for (const organization of ['Oakview\nProperty Management', 'a'.repeat(101)]) {
      expect(validateEstimate({ ...request, organization }))
        .toMatchObject({ ok: false, fields: { organization: expect.any(String) } });
    }
  });

  it('requires known property types in new estimate and contact payloads and accepts older payloads', () => {
    const { propertyType, ...older } = request;
    const contact = { ...older, source: 'contact', formId: estimateFormIds.contact };
    expect(validateEstimate({ ...older, disclosureVersion: priorEstimateDisclosureVersion }).ok).toBe(true);
    expect(validateEstimate({ ...contact, disclosureVersion: priorContactDisclosureVersion }).ok).toBe(true);
    for (const body of [older, { ...contact, disclosureVersion: contactDisclosureVersion }]) {
      expect(validateEstimate(body)).toMatchObject({ ok: false, fields: { propertyType: expect.any(String) } });
      expect(validateEstimate({ ...body, propertyType })).toMatchObject({ ok: true, data: { propertyType } });
      expect(validateEstimate({ ...body, propertyType: 'other' })).toMatchObject({ ok: true, data: { propertyType: 'other' } });
      expect(validateEstimate({ ...body, propertyType: 'unknown' })).toMatchObject({ ok: false, fields: { propertyType: expect.any(String) } });
    }
  });

  it.each(['standard', 'deep', 'recurring', 'vacation-rental', 'move', 'specialty'])(
    'accepts the published %s cleaning category',
    category => {
      expect(validateEstimate({ ...request, category })).toMatchObject({
        ok: true,
        data: { category },
      });
    },
  );

  it('rejects unpublished categories, incomplete contact details, and invalid ZIPs', () => {
    expect(validateEstimate({
      ...request,
      category: 'commercial',
      email: 'customer',
      zip: '2085',
    })).toMatchObject({
      ok: false,
      fields: {
        category: expect.any(String),
        email: expect.any(String),
        zip: expect.any(String),
      },
    });
  });

  it('accepts every valid five-digit ZIP for manual review', () => {
    for (const zip of ['20850', '20901', '90210', '01234']) {
      expect(validateEstimate({ ...request, zip })).toMatchObject({
        ok: true,
        data: { zip },
      });
    }
  });

  it('bounds optional booking details', () => {
    expect(validateEstimate({ ...request, description: 'x'.repeat(descriptionLimit + 1) }))
      .toMatchObject({ ok: false, fields: { description: expect.any(String) } });
    for (const description of ['', ' ', 'A', 'x'.repeat(descriptionLimit)]) {
      expect(validateEstimate({ ...request, description }).ok).toBe(true);
    }
  });

  it('validates direct, sticky, inline, modal, and contact entry points', () => {
    expect(validateEstimate({
      ...request,
      source: 'hero',
      formId: estimateFormIds.hero,
    })).toMatchObject({ ok: true, data: { formId: estimateFormIds.hero } });
    expect(validateEstimate({
      ...request,
      source: 'sticky',
      formId: estimateFormIds.sticky,
    })).toMatchObject({ ok: true, data: { formId: estimateFormIds.sticky } });
    expect(validateEstimate({
      ...request,
      source: 'inline',
      formId: estimateFormIds.inline,
    })).toMatchObject({ ok: true, data: { formId: estimateFormIds.inline } });
    expect(validateEstimate({
      ...request,
      source: 'footer',
      formId: estimateFormIds.modal,
    })).toMatchObject({ ok: true, data: { formId: estimateFormIds.modal } });
    expect(validateEstimate({
      ...request,
      source: 'header',
      formId: estimateFormIds.hero,
    }).ok).toBe(false);
  });

  it('requires a complete North American phone number', () => {
    for (const phone of ['', '240-555', '+1 (240) 555-014', 'Call 2405550142']) {
      expect(validateEstimate({ ...request, phone }))
        .toMatchObject({ ok: false, fields: { phone: expect.any(String) } });
    }
    for (const phone of ['2405550142', '12405550142', '+1 (240) 555-0142']) {
      expect(validateEstimate({ ...request, phone }).ok).toBe(true);
    }
  });

  it('requires a meaningful Contact message and allows a service selection', () => {
    const contact = {
      ...request,
      source: 'contact',
      formId: estimateFormIds.contact,
    };
    expect(validateEstimate({ ...contact, description: 'Short' }))
      .toMatchObject({ ok: false, fields: { description: expect.any(String) } });
    expect(validateEstimate({
      ...contact,
      category: 'move',
      description: 'Please contact me about move-out cleaning.',
    })).toMatchObject({
      ok: true,
      data: {
        source: 'contact',
        formId: estimateFormIds.contact,
        category: 'move',
      },
    });
  });

  it('rejects unknown fields, stale disclosures, invalid request IDs, and control characters', () => {
    expect(validateEstimate({ ...request, bedrooms: '3' }).ok).toBe(false);
    expect(validateEstimate({ ...request, disclosureVersion: 'old' }).ok).toBe(false);
    expect(validateEstimate({ ...request, key: 'not-a-uuid' }).ok).toBe(false);
    expect(validateEstimate({ ...request, name: 'Bad\u0007Name' }))
      .toMatchObject({ ok: false, fields: { name: expect.any(String) } });
  });
});
