import { createEffect, createSignal, For, onMount, Show } from 'solid-js';
import { contactDisclosureVersion, disclosureVersion, displayedCategories, marketingConsentText, marketingConsentVersion, site } from '../../shared/content';
import { descriptionLimit, estimateFormIds, normalizeFields, propertyTypes, validateFields, type EstimateFields, type EstimateSource, type FieldErrors } from '../../shared/estimates';
import { Icon } from '../Icon';
import FieldErrorTooltip from './FieldErrorTooltip';
import { useFormDraft } from './form-draft';
import { customerFieldConfig, customerFieldRows, estimateHeading, estimateRequestLabel, organizationExample, servicePlaceholder } from './form-fields';
import { rememberPhoneEdit, updatePhoneInput } from './phone';
import { createTurnstile } from './Turnstile';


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
export function EstimateForm(props: { prefix: string; contact?: boolean; category?: string; variant?: 'hero' | 'modal'; propertyType?: string; organizationPlaceholder?: string }) {
  const [ready, setReady] = createSignal(false);
  const draft = useFormDraft();
  const category = () => draft.value('category') ?? props.category ?? '';
  const [propertyOverride, setPropertyOverride] = createSignal<string>();
  const propertyType = () => {
    const saved = draft.value('propertyType');
    return props.propertyType && saved !== propertyOverride() ? props.propertyType : saved ?? props.propertyType ?? '';
  };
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
  const formId = props.contact ? estimateFormIds.contact : props.variant ? estimateFormIds[props.variant] : estimateFormIds.inline;
  let verification!: HTMLDivElement;
  const { clear: clearVerification, error: verificationError, retry: showVerification, start: startVerification, token } =
    createTurnstile('booking', () => verification);
  let phoneInput!: HTMLInputElement;
  const editPhone = (event: Event) => draft.save({ phone: updatePhoneInput(phoneInput, event) });
  const source: EstimateSource = props.contact ? 'contact'
    : props.variant === 'modal' ? 'services'
    : props.variant === 'hero' ? (props.category ? 'services' : 'hero') : 'inline';
  let latest: { key: string; fingerprint: string; consentedAt?: string } | undefined;
  onMount(() => setReady(true));
  function focus(name: string) {
    queueMicrotask(() => document.getElementById(id(name))?.focus());
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!ready() || pending()) return;
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const firstInvalid = (fields: FieldErrors) => Array.from(form.querySelectorAll('input, select, textarea'))
      .find(control => fields[control.getAttribute('name') as keyof EstimateFields])?.getAttribute('name');
    const get = (field: keyof EstimateFields) => String(data.get(field) ?? '');
    const fields = {
      name: get('name'), organization: get('organization'), email: get('email'), phone: updatePhoneInput(phoneInput), zip: get('zip'),
      category: get('category'),
      propertyType: get('propertyType'), description: get('description'),
    };
    const changes: Partial<EstimateFields> & { message?: string } = {};
    for (const { name } of customerFieldConfig) {
      if (fields[name] !== (draft.value(name) ?? '')) changes[name] = fields[name];
    }
    if (fields.category !== category()) changes.category = fields.category;
    if (fields.propertyType !== propertyType()) changes.propertyType = fields.propertyType;
    if (props.contact && fields.description !== description()) changes.message = fields.description;
    if (Object.keys(changes).length) draft.save(changes);
    const values = normalizeFields(fields);
    const fieldErrors = validateFields(values, props.contact, true);
    setErrors(fieldErrors);
    setMessage('');
    const invalid = firstInvalid(fieldErrors);
    if (invalid) {
      setAttempt(previous => previous + 1);
      focus(invalid);
      return;
    }
    if (site.turnstileSiteKey && !token()) {
      startVerification();
      setMessage('We’re finishing a quick security check. Please try again in a moment.');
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
        const firstInvalidField = firstInvalid(result.fields ?? {});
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

  function customerField(field: typeof customerFieldConfig[number]) {
    function edit(event: Event & { currentTarget: HTMLInputElement }) {
      if (field.name === 'phone') editPhone(event);
      else if ((draft.value(field.name) ?? '') !== event.currentTarget.value) {
        draft.save({ [field.name]: event.currentTarget.value });
      }
    }
    return <div class="dialog-field" classList={{ 'estimate-zip-field': field.name === 'zip' }}>
      <label for={id(field.name)}>{field.label}</label>
      <input ref={input => { if (field.name === 'phone') phoneInput = input; }} {...attrs(field.name)} class="rounded" type={field.type} autocomplete={field.autocomplete} maxlength={field.maxlength} inputmode={field.name === 'zip' ? 'numeric' : undefined}
        placeholder={field.name === 'organization' ? props.organizationPlaceholder ?? organizationExample(category()) : field.placeholder}
        required={field.name !== 'organization'} value={draft.value(field.name) ?? ''}
        onBeforeInput={field.name === 'phone' ? rememberPhoneEdit : undefined}
        onChange={edit} onPaste={field.name === 'phone' ? editPhone : undefined} onInput={edit} />
      <FieldError field={field.name} />
    </div>;
  }

  return <div class={props.variant === 'hero' ? 'hero-estimate rounded' : 'bottom-estimate-form'}>
    <Show when={props.variant === 'hero'}>
      <h2 id="hero-estimate-title">{estimateHeading}</h2>
      <p class="hero-estimate-intro">Tell us what you need and we’ll follow up with an estimate.</p>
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
          <div class="dialog-fields estimate-fields">
            {customerFieldRows.map(row => <div class="estimate-field-row">
              {row.map(customerField)}
            </div>)}
            <div class="estimate-field-row">
              <div class="dialog-field">
                <label for={id('propertyType')}>Property Type</label>
                <select {...attrs('propertyType')} class="rounded" required onChange={event => {
                  const value = event.currentTarget.value;
                  setPropertyOverride(value);
                  draft.save({ propertyType: value });
                }}>
                  <option value="" selected={!propertyType()}>Select Property Type</option>
                  <For each={propertyTypes}>{item => <option value={item.id} selected={propertyType() === item.id}>{item.label}</option>}</For>
                </select>
                <FieldError field="propertyType" />
              </div>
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
            {pending() ? 'Sending…' : props.contact ? 'Send Message' : estimateRequestLabel} <Icon name="chevron-right" size={12} />
          </button>
          <p class="form-contact-notice">{props.contact ? 'We’ll use your details to respond to your message.' : 'We’ll use your details to follow up about your estimate.'}</p>
        </fieldset>
      </form>
    </Show>
  </div>;
}

export function BottomEstimateForm(props: { category?: string; propertyType?: string; organizationPlaceholder?: string }) {
  return <EstimateForm prefix="bottom-estimate" {...props} />;
}

export function ContactForm() {
  return <EstimateForm prefix="contact" contact />;
}
