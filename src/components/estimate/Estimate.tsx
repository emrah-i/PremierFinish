import { createEffect, createSignal, For, onMount, Show } from 'solid-js';
import { contactDisclosureVersion, disclosureVersion, displayedCategories, marketingConsentText, marketingConsentVersion, site } from '../../shared/content';
import { descriptionLimit, estimateFormIds, normalizeFields, validateFields, type EstimateFields, type EstimateSource, type FieldErrors } from '../../shared/estimates';
import { Icon } from '../Icon';
import FieldErrorTooltip from './FieldErrorTooltip';
import { useFormDraft } from './form-draft';
import { customerFieldConfig, servicePlaceholder } from './form-fields';
import { rememberPhoneEdit, updatePhoneInput } from './phone';
import { createTurnstile } from './Turnstile';
import { bookingPath } from '../../shared/booking';

export function MarketingEmailCheckbox(props: { checked: boolean; onChange: (checked: boolean) => void }) {
  return <label class="marketing-email-choice">
    <span class="marketing-email-control">
      <input class="rounded" type="checkbox" checked={props.checked} onChange={event => props.onChange(event.currentTarget.checked)} />
      <Icon name="check" size={12} />
    </span>
    <span>{marketingConsentText}</span>
  </label>;
}

type Receipt = { reference?: string; preview?: boolean };
type EstimateResponse = Receipt & { message?: string; fields?: FieldErrors; refreshToken?: boolean };
export function EstimateForm(props: { prefix: string; contact?: boolean; category?: string; variant?: 'hero' }) {
  const [ready, setReady] = createSignal(false);
  const draft = useFormDraft();
  const category = () => draft.value('category') ?? props.category ?? '';
  const description = () => props.contact ? draft.value('message') ?? '' : '';
  const [errors, setErrors] = createSignal<FieldErrors>({});
  const [attempt, setAttempt] = createSignal(0);
  const [message, setMessage] = createSignal('');
  const [pending, setPending] = createSignal(false);
  const [receipt, setReceipt] = createSignal<Receipt>();
  const email = () => normalizeFields({ email: draft.value('email') }).email;
  const [consentedEmail, setConsentedEmail] = createSignal<string>();
  createEffect(() => {
    if (consentedEmail() && consentedEmail() !== email()) setConsentedEmail(undefined);
  });
  const id = (name: string) => `${props.prefix}-${name}`;
  const formId = props.contact ? estimateFormIds.contact : props.variant === 'hero' ? estimateFormIds.hero : estimateFormIds.inline;
  let verification!: HTMLDivElement;
  const { clear: clearVerification, error: verificationError, retry: showVerification, start: startVerification, token } =
    createTurnstile('booking', () => verification);
  let phoneInput!: HTMLInputElement;
  const editPhone = (event: Event) => draft.save({ phone: updatePhoneInput(phoneInput, event) });
  const source: EstimateSource = props.contact ? 'contact' : props.variant === 'hero' ? (props.category ? 'services' : 'hero') : 'inline';
  let latest: { key: string; fingerprint: string; consentedAt?: string } | undefined;
  onMount(() => setReady(true));
  function focus(name: string) {
    queueMicrotask(() => document.getElementById(id(name))?.focus());
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!ready() || pending()) return;
    const data = new FormData(event.target as HTMLFormElement);
    const get = (field: keyof EstimateFields) => String(data.get(field) ?? '');
    const fields = {
      name: get('name'), email: get('email'), phone: updatePhoneInput(phoneInput), zip: get('zip'),
      category: get('category'), description: get('description'),
    };
    const changes: Partial<EstimateFields> & { message?: string } = {};
    for (const { name } of customerFieldConfig) {
      if (fields[name] !== (draft.value(name) ?? '')) changes[name] = fields[name];
    }
    if (fields.category !== category()) changes.category = fields.category;
    if (props.contact && fields.description !== description()) changes.message = fields.description;
    if (Object.keys(changes).length) draft.save(changes);
    const values = normalizeFields(fields);
    const fieldErrors = validateFields(values, props.contact);
    setErrors(fieldErrors);
    setMessage('');
    const invalid = Object.keys(fieldErrors) as (keyof EstimateFields)[];
    if (invalid.length) {
      setAttempt(previous => previous + 1);
      focus(invalid[0]);
      return;
    }
    if (site.turnstileSiteKey && !token()) {
      startVerification();
      setMessage('Complete verification before sending your request.');
      focus('error');
      return;
    }
    const consent = consentedEmail() === values.email ? marketingConsentVersion : undefined;
    const fingerprint = JSON.stringify({ ...values, source, consent });
    if (latest?.fingerprint !== fingerprint) latest = {
      key: crypto.randomUUID(), fingerprint, consentedAt: consent ? new Date().toISOString() : undefined,
    };
    const clearSubmittedDraft = draft.clearProjectAfterSuccess();
    setPending(true);
    try {
      const response = await fetch('/api/booking-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values, key: latest.key, formId, source, disclosureVersion: props.contact ? contactDisclosureVersion : disclosureVersion, marketingConsentVersion: consent,
          marketingConsentedAt: latest.consentedAt, token: token(),
          website: data.get('website') || '',
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const result = await response.json() as EstimateResponse;
      if (!response.ok) {
        setErrors(result.fields ?? {});
        const firstInvalidField = Object.keys(result.fields ?? {})[0];
        if (firstInvalidField) setAttempt(previous => previous + 1);
        setMessage(response.status === 400 && firstInvalidField ? '' : result.message || 'Try again or contact us by email.');
        if (response.status === 409) latest = undefined;
        if (result.refreshToken || site.turnstileSiteKey) void showVerification();
        focus(firstInvalidField ?? 'error');
        return;
      }
      clearVerification();
      setReceipt(result);
      clearSubmittedDraft();
      setConsentedEmail(undefined);
      latest = undefined;
      focus('receipt');
    } catch {
      setMessage('We couldn\'t confirm your request. Please try again or contact us by email.');
      void showVerification();
      focus('error');
    } finally {
      setPending(false);
    }
  }

  const attrs = (field: keyof EstimateFields, descriptionId?: string) => ({
    id: id(field),
    name: field,
    'aria-invalid': errors()[field] ? true : undefined,
    'aria-describedby': [descriptionId, errors()[field] ? id(`${field}-error`) : undefined].filter(Boolean).join(' ') || undefined,
  });
  function FieldError(props: { field: keyof EstimateFields }) {
    return <FieldErrorTooltip id={id(`${props.field}-error`)} message={errors()[props.field]} attempt={attempt()} />;
  }

  return <div class={props.variant === 'hero' ? 'hero-estimate rounded' : 'bottom-estimate-form'}>
    <Show when={props.variant === 'hero'}>
      <h2 id="hero-estimate-title">Tell Us About Your Home</h2>
      <p class="hero-estimate-intro">Tell us what you need and we’ll follow up with an estimate for your home.</p>
    </Show>
    <Show when={!receipt()} fallback={<div class="estimate-feedback" role="status">
      <h3 id={id('receipt')} tabindex="-1">{props.contact
        ? (receipt()?.preview ? 'Preview Message Accepted' : 'Message Received')
        : (receipt()?.preview ? 'Preview Estimate Request Accepted' : 'Estimate Request Received')}</h3>
      <p>{receipt()?.preview ? 'No notifications were sent and no request was stored.'
        : props.contact ? 'Thanks for contacting us. Our team will follow up with you.' : 'We’ll review your details and follow up about the cleaning estimate.'}</p>
      <Show when={receipt()?.reference}><p>Reference <strong>{receipt()?.reference}</strong></p></Show>
    </div>}>
      <form id={formId} method="post" action="/api/booking-requests" aria-label={props.contact ? 'Contact form' : props.variant === 'hero' ? 'Hero estimate request' : 'Estimate request'} noValidate onSubmit={submit} onFocusIn={startVerification} aria-busy={pending()}>
        <fieldset class="estimate-form-fields" disabled={!ready()}>
          <legend class="sr-only">Contact and Cleaning Details</legend>
          <div class="dialog-fields">
            <For each={customerFieldConfig}>{field => {
              function edit(event: Event & { currentTarget: HTMLInputElement }) {
                if (field.name === 'phone') editPhone(event);
                else if ((draft.value(field.name) ?? '') !== event.currentTarget.value) {
                  draft.save({ [field.name]: event.currentTarget.value });
                }
              }
              return <div class="dialog-field" classList={{ 'dialog-field-full': field.full }}>
                <label for={id(field.name)}>{field.label}</label>
                <input ref={input => { if (field.name === 'phone') phoneInput = input; }} {...attrs(field.name)} class="rounded" type={field.type} autocomplete={field.autocomplete} maxlength={field.maxlength} inputmode={field.name === 'zip' ? 'numeric' : undefined} placeholder={field.placeholder} required value={draft.value(field.name) ?? ''}
                  onBeforeInput={field.name === 'phone' ? rememberPhoneEdit : undefined}
                  onChange={edit} onPaste={field.name === 'phone' ? editPhone : undefined} onInput={edit} />
                <FieldError field={field.name} />
              </div>;
            }}</For>
            <div class="dialog-field">
              <label for={id('category')}>Cleaning Service</label>
              <select {...attrs('category')} class="rounded" required onChange={event => {
                draft.save({ category: event.currentTarget.value });
              }}>
                <option value="" selected={category() === ''}>{servicePlaceholder}</option>
                <For each={displayedCategories}>{item => <option value={item.id} selected={category() === item.id}>{item.name}</option>}</For>
                <option value="other" selected={category() === 'other'}>Other</option>
              </select>
              <FieldError field="category" />
            </div>
            <Show when={props.contact}><div class="dialog-field dialog-field-full">
              <label for={id('description')}>Message</label>
              <div class="field-tooltip-anchor">
                <textarea {...attrs('description')} class="rounded" required rows={6} maxlength={descriptionLimit} placeholder="Tell us how we can help." value={description()}
                  onInput={event => draft.save({ message: event.currentTarget.value })} />
                <FieldError field="description" />
              </div>
            </div></Show>
          </div>
          {/* Marketing emails are paused; uncomment to restore opt-in.
          <MarketingEmailCheckbox checked={consentedEmail() === email()} onChange={checked => setConsentedEmail(checked ? email() : undefined)} />
          */}
          <div class="honeypot" aria-hidden="true"><label>Website<input class="rounded" tabindex="-1" name="website" autocomplete="off" /></label></div>
          <div ref={verification} />
          <Show when={verificationError()}><button type="button" class="text-action rounded" onClick={() => void showVerification()}>Retry verification</button></Show>
          <Show when={message()}><p class="form-error rounded" id={id('error')} tabindex="-1" role="alert">{message()}</p></Show>
          <button type="submit" class="button button-primary rounded" disabled={!ready() || pending()}>
            {pending() ? 'Sending…' : props.contact ? 'Send Message' : 'Request an Estimate'} <Icon name="chevron-right" size={12} />
          </button>
          <Show when={props.contact} fallback={<p class="form-contact-notice">We’ll use your details to follow up about your estimate. You can <a class="inline-link" href={bookingPath}>book online</a> to schedule an appointment.</p>}>
            <p class="form-contact-notice">We’ll use your details to respond to your message. <a class="animated-underline font-bold" href={bookingPath}>Book Online</a> to schedule an appointment.</p>
          </Show>
        </fieldset>
      </form>
    </Show>
  </div>;
}

export function BottomEstimateForm(props: { category?: string }) {
  return <EstimateForm prefix="bottom-estimate" category={props.category} />;
}

export function ContactForm() {
  return <EstimateForm prefix="contact" contact />;
}
