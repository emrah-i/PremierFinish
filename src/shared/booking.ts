import { site } from './content';

export const bookingPath = '/book-a-cleaning';
export const myBookingsPath = '/my-bookings';

function publicUrl(field: keyof typeof site.bookingKoala): URL | undefined {
  const value = site.bookingKoala[field].trim();
  if (!value) return undefined;
  const url = URL.parse(value);
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.origin === URL.parse(site.url)?.origin) {
    throw new Error(`Set bookingKoala.${field} to a public HTTPS BookingKoala URL.`);
  }
  return url;
}

const embed = publicUrl('embedUrl');
const hosted = publicUrl('bookingUrl') ?? embed;
const customerLogin = publicUrl('customerLoginUrl');

export const bookingKoala = {
  embedUrl: embed?.href,
  embedOrigin: embed?.origin,
  bookingUrl: hosted?.href,
  customerLoginUrl: customerLogin?.href,
};
