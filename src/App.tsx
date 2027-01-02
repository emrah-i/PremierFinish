import { createSignal, Match, onCleanup, onMount, Show, Switch } from 'solid-js';
import { FormDraftProvider } from './components/estimate/form-draft';
import { Icon } from './components/Icon';
import type { OpenFirstCleanOffer } from './components/FirstCleanCoupon';
import { Footer, Header } from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Service from './pages/Service';
import Community from './pages/Community';
import ServiceAreas from './pages/ServiceAreas';
import Industry from './pages/Industry';
import { Booking, MyBookings } from './pages/Booking';
import { SmsConsent } from './pages/SmsConsent';
import { Contact, Legal, NotFound } from './pages/Supporting';
import { findServiceRoute } from './shared/service-routes';
import { serviceAreaPath } from './shared/coverage';
import { findCommunityRoute } from './shared/service-areas';
import { findIndustryRoute } from './shared/industry-routes';
import { bookingPath, myBookingsPath } from './shared/booking';
import { privacyPolicyPath, smsConsentPath, termsPath } from './shared/sms-consent';

export default function App(props: { path: string }) {
  const path = () => props.path.replace(/\/$/, '') || '/';
  const [showsCoupon, setShowsCoupon] = createSignal(false);
  onMount(() => {
    const observer = new IntersectionObserver(entries => {
      setShowsCoupon(!entries[entries.length - 1].isIntersecting);
    });
    observer.observe(document.querySelector('.site-footer')!);
    onCleanup(() => observer.disconnect());
  });
  let openFirstCleanOffer: OpenFirstCleanOffer | undefined;
  const openOffer: OpenFirstCleanOffer = trigger => openFirstCleanOffer?.(trigger);

  return <FormDraftProvider>
    <a href="#main-content" class="skip-link">Skip to content</a>
    <Header path={path()} />
    <Switch fallback={<NotFound />}>
      <Match when={path() === '/'}><Home openFirstCleanOffer={openOffer} /></Match>
      <Match when={path() === '/about'}><About /></Match>
      <Match when={path() === serviceAreaPath}><ServiceAreas /></Match>
      <Match when={path() === '/contact'}><Contact /></Match>
      <Match when={path() === bookingPath}><Booking /></Match>
      <Match when={path() === myBookingsPath}><MyBookings /></Match>
      <Match when={path() === privacyPolicyPath}><Legal type="privacy" /></Match>
      <Match when={path() === smsConsentPath}><SmsConsent /></Match>
      <Match when={path() === termsPath}><Legal type="terms" /></Match>
      <Match when={findServiceRoute(path())}>{service => <Service service={service()} openFirstCleanOffer={openOffer} />}</Match>
      <Match when={findCommunityRoute(path())}>{community => <Community community={community()} openFirstCleanOffer={openOffer} />}</Match>
      <Match when={findIndustryRoute(path())}>{industry => <Industry industry={industry()} openFirstCleanOffer={openOffer} />}</Match>
    </Switch>
    {/* Keep the promotion away from the SMS opt-in, which covers service messages only. */}
    <Show when={showsCoupon() && path() !== smsConsentPath}>
      <button type="button" class="first-clean-pill" aria-label="10% OFF Your First Clean" aria-haspopup="dialog"
        aria-controls="first-clean-offer" onClick={event => openOffer(event.currentTarget)}>
        <Icon name="tag" size={20} />
        <span class="first-clean-pill-deal" aria-hidden="true">10% OFF Your First Clean</span>
        <span class="first-clean-pill-compact" aria-hidden="true">10% OFF</span>
      </button>
    </Show>
    <Footer registerOfferOpener={open => { openFirstCleanOffer = open; }} />
  </FormDraftProvider>;
}

