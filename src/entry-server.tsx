import { generateHydrationScript, renderToString } from 'solid-js/web';
import App from './App';
import { commercialServicePhotos, photos, preview, site } from './shared/content';
import { pages } from './shared/pages';
import { findServiceRoute } from './shared/service-routes';
import { findIndustryRoute } from './shared/industry-routes';
import { bookingKoala, bookingPath, myBookingsPath } from './shared/booking';

export { pages };
export const bookingEmbedOrigin = bookingKoala.embedOrigin;

export function renderPage(path: keyof typeof pages) {
  const [title, description] = pages[path];
  const industry = findIndustryRoute(path);
  const photo = findServiceRoute(path)?.photo ??
    (industry && industry.id !== 'residential-cleaning' ? commercialServicePhotos.standard : photos.standard);
  const canonical = site.url ? new URL(path, site.url).href : '';
  const organization = !preview && path === '/' ? {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.businessName,
    legalName: site.legalName || undefined,
    url: site.url,
    email: site.email || undefined,
    telephone: site.phone || undefined,
    areaServed: 'Montgomery County, MD',
  } : undefined;
  return {
    html: renderToString(() => <App path={path} />),
    hydration: generateHydrationScript(),
    title,
    description,
    canonical,
    noindex: preview || path === '/404' || path === myBookingsPath || (path === bookingPath && !bookingKoala.bookingUrl),
    image: site.url ? new URL(`/images/${photo.id}.webp`, site.url).href : '',
    organization,
  };
}

