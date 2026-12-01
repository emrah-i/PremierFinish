import { createSignal, For, Show, type ParentProps } from 'solid-js';
import { bookingKoala, myBookingsPath } from '../shared/booking';
import { displayedCategories, site } from '../shared/content';
import { normalizeFields } from '../shared/estimates';
import { firstCleanOfferAction, firstCleanOfferPath } from '../shared/first-clean-offer';
import { customerFieldConfig, servicePlaceholder } from './estimate/form-fields';
import { rememberPhoneEdit, updatePhoneInput } from './estimate/phone';
import { createTurnstile } from './estimate/Turnstile';
import { Icon } from './Icon';
import './footer-offers.css';

type OfferProps = ParentProps<{
  id: string;
  title: string;
  description: string;
  button: string;
  amount: string;
  headline: string;
  details: string;
  dialogTitle: string;
  onClose?: () => void;
}>;

function FooterOffer(props: OfferProps) {
  let dialog!: HTMLDialogElement;
  let trigger!: HTMLButtonElement;
  let close!: HTMLButtonElement;
  return <div class="footer-offer">
    <h2>{props.title}</h2>
    <p>{props.description}</p>
    <button ref={trigger} type="button" class="button button-primary rounded" aria-haspopup="dialog"
      onClick={() => { dialog.showModal(); close.focus(); }}>
      {props.button}<Icon name="chevron-right" />
    </button>
    <dialog ref={dialog} id={props.id} class="offer-dialog rounded" aria-labelledby={`${props.id}-title`}
      onClick={event => { if (event.target === dialog) dialog.close(); }}
      onClose={() => { props.onClose?.(); if (!dialog.open) trigger.focus({ preventScroll: true }); }}>
      <div class="offer-dialog-layout">
        <div class="offer-dialog-summary">
          <span class="offer-dialog-amount">{props.amount}</span>
          <p class="offer-dialog-headline">{props.headline}</p>
          <p>{props.details}</p>
        </div>
        <div class="offer-dialog-content">
          <div class="dialog-head">
            <h2 id={`${props.id}-title`}>{props.dialogTitle}</h2>
            <button ref={close} type="button" class="dialog-close rounded" aria-label="Close offer" onClick={() => dialog.close()}><Icon name="close" /></button>
          </div>
          {props.children}
        </div>
      </div>
    </dialog>
  </div>;
}

function dismissOffer(event: MouseEvent) {
  (event.currentTarget as HTMLElement).closest<HTMLDialogElement>('dialog')?.close();
}

function FirstCleanOffer() {
  let challenge!: HTMLDivElement;
  let phoneInput!: HTMLInputElement;
  let latest: { key: string; fingerprint: string } | undefined;
  const verification = createTurnstile(firstCleanOfferAction, () => challenge);
  const [pending, setPending] = createSignal(false);
  const [receipt, setReceipt] = createSignal<'sent' | 'preview'>();
  const [message, setMessage] = createSignal('');
  const [unavailable, setUnavailable] = createSignal(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (pending()) return;
    const form = event.currentTarget as HTMLFormElement;
    const dialog = form.closest('dialog');
    setMessage('');
    setUnavailable(false);
    if (site.turnstileSiteKey && !verification.token()) {
      verification.start();
      setMessage('Complete verification before requesting your code.');
      return;
    }

    const input = new FormData(form);
    const { name, email, phone, zip, category } = normalizeFields(Object.fromEntries(input));
    const details = { name, email, phone, zip, category };
    const fingerprint = JSON.stringify(details);
    if (latest?.fingerprint !== fingerprint) latest = { key: crypto.randomUUID(), fingerprint };
    setPending(true);
    try {
      const response = await fetch(firstCleanOfferPath, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ ...details, key: latest.key, token: verification.token(), website: input.get('website') || '' }),
      });
      const data = await response.json() as { accepted?: boolean; preview?: boolean; message?: string };
      if (response.ok && data.accepted) {
        verification.clear();
        latest = undefined;
        setReceipt(data.preview ? 'preview' : 'sent');
        if (dialog?.open) dialog.querySelector<HTMLElement>('.offer-receipt')?.focus();
        return;
      }
      if (response.status === 409) latest = undefined;
      setMessage(data.message ?? 'We couldn’t confirm your request. Please try again.');
      setUnavailable(response.status >= 500);
    } catch {
      setMessage('We couldn’t confirm your request. Please try again.');
      setUnavailable(true);
    } finally {
      setPending(false);
    }
    if (dialog?.open) void verification.retry();
  }

  return <FooterOffer id="first-clean-offer" title="Get 10% Off" description="First-clean discount for new clients."
    button="Claim Offer" amount="10%" headline="Off Your First Clean" details="For new Premier Finish Cleaning clients."
    dialogTitle="Unlock Your Discount" onClose={verification.clear}>
    <Show when={!receipt()} fallback={<p class="offer-receipt" role="status" tabindex="-1">{receipt() === 'preview'
      ? 'Preview request accepted. No email was sent.' : 'Check your inbox for your 10% off code and booking link.'}</p>}>
      <p>Enter your details and we’ll email your discount code and booking link.</p>
      <form class="offer-form" method="post" action={firstCleanOfferPath} aria-label="First-clean discount"
        onSubmit={submit} onFocusIn={verification.start} aria-busy={pending()}>
        <div class="dialog-fields">
          <For each={customerFieldConfig}>{field => <div class="dialog-field" classList={{ 'dialog-field-full': field.full }}>
            <label for={`offer-${field.name}`}>{field.label}</label>
            <input ref={input => { if (field.name === 'phone') phoneInput = input; }} class="rounded"
              id={`offer-${field.name}`} name={field.name} type={field.type} autocomplete={field.autocomplete}
              maxlength={field.maxlength} required pattern={field.name === 'zip' ? '[0-9]{5}' : undefined}
              inputmode={field.name === 'zip' ? 'numeric' : undefined} placeholder={field.placeholder}
              onBeforeInput={field.name === 'phone' ? rememberPhoneEdit : undefined}
              onChange={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined}
              onPaste={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined}
              onInput={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined} />
          </div>}</For>
          <div class="dialog-field">
            <label for="offer-category">Cleaning Service</label>
            <select class="rounded" id="offer-category" name="category" required>
              <option value="">{servicePlaceholder}</option>
              <For each={displayedCategories}>{item => <option value={item.id}>{item.name}</option>}</For>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div class="honeypot" aria-hidden="true"><label>Website<input tabindex="-1" name="website" autocomplete="off" /></label></div>
        <div ref={challenge} />
        <Show when={verification.error()}><button type="button" class="text-action" onClick={() => void verification.retry()}>Retry Verification</button></Show>
        <Show when={message()}><p role="alert" class="form-error rounded">{message()}{' '}
          <Show when={unavailable()}><a class="inline-link font-bold" href="/contact">Contact Us</a></Show>
        </p></Show>
        <button class="button button-primary rounded" type="submit" disabled={pending()}>
          {pending() ? 'Sending…' : 'Email My 10% Off Code'}<Icon name="chevron-right" />
        </button>
        <button type="button" class="offer-dismiss" onClick={dismissOffer}>
          <span class="animated-underline">I Don't Want 10% Off</span>
        </button>
      </form>
    </Show>
  </FooterOffer>;
}

export default function FooterOffers() {
  return <div class="footer-offers">
    <FirstCleanOffer />
    <FooterOffer id="friend-offer" title="Refer a Friend" description="Give $25, Get $25."
      button="Refer a Friend" amount="$25" headline="Give $25, Get $25" details="Earn cleaning credit when you refer a friend."
      dialogTitle="Share Your Referral Link">
      <p>Sign in to BookingKoala and share your personal referral link. After you and your friend each complete a qualifying booking, you’ll each earn $25 in cleaning credit.</p>
      <div class="offer-actions">
        <a class="button button-primary rounded" href={bookingKoala.customerLoginUrl ?? myBookingsPath}>
          Get My Referral Link<Icon name="chevron-right" />
        </a>
        <button type="button" class="offer-dismiss" onClick={dismissOffer}>
          <span class="animated-underline">I Don't Want $25 Off</span>
        </button>
      </div>
    </FooterOffer>
  </div>;
}
