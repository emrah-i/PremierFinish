import { isRequestKey, normalizeFields, validateFields } from './estimates';

export const firstCleanOfferPath = '/api/first-clean-offer';
export const firstCleanOfferAction = 'first-clean-offer';

const fields = ['name', 'organization', 'email', 'phone', 'zip', 'propertyType', 'category', 'key', 'token', 'website'];

export function validateFirstCleanOffer(value: unknown) {
  const invalid = { ok: false, message: 'Send a valid offer request.' } as const;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid;
  const input = value as Record<string, unknown>;
  if (Object.entries(input).some(([key, item]) => !fields.includes(key) || typeof item !== 'string')) return invalid;

  const key = typeof input.key === 'string' ? input.key.trim().toLowerCase() : '';
  const token = typeof input.token === 'string' ? input.token.trim() : '';
  if (!isRequestKey(key) || token.length > 2048) return invalid;

  const data = normalizeFields(input);
  const { name, email, phone, zip, propertyType, category } = data;
  const errors = validateFields(data, false, true);
  const error = errors.name ?? errors.organization ?? errors.email ?? errors.phone ?? errors.zip ?? errors.propertyType ?? errors.category;
  if (error) return { ok: false, message: error } as const;
  return { ok: true, data: { name, email, phone, zip, propertyType, category, key, token } } as const;
}
