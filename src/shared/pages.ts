import { site } from './content';
import { serviceRoutes } from './service-routes';
import { communityRoutes } from './service-areas';
import { bookingPath, myBookingsPath } from './booking';

const titleBrand = 'Premier Finish Cleaning';

export const pages: Record<string, readonly [title: string, description: string]> = {
  '/': ['Cleaning Services in Montgomery County, MD | Premier Finish Cleaning', 'Book residential cleaning online or request an estimate for standard, deep, recurring, vacation rental, move-related, or specialty cleaning in Montgomery County, MD.'],
  '/about': [`About Us | ${titleBrand}`, 'Learn how Premier Finish Cleaning approaches residential cleaning with care, consistency, and clear communication in Montgomery County, MD.'],
  '/contact': [`Contact Us | ${titleBrand}`, `Send ${site.businessName} a message about residential cleaning or an existing booking.`],
  [bookingPath]: [`Book a Cleaning | ${titleBrand}`, 'Schedule residential cleaning with Premier Finish Cleaning using BookingKoala.'],
  [myBookingsPath]: [`My Bookings | ${titleBrand}`, 'Access your Premier Finish Cleaning appointments through BookingKoala.'],
  '/privacy': [`Privacy Policy | ${titleBrand}`, `How ${site.businessName} handles cleaning inquiries and website usage information.`],
  '/terms': [`Terms and Conditions | ${titleBrand}`, 'Terms for booking residential cleaning online or requesting an estimate from Premier Finish Cleaning.'],
  '/404': [`Page Not Found | ${titleBrand}`, `Return to ${site.businessName}.`],
  ...Object.fromEntries(serviceRoutes.map(service => [service.href, [`${service.pageTitle} | ${titleBrand}`, service.metaDescription] as const])),
  ...Object.fromEntries(communityRoutes.map(community => [community.href, [
    `Cleaning Services in ${community.label} | ${titleBrand}`,
    `Explore residential cleaning services in ${community.label}. Book a cleaning online or request an estimate from ${titleBrand}.`,
  ] as const])),
};
