import { expect, test } from 'vitest';
import { industryRoutes } from '../src/shared/industry-routes';
import { pages } from '../src/shared/pages';
import { serviceRoutes } from '../src/shared/service-routes';
import { structuredData } from '../src/shared/structured-data';

const routes = [...serviceRoutes, ...industryRoutes];

test('gives each service and industry page unique, local search text', () => {
  const entries = routes.map(route => pages[route.href]);
  expect(new Set(entries.map(([title]) => title)).size).toBe(routes.length);
  expect(new Set(entries.map(([, description]) => description)).size).toBe(routes.length);
  for (const [index, [title, description]] of entries.entries()) {
    const { href, introduction } = routes[index];
    expect(title, href).toMatch(/ in Montgomery County, MD \| Premier Finish Cleaning$/);
    expect(description, href).toContain('Montgomery County, MD');
    expect(description.length, href).toBeGreaterThanOrEqual(120);
    expect(description.length, href).toBeLessThanOrEqual(160);
    expect(introduction[0], href).toContain('Montgomery County');
  }
});

test('describes each service and industry page with structured data', () => {
  for (const { href } of routes) {
    const data = JSON.parse(JSON.stringify(structuredData(href, 'standard-cleaning')));
    const [service, breadcrumb] = data['@graph'];
    expect(service, href).toMatchObject({
      '@type': 'Service', url: `https://premierfinishcleaning.com${href}`, description: pages[href][1],
      areaServed: { name: 'Montgomery County, MD' }, provider: { '@type': 'LocalBusiness', name: 'Premier Finish Cleaning' },
    });
    expect(breadcrumb.itemListElement.map((item: { item: string }) => item.item), href)
      .toEqual(['https://premierfinishcleaning.com/', service.url]);
  }
  expect(structuredData('/', 'standard-cleaning')).toMatchObject({
    '@type': 'LocalBusiness',
    telephone: '+1 (301) 200-1859',
    address: { streetAddress: '11824 Coakley Cir Ste A', addressLocality: 'Rockville', addressRegion: 'MD', postalCode: '20852' },
  });
  expect(structuredData('/about', 'standard-cleaning')).toBeUndefined();
});
