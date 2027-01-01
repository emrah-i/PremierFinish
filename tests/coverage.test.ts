import { expect, test } from 'vitest';
import coverage from '../src/content/service-area-coverage.json';
import map from '../src/content/service-area-map.json';
import { checkCoverage } from '../src/shared/coverage';
import { communityRoutes } from '../src/shared/service-areas';

test('outlines every listed community on the map', () => {
  expect(map.cities.features.map(feature => feature.properties.city).sort())
    .toEqual(communityRoutes.map(community => community.city).sort());
});

test('outlines every county and has a map point for every community, town, and covered ZIP code', () => {
  expect(map.counties.features.map(feature => feature.properties.county).sort())
    .toEqual([coverage.county, ...coverage.partialCounties].sort());
  const towns = new Set(map.towns.map(([name, state]) => `${name}, ${state}`));
  const names = [coverage.county, ...coverage.partialCounties, ...coverage.towns, ...communityRoutes.map(community => community.city)];
  expect(names.filter(name => !towns.has(`${name}, ${coverage.state}`))).toEqual([]);
  const zips: Record<string, number[] | undefined> = map.zips;
  expect([...coverage.served, ...coverage.partial].filter(zip => zips[zip]?.length !== 2)).toEqual([]);
});

test('recognizes every listed community by name', () => {
  for (const community of communityRoutes) {
    for (const entry of [community.city, community.label, community.city.toUpperCase()]) {
      expect(checkCoverage(entry), entry).toMatchObject({ status: 'served', place: community.city, community: { href: community.href } });
    }
  }
});

test.each([
  ['20850', 'served', '20850'],
  ['20850-1234', 'served', '20850'],
  ['20837', 'served', '20837'],
  ['Montgomery County', 'served', 'Montgomery County'],
  ['North Bethesda, Maryland', 'served', 'North Bethesda'],
  ['11824 Coakley Cir Ste A, Rockville, MD 20852', 'served', '20852'],
  ['11824 Coakley Cir, Rockville', 'served', 'Rockville'],
  ['8600 Georgia Ave Silver Spring MD', 'served', 'Silver Spring'],
  ['PO Box 100, Rockville, MD 20849', 'served', 'Rockville'],
  ['20707', 'partial', '20707'],
  ['21201', 'outside', '21201'],
  ['Baltimore', 'outside', 'Baltimore'],
  ['5 Bethesda Ave, Baltimore, MD', 'outside', '5 Bethesda Ave, Baltimore, MD'],
  ['Chevy Chase, DC 20015', 'outside', '20015'],
  ['Chevy Chase 20015', 'outside', '20015'],
  ['Bethesda, OH', 'outside', 'Bethesda, OH'],
])('checks %s', (entry, status, place) => {
  expect(checkCoverage(entry)).toMatchObject({ status, place });
});

test.each(['', '   ', '2085', 'Maryland', '11824 Coakley Cir', '12 Oak Ct', '40 Bethesda Ave NE'])('asks for more detail on "%s"', entry => {
  expect(checkCoverage(entry).status).toBe('unclear');
});
