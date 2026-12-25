import { site } from './content';
import { serviceRoutes } from './service-routes';
import { communityRoutes } from './service-areas';
import { industryRoutes } from './industry-routes';
import { bookingPath, myBookingsPath } from './booking';

const titleBrand = 'Premier Finish Cleaning';

export const pages: Record<string, readonly [title: string, description: string]> = {
  '/': ['Commercial and Residential Cleaning Services in Montgomery County, MD | Premier Finish Cleaning', 'Explore commercial and residential cleaning in Montgomery County, MD. Book a home cleaning online or request an estimate for your property.'],
  '/about': [`About Us | ${titleBrand}`, 'Discover Premier Finish Cleaning’s approach to residential and commercial cleaning in Montgomery County, MD, built on quality, consistency, and clear communication.'],
  '/contact': [`Contact Us | ${titleBrand}`, `Send ${site.businessName} a message about residential cleaning or an existing booking.`],
  [bookingPath]: [`Book a Cleaning | ${titleBrand}`, 'Schedule residential cleaning with Premier Finish Cleaning using BookingKoala.'],
  [myBookingsPath]: [`My Bookings | ${titleBrand}`, 'Access your Premier Finish Cleaning appointments through BookingKoala.'],
  '/privacy': [`Privacy Policy | ${titleBrand}`, `How ${site.businessName} handles cleaning inquiries and website usage information.`],
  '/terms': [`Terms and Conditions | ${titleBrand}`, 'Terms for booking residential cleaning online or requesting an estimate from Premier Finish Cleaning.'],
  '/404': [`Page Not Found | ${titleBrand}`, `Return to ${site.businessName}.`],
  ...Object.fromEntries(serviceRoutes.map(service => [service.href, [`${service.pageTitle} | ${titleBrand}`, service.metaDescription] as const])),
  ...Object.fromEntries(industryRoutes.map(industry => [industry.href, [`${industry.title} | ${titleBrand}`, industry.metaDescription] as const])),
  ...Object.fromEntries(communityRoutes.map(community => [community.href, [
    `Cleaning Services in ${community.label} | ${titleBrand}`,
    `Explore commercial and residential cleaning in ${community.label}. Book a home cleaning online or request an estimate from ${titleBrand}.`,
  ] as const])),
};
