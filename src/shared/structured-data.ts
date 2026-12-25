import { site } from './content';
import { findIndustryRoute } from './industry-routes';
import { findServiceRoute } from './service-routes';

const areaServed = 'Montgomery County, MD';
const absolute = (path: string) => new URL(path, site.url).href;

/** Describe the business on the homepage, and the service and breadcrumb on detail pages. */
export function structuredData(path: string, imageId: string) {
  if (!site.url) return undefined;
  const business = {
    '@type': 'LocalBusiness',
    '@id': absolute('/#business'),
    name: site.businessName,
    legalName: site.legalName || undefined,
    url: site.url,
    email: site.email || undefined,
    telephone: site.phone || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.postalCode,
      addressCountry: 'US',
    },
    areaServed,
  };
  if (path === '/') return { '@context': 'https://schema.org', ...business };

  const service = findServiceRoute(path);
  const industry = findIndustryRoute(path);
  const page = service ? { name: service.name, description: service.metaDescription, audience: undefined }
    : industry ? { name: industry.subject, description: industry.metaDescription, audience: industry.label }
      : undefined;
  if (!page) return undefined;

  const url = absolute(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: page.name,
        serviceType: page.name,
        description: page.description,
        url,
        image: absolute(`/images/${imageId}.webp`),
        areaServed: { '@type': 'AdministrativeArea', name: areaServed },
        audience: page.audience && { '@type': 'Audience', audienceType: page.audience },
        provider: business,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absolute('/') },
          { '@type': 'ListItem', position: 2, name: page.name, item: url },
        ],
      },
    ],
  };
}
