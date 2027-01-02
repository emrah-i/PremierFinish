import { createSignal, For, onCleanup, onMount, Show, type ParentProps } from 'solid-js';
import { cancelModal, closeModal } from '../lib/modal';
import { bookingKoala, myBookingsPath } from '../shared/booking';
import { displayedCategories, site } from '../shared/content';
import { normalizeFields, propertyTypes } from '../shared/estimates';
import { firstCleanOfferAction, firstCleanOfferPath } from '../shared/first-clean-offer';
import { customerFieldRows, organizationExample, servicePlaceholder } from './estimate/form-fields';
import { rememberPhoneEdit, updatePhoneInput } from './estimate/phone';
import { createTurnstile } from './estimate/Turnstile';
import { Icon } from './Icon';
import './footer-offers.css';

type RegisterOfferOpener = (open: (trigger: HTMLButtonElement) => void) => void;

type OfferProps = ParentProps<{
  id: string;
  title: string;
  description: string;
  button: string;
  amount: string;
  headline: string;
  details: string;
  dialogTitle: string;
  autoOpenAfterHero?: boolean;
  registerOpener?: RegisterOfferOpener;
  onClose?: () => void;
}>;

const firstCleanOfferDismissedKey = 'premier-finish-cleaning.first-clean-offer-dismissed';
const firstCleanOfferShownKey = 'premier-finish-cleaning.first-clean-offer-shown';

type StorageName = 'localStorage' | 'sessionStorage';

function hasStorageItem(storage: StorageName, key: string) {
  try { return window[storage].getItem(key) === 'true'; } catch { return false; }
}

function setStorageItem(storage: StorageName, key: string) {
  try { window[storage].setItem(key, 'true'); } catch { /* Continue without persistence when storage is unavailable. */ }
}

function suppressFirstCleanOffer() {
  setStorageItem('localStorage', firstCleanOfferDismissedKey);
}

function FooterOffer(props: OfferProps) {
  let dialog!: HTMLDialogElement;
  let trigger!: HTMLButtonElement;
  let close!: HTMLButtonElement;
  let title!: HTMLHeadingElement;
  let returnFocus: HTMLElement | undefined;

  function openDialog(source: 'manual' | 'automatic', opener = trigger) {
    if (dialog.open) return;
    const active = document.activeElement;
    returnFocus = source === 'manual' ? opener
      : active instanceof HTMLElement && active !== document.body ? active : undefined;
    const initialFocus = source === 'automatic'
      ? dialog.querySelector<HTMLInputElement>('input[name="name"]:enabled') ?? title
      : close;
    initialFocus.autofocus = true;
    dialog.showModal();
    initialFocus.autofocus = false;
    initialFocus.focus({ preventScroll: true });
  }

  onMount(() => {
    props.registerOpener?.(opener => openDialog('manual', opener));
    if (!props.autoOpenAfterHero || hasStorageItem('localStorage', firstCleanOfferDismissedKey)
      || hasStorageItem('sessionStorage', firstCleanOfferShownKey)) return;
    const hero = document.querySelector<HTMLElement>('main > .hero:not([data-commercial])');
    if (!hero) return;
    const header = document.querySelector('.site-header');

    let lastScrollY = window.scrollY;
    const stop = () => window.removeEventListener('scroll', handleScroll);
    function handleScroll() {
      const currentScrollY = window.scrollY;
      const movingDown = currentScrollY > lastScrollY;
      lastScrollY = currentScrollY;
      if (!movingDown || document.querySelector('dialog[open]') || !hero) return;
      if (hero.getBoundingClientRect().bottom > (header?.getBoundingClientRect().bottom ?? 0) + 1) return;
      if (!hasStorageItem('localStorage', firstCleanOfferDismissedKey)) {
        openDialog('automatic');
        setStorageItem('sessionStorage', firstCleanOfferShownKey);
      }
      stop();
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    onCleanup(stop);
  });

  return <div class="footer-offer" classList={{ 'footer-offer-referral': props.id === 'friend-offer' }}>
    <h2>{props.title}</h2>
    <p>{props.description}</p>
    <button ref={trigger} type="button" class="button button-primary rounded" aria-haspopup="dialog"
      onClick={() => openDialog('manual')}>
      {props.button}<Icon name="chevron-right" />
    </button>
    <dialog ref={dialog} id={props.id} class="offer-dialog rounded" aria-labelledby={`${props.id}-title`}
      onCancel={cancelModal} onClick={event => { if (event.target === dialog) closeModal(dialog); }}
      onClose={() => {
        const target = returnFocus;
        returnFocus = undefined;
        props.onClose?.();
        if (!dialog.open && target?.isConnected) target.focus({ preventScroll: true });
      }}>
      <div class="offer-dialog-layout">
        <div class="offer-dialog-summary">
          <span class="offer-dialog-amount">{props.amount}</span>
          <p class="offer-dialog-headline">{props.headline}</p>
          <p class="offer-dialog-details">{props.details}</p>
        </div>
        <div class="offer-dialog-content">
          <div class="dialog-head">
            <h2 ref={title} id={`${props.id}-title`} tabindex="-1">{props.dialogTitle}</h2>
            <button ref={close} type="button" class="dialog-close rounded" aria-label="Close offer" onClick={() => closeModal(dialog)}><Icon name="close" /></button>
          </div>
          {props.children}
        </div>
      </div>
    </dialog>
  </div>;
}

function dismissOffer(event: MouseEvent) {
  const dialog = (event.currentTarget as HTMLElement).closest('dialog');
  if (dialog) closeModal(dialog);
}

function FirstCleanOffer(props: { registerOpener?: RegisterOfferOpener }) {
  let challenge!: HTMLDivElement;
  let phoneInput!: HTMLInputElement;
  let latest: { key: string; fingerprint: string } | undefined;
  const verification = createTurnstile(firstCleanOfferAction, () => challenge);
  const [pending, setPending] = createSignal(false);
  const [receipt, setReceipt] = createSignal<'sent' | 'preview'>();
  const [message, setMessage] = createSignal('');
  const [unavailable, setUnavailable] = createSignal(false);
  const [selectedService, setSelectedService] = createSignal('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (pending()) return;
    const form = event.currentTarget as HTMLFormElement;
    const dialog = form.closest('dialog');
    setMessage('');
    setUnavailable(false);
    if (site.turnstileSiteKey && !verification.token()) {
      verification.start();
      setMessage('We’re finishing a quick security check. Please try again in a moment.');
      return;
    }

    const input = new FormData(form);
    const { name, organization, email, phone, zip, propertyType, category } = normalizeFields(Object.fromEntries(input));
    const details = { name, organization, email, phone, zip, propertyType, category };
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
        suppressFirstCleanOffer();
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
    button="Claim Offer" amount="10%" headline="Off Your First Clean" details="Exclusive cleaning offers for new clients."
    dialogTitle="Unlock Your Discount" autoOpenAfterHero registerOpener={props.registerOpener}
    onClose={() => { verification.clear(); suppressFirstCleanOffer(); }}>
    <Show when={!receipt()} fallback={<p class="offer-receipt" role="status" tabindex="-1">{receipt() === 'preview'
      ? 'Preview request accepted. No email was sent.' : 'Check your inbox for your 10% off code and booking link.'}</p>}>
      <p>Enter your details and we’ll email your discount code and booking link.</p>
      <form class="offer-form" method="post" action={firstCleanOfferPath} aria-label="First-clean discount"
        onSubmit={submit} onFocusIn={verification.start} aria-busy={pending()}>
        <div class="dialog-fields estimate-fields">
          {customerFieldRows.map(row => <div class="estimate-field-row">
            {row.map(field => <div class="dialog-field" classList={{ 'estimate-zip-field': field.name === 'zip' }}>
              <label for={`offer-${field.name}`}>{field.label}</label>
              <input ref={input => { if (field.name === 'phone') phoneInput = input; }} class="rounded"
                id={`offer-${field.name}`} name={field.name} type={field.type} autocomplete={field.autocomplete}
                maxlength={field.maxlength} required={field.name !== 'organization'} pattern={field.name === 'zip' ? '[0-9]{5}' : undefined}
                inputmode={field.name === 'zip' ? 'numeric' : undefined}
                placeholder={field.name === 'organization' ? organizationExample(selectedService()) : field.placeholder}
                onBeforeInput={field.name === 'phone' ? rememberPhoneEdit : undefined}
                onChange={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined}
                onPaste={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined}
                onInput={field.name === 'phone' ? event => updatePhoneInput(phoneInput, event) : undefined} />
            </div>)}
          </div>)}
          <div class="estimate-field-row">
            <div class="dialog-field">
              <label for="offer-propertyType">Property Type</label>
              <select class="rounded" id="offer-propertyType" name="propertyType" required>
                <option value="">Select Property Type</option>
                <For each={propertyTypes}>{item => <option value={item.id}>{item.label}</option>}</For>
              </select>
            </div>
            <div class="dialog-field">
              <label for="offer-category">Cleaning Service</label>
              <select class="rounded" id="offer-category" name="category" required onChange={event => setSelectedService(event.currentTarget.value)}>
                <option value="">{servicePlaceholder}</option>
                <For each={displayedCategories}>{item => <option value={item.id}>{item.name}</option>}</For>
                <option value="other">Other</option>
              </select>
            </div>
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

export default function FooterOffers(props: { registerOpener?: RegisterOfferOpener }) {
  return <div class="footer-offers">
    <FirstCleanOffer registerOpener={props.registerOpener} />
    <FooterOffer id="friend-offer" title="Refer a Friend" description="Give $25, Get $25"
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
