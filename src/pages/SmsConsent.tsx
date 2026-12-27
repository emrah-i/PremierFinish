import { createSignal, onMount, Show } from 'solid-js';
import FieldErrorTooltip from '../components/estimate/FieldErrorTooltip';
import { phonePlaceholder, rememberPhoneEdit, updatePhoneInput } from '../components/estimate/phone';
import { Icon } from '../components/Icon';
import { site } from '../shared/content';
import {
  normalizeSmsConsent, privacyPolicyPath, smsConsentPath, smsConsentRecord, smsConsentStorageKey, smsConsentText,
  smsNameLimit, termsPath, validateSmsConsentFields, type SmsConsentErrors, type SmsConsentFields,
} from '../shared/sms-consent';
import './sms-consent.css';

const fieldRows = [
  [
    { name: 'firstName', label: 'First Name', type: 'text', autocomplete: 'given-name', maxlength: smsNameLimit, placeholder: 'Jane' },
    { name: 'lastName', label: 'Last Name', type: 'text', autocomplete: 'family-name', maxlength: smsNameLimit, placeholder: 'Smith' },
  ],
  [
    { name: 'email', label: 'Email Address', type: 'email', autocomplete: 'email', maxlength: 254, placeholder: 'jane@example.com' },
    { name: 'phone', label: 'Mobile Phone Number', type: 'tel', autocomplete: 'tel', maxlength: 30, placeholder: phonePlaceholder },
  ],
] as const;
type Field = typeof fieldRows[number][number];

function ConsentForm() {
  const [ready, setReady] = createSignal(false);
  const [errors, setErrors] = createSignal<SmsConsentErrors>({});
  const [attempt, setAttempt] = createSignal(0);
  const [message, setMessage] = createSignal('');
  const [receipt, setReceipt] = createSignal<{ optedIn: boolean }>();
  let phoneInput!: HTMLInputElement;
  const id = (name: string) => `sms-${name}`;
  const focus = (name: string) => queueMicrotask(() => document.getElementById(id(name))?.focus());
  onMount(() => setReady(true));

  function showErrors(fields: SmsConsentErrors) {
    setErrors(fields);
    const first = fieldRows.flat().find(field => fields[field.name])?.name;
    if (!first) return false;
    setAttempt(previous => previous + 1);
    focus(first);
    return true;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!ready()) return;
    const data = new FormData(event.currentTarget as HTMLFormElement);
    const fields = normalizeSmsConsent({ ...Object.fromEntries(data), phone: updatePhoneInput(phoneInput) });
    const consent = data.has('consent');
    setMessage('');
    if (showErrors(validateSmsConsentFields(fields))) return;
    try {
      window.localStorage.setItem(smsConsentStorageKey, JSON.stringify(smsConsentRecord(fields, consent)));
    } catch {
      setMessage('Your browser blocked saving. Allow site storage and try again, or contact us by email.');
      focus('error');
      return;
    }
    setReceipt({ optedIn: consent });
    focus('receipt');
  }

  function textField(field: Field) {
    const phone = field.name === 'phone';
    const error = () => errors()[field.name as keyof SmsConsentFields];
    const editPhone = phone ? (event: Event) => { updatePhoneInput(phoneInput, event); } : undefined;
    return <div class="dialog-field">
      <label for={id(field.name)}>{field.label}</label>
      <input ref={input => { if (phone) phoneInput = input; }} id={id(field.name)} name={field.name} class="rounded" type={field.type}
        autocomplete={field.autocomplete} maxlength={field.maxlength} placeholder={field.placeholder} required
        aria-invalid={error() ? true : undefined} aria-describedby={error() ? id(`${field.name}-error`) : undefined}
        onBeforeInput={phone ? rememberPhoneEdit : undefined} onChange={editPhone} onPaste={editPhone} onInput={editPhone} />
      <FieldErrorTooltip id={id(`${field.name}-error`)} message={error()} attempt={attempt()} />
    </div>;
  }

  return <Show when={!receipt()} fallback={<div class="estimate-feedback" role="status">
    <h2 id={id('receipt')} tabindex="-1">{receipt()?.optedIn ? 'You’re Signed Up for Texts' : 'You’re Not Signed Up for Texts'}</h2>
    <Show when={receipt()?.optedIn} fallback={<>
      <p>You left the SMS box unchecked, so this form did not sign you up for texts. You can still use all of our services.</p>
      <p>If you meant to sign up, <a class="inline-link font-bold" href={smsConsentPath}>return to the form</a> and check the box.</p>
      <p><a class="inline-link font-bold" href="/contact">Contact Us</a> to request a cleaning or ask a question.</p>
    </>}>
      <p>You agreed to receive SMS messages from {site.businessName} about your appointments and service.</p>
      <p>Reply <strong>STOP</strong> to any message to opt out, or <strong>HELP</strong> for assistance.</p>
    </Show>
    <p>Your choice is saved in this browser.</p>
  </div>}>
    <form id="sms-consent-form" aria-label="Text message preferences" noValidate onSubmit={submit}>
      <fieldset class="estimate-form-fields" disabled={!ready()}>
        <legend class="sr-only">Contact Details and Text Message Preferences</legend>
        <div class="dialog-fields">{fieldRows.flat().map(textField)}</div>
        <div class="sms-consent-choice">
          <label class="marketing-email-choice">
            <span class="marketing-email-control">
              <input class="rounded" type="checkbox" name="consent" value="yes" aria-describedby={id('policies')} />
              <Icon name="check" size={12} />
            </span>
            <span><strong>Text messages (optional).</strong> {smsConsentText}</span>
          </label>
          {/* Links stay outside the label so that opening a policy cannot check the box. */}
          <p id={id('policies')}>View our <a class="inline-link font-bold" href={privacyPolicyPath}>Privacy Policy</a> and{' '}
            <a class="inline-link font-bold" href={termsPath}>Terms and Conditions</a>.</p>
        </div>
        <Show when={message()}><p class="form-error rounded" id={id('error')} tabindex="-1" role="alert">{message()}</p></Show>
        <button type="submit" class="button button-primary rounded" disabled={!ready()}>
          Yes, Sign Me Up! <Icon name="chevron-right" size={12} />
        </button>
      </fieldset>
    </form>
  </Show>;
}

export function SmsConsent() {
  return <main id="main-content" tabindex="-1" class="shell support-page sms-consent-page">
    <h1>Text Message Notifications</h1>
    <p>Choose whether {site.businessName} can text you about your cleaning service. We can send booking confirmations, appointment reminders, cancellation and rescheduling notices, service status updates, payment reminders, and customer support messages.</p>
    <p>Texts are optional. To decline, leave the box unchecked. You can request and book services without them, and we won’t send marketing messages through this program.</p>
    <Show when={site.smsPhone}>{phone => <p>Our texts come from <strong>{phone()}</strong>.</p>}</Show>
    <div class="sms-consent-panel rounded">
      <noscript><p class="fallback-note">This form needs JavaScript. To set your text message preferences without it, please email us.</p></noscript>
      <ConsentForm />
    </div>
    <p class="sms-consent-help">{site.businessName} is operated by {site.legalName}. Need help? Email{' '}
      <a class="inline-link font-bold" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> or call{' '}
      <a class="inline-link font-bold" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone.replace(/^\+1\s*/, '')}</a>.</p>
  </main>;
}
