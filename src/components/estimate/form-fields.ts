import { zipPlaceholder } from '../../shared/estimates';
import { phonePlaceholder } from './phone';

export const customerFieldConfig = [
  { name: 'name', label: 'Full Name', type: 'text', autocomplete: 'name', maxlength: 100, placeholder: 'Jane Smith', full: true },
  { name: 'email', label: 'Email Address', type: 'email', autocomplete: 'email', maxlength: 254, placeholder: 'jane@example.com', full: false },
  { name: 'phone', label: 'Phone Number', type: 'tel', autocomplete: 'tel', maxlength: 30, placeholder: phonePlaceholder, full: false },
  { name: 'zip', label: 'ZIP Code', type: 'text', autocomplete: 'postal-code', maxlength: 5, placeholder: zipPlaceholder, full: false },
] as const;

export const servicePlaceholder = 'Select Service';
