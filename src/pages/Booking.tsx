import { Show } from 'solid-js';
import { bookingKoala } from '../shared/booking';
import { Icon } from '../components/Icon';

export function Booking() {
  return <main id="main-content" tabindex="-1" class="shell support-page booking-page">
    <h1>Book a Cleaning</h1>
    <Show when={bookingKoala.bookingUrl} fallback={
      <p>Online booking is currently unavailable. <a href="/contact" class="animated-underline font-bold">Contact Us</a> for help scheduling a cleaning.</p>
    }>{url => <>
      <p>Choose a service and check availability through BookingKoala.</p>
      <a class="text-action" href={url()}>
        Open BookingKoala directly <Icon name="chevron-right" size={12} />
      </a>
      <Show when={bookingKoala.embedUrl}>{embedUrl =>
        <iframe class="booking-frame rounded" src={embedUrl()} title="Book a cleaning with BookingKoala"
          referrerpolicy="strict-origin-when-cross-origin" />
      }</Show>
    </>}</Show>
  </main>;
}

export function MyBookings() {
  return <main id="main-content" tabindex="-1" class="shell support-page booking-page">
    <h1>My Bookings</h1>
    <Show when={bookingKoala.customerLoginUrl} fallback={
      <p>Online booking management is currently unavailable. <a href="/contact" class="animated-underline font-bold">Contact Us</a> for help with an appointment.</p>
    }>{url => <>
      <p>Sign in to BookingKoala to view and manage your appointments.</p>
      <a class="button button-primary rounded" href={url()}>Sign in to BookingKoala</a>
    </>}</Show>
    <aside class="booking-referral rounded" aria-labelledby="booking-referral-title">
      <h2 id="booking-referral-title">Refer a Friend</h2>
      <p><strong>Give $25, Get $25.</strong> Share your referral link and you’ll each earn cleaning credit after completing a qualifying booking.</p>
    </aside>
  </main>;
}
