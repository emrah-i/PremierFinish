import { site } from './content';
import { serviceRoutes } from './service-routes';

const titleBrand = 'Premier Finish Cleaning';

export const pages: Record<string, readonly [title: string, description: string]> = {
  '/': ['House Cleaning in Montgomery County, MD | Premier Finish Cleaning', 'Request standard, deep, recurring, move-related, or specialty residential cleaning throughout Montgomery County, Maryland.'],
  '/about': [`About Us | ${titleBrand}`, 'Learn how Premier Finish Cleaning approaches residential cleaning with care, consistency, and clear communication in Montgomery County, Maryland.'],
  '/contact': [`Contact Us | ${titleBrand}`, `Contact ${site.businessName} or send a residential cleaning request.`],
  '/privacy': [`Privacy Policy | ${titleBrand}`, `How ${site.businessName} handles cleaning inquiries and website usage information.`],
  '/terms': [`Terms and Conditions | ${titleBrand}`, 'Terms for using the Premier Finish Cleaning website and sending a cleaning booking request.'],
  '/404': [`Page Not Found | ${titleBrand}`, `Return to ${site.businessName}.`],
  ...Object.fromEntries(serviceRoutes.map(service => [service.href, [`${service.pageTitle} | ${titleBrand}`, service.metaDescription] as const])),
};
