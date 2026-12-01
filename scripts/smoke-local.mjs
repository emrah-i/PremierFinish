import assert from 'node:assert/strict';

const url = new URL(process.env.PREMIER_FINISH_TEST_URL || 'http://127.0.0.1:8787');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'Use a local Worker for this synthetic test.');

const get = path => fetch(new URL(path, url));
const getWithoutRedirect = path => fetch(new URL(path, url), { redirect: 'manual' });
const services = [
  ['/services/standard-cleaning', 'standard', 'Standard Cleaning'],
  ['/services/deep-cleaning', 'deep', 'Deep Cleaning'],
  ['/services/recurring-cleaning', 'recurring', 'Recurring Cleaning'],
  ['/services/airbnb-vacation-rental-cleaning', 'vacation-rental', 'Airbnb &amp; Vacation Rental Cleaning'],
  ['/services/move-in-move-out-cleaning', 'move', 'Move-In &amp; Move-Out Cleaning'],
  ['/services/specialty-cleaning', 'specialty', 'Specialty Cleaning'],
];
const pages = ['/', '/about', '/contact', '/privacy', '/terms', '/book-a-cleaning', '/my-bookings',
  '/service-areas/silver-spring', ...services.map(([path]) => path)];

for (const path of pages) {
  const response = await get(path);
  assert.equal(response.status, 200, `Expected 200 for ${path}`);
  const html = await response.text();
  assert.match(html, /<title>[^<]*Premier Finish Cleaning<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /<meta property="og:title" content="[^"]*Premier Finish Cleaning/);
  assert.match(html, /<h1\b/);
  assert.match(html, /Montgomery County/);
  assert.match(html, /Mon-Sat 9 AM-6 PM/);
  assert.match(html, /support@premierfinishcleaning\.com/);
  assert.doesNotMatch(html, /Maryland/);
  assert.doesNotMatch(html, /Frame &amp; Finish|Pittsburgh|Home Remodeling|Kitchen Remodeling|Basement Remodeling/);
  assert.doesNotMatch(html, /illus(?:trat)/i);
  assert.doesNotMatch(html, /class="sticky-estimate\b|id="(?:sticky-estimate-form|estimate-modal-form)"/);
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(response.headers.has('Set-Cookie'), false);

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, `Missing canonical on ${path}`);
  assert.equal(new URL(canonical).pathname, path);

  if (path === '/' || path.startsWith('/service-areas/') || services.some(([servicePath]) => servicePath === path)) {
    for (const formId of ['hero-estimate-form', 'bottom-estimate-form']) {
      assert.equal((html.match(new RegExp(`id="${formId}"`, 'g')) ?? []).length, 1, `Missing ${formId} on ${path}`);
    }
    assert.match(html, /action="\/api\/booking-requests"/);
  }

  if (path === '/') {
    assert.ok(html.includes('class="hero-title-subject"'));
    assert.ok(html.includes('Cleaning Services'));
    assert.ok(html.includes('class="hero-city">Montgomery County</span>'));
    assert.match(html, /, MD/);
    assert.match(html, /Cleaning for/);
    assert.match(html, /Our Professional Cleaning Standards/);
    assert.match(html, /From Booking to Refresh/);
    for (const [servicePath] of services) assert.ok(html.includes(`href="${servicePath}"`));
  }

  if (path.startsWith('/service-areas/')) {
    assert.ok(html.includes('class="hero-title-subject"'));
    assert.ok(html.includes('Cleaning Services'));
    assert.ok(html.includes('class="hero-city">Silver Spring</span>'));
    assert.match(html, /, MD/);
    for (const section of ['services', 'why-choose-us', 'process', 'customer-reviews', 'estimate-section']) {
      assert.match(html, new RegExp(`id="${section}"`));
    }
  }

  const service = services.find(([servicePath]) => servicePath === path);
  if (service) {
    const [, category, heading] = service;
    assert.ok(html.includes(heading), `Missing service heading on ${path}`);
    assert.match(html, /id="service-purpose-title"/);
    assert.match(html, /class="natural-underline"/);
    assert.match(html, /Who Is This Service For\?/);
    assert.match(html, /Looking for Something Else\?/);
    assert.match(html, /What’s Included/);
    assert.match(html, /Frequently Asked Questions/);
    assert.match(html, /What Homeowners Say About Our Services/);
    assert.match(html, /Why Homeowners Keep Returning/);
    assert.match(html, new RegExp(`<option[^>]*value="${category}" selected`));
    assert.ok(html.includes(`href="${path}" aria-current="page"`));
    let position = -1;
    for (const marker of [
      'id="service-purpose-title"', 'id="service-project-title"', 'id="service-faq-title"',
      'id="customer-reviews"', 'id="estimate-section"', 'id="cleaning-gallery-title"',
    ]) {
      const next = html.indexOf(marker);
      assert.ok(next > position, `Expected ${marker} in order on ${path}`);
      position = next;
    }
    const estimate = html.slice(html.indexOf('id="estimate-section"'), html.indexOf('id="bottom-estimate-form"'));
    const photoSources = new Set([...estimate.matchAll(/src="(\/images\/[^"]+\.webp)"/g)].map(match => match[1]));
    assert.equal(photoSources.size, 20, `Expected 20 carousel photos on ${path}`);
  }

  if (path === '/contact') {
    assert.match(html, /<dt>Monday-Saturday<\/dt><dd>9 AM-6 PM<\/dd>/);
    assert.match(html, /id="contact-form"/);
  }
}

for (const path of ['/missing-page', '/services/unknown']) {
  const response = await get(path);
  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page Not Found \| Premier Finish Cleaning/);
}
const legacySpecialty = await getWithoutRedirect('/services/specialty-cleaning-add-ons');
assert.equal(legacySpecialty.status, 308);
assert.equal(new URL(legacySpecialty.headers.get('location'), url).pathname, '/services/specialty-cleaning');
assert.equal((await get('/api/health')).status, 200);
assert.equal((await get('/api/missing-endpoint')).status, 404);

const request = {
  name: 'Synthetic Smoke Test',
  email: 'smoke@example.invalid',
  phone: '240-555-0142',
  zip: '20850',
  category: 'standard',
  description: '',
  key: crypto.randomUUID(),
  source: 'hero',
  formId: 'hero-estimate-form',
  disclosureVersion: 'estimate-intake-v1',
  token: '',
  website: '',
};
const send = (body, origin = url.origin) => fetch(new URL('/api/booking-requests', url), {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

assert.equal((await send(request, 'https://example.invalid')).status, 403);
const invalid = await send({ ...request, zip: '123' });
assert.equal(invalid.status, 400);
assert.ok((await invalid.json()).fields.zip);
assert.equal((await send({ ...request, description: 'A'.repeat(17_000) })).status, 413);

const bot = await send({ ...request, website: 'https://example.invalid' });
assert.equal(bot.status, 202);
assert.equal((await bot.json()).reference, undefined);

const accepted = await send(request);
assert.equal(accepted.status, 202);
assert.equal(accepted.headers.get('Cache-Control'), 'no-store');
const receipt = await accepted.json();
assert.ok(receipt.reference && receipt.preview);

for (const category of ['standard', 'deep', 'recurring', 'vacation-rental', 'move', 'specialty']) {
  const response = await send({ ...request, key: crypto.randomUUID(), category });
  assert.equal(response.status, 202, `Expected local acceptance for ${category}`);
}

const contact = {
  ...request,
  key: crypto.randomUUID(),
  source: 'contact',
  formId: 'contact-form',
  category: '',
  description: 'Please contact me about residential cleaning availability.',
};
assert.equal((await send(contact)).status, 202);
assert.equal((await send({
  ...request, key: crypto.randomUUID(), source: 'header', formId: 'estimate-modal-form', disclosureVersion: 'booking-intake-v1'
})).status, 202);

console.log('Premier Finish local Worker smoke checks passed. Preview requests were accepted without storage or email.');
