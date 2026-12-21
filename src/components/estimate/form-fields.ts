import { organizationLimit, zipPlaceholder } from '../../shared/estimates';
import { phonePlaceholder } from './phone';

export const customerFieldConfig = [
  { name: 'name', label: 'Full Name', type: 'text', autocomplete: 'name', maxlength: 100, placeholder: 'Jane Smith' },
  { name: 'organization', label: 'Company (optional)', type: 'text', autocomplete: 'organization', maxlength: organizationLimit, placeholder: 'e.g., Oakridge Co.' },
  { name: 'email', label: 'Email Address', type: 'email', autocomplete: 'email', maxlength: 254, placeholder: 'jane@example.com' },
  { name: 'phone', label: 'Phone Number', type: 'tel', autocomplete: 'tel', maxlength: 30, placeholder: phonePlaceholder },
  { name: 'zip', label: 'ZIP Code', type: 'text', autocomplete: 'postal-code', maxlength: 5, placeholder: zipPlaceholder },
] as const;

const [fullName, company, emailAddress, phoneNumber, zipCode] = customerFieldConfig;
export const customerFieldRows = [[fullName, company, zipCode], [emailAddress, phoneNumber]] as const;

export const estimateRequestLabel = 'Request a FREE Estimate';
export const estimateHeading = 'Tell Us About Your Cleaning Needs';
export const servicePlaceholder = 'Select Service';

const organizationExamples = new Map([
  ['standard', 'e.g., Cedar Lane Co.'],
  ['deep', 'e.g., Oakridge Realty'],
  ['recurring', 'e.g., Maplewood Mgmt.'],
  ['vacation-rental', 'e.g., Pinecrest Stays'],
  ['move', 'e.g., Juniper Realty'],
  ['specialty', 'e.g., Summit Facilities'],
]);

export function organizationExample(category: string) {
  return organizationExamples.get(category) ?? 'e.g., Oakridge Co.';
}
