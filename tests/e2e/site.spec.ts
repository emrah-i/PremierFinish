import { expect } from '@playwright/test';
import { findIndustryRoute } from '../../src/shared/industry-routes';
import { bookingButton, fillRequest, submitEstimate, submitToPreview, test } from './fixtures';

const services = [
  {
    name: 'Standard Cleaning',
    navName: 'Standard Cleaning',
    heading: 'Standard Cleaning in Montgomery County, MD',
    path: '/services/standard-cleaning',
    audienceCount: 5,
    prices: [['Property Size & Condition', '$179+']],
    heroPrice: 'Starting at $179+.',
    heroPriceNote: '',
  },
  {
    name: 'Deep Cleaning',
    navName: 'Deep Cleaning',
    heading: 'Deep Cleaning in Montgomery County, MD',
    path: '/services/deep-cleaning',
    audienceCount: 5,
    prices: [['Level of Buildup', '$259+']],
    heroPrice: 'Starting at $259+.',
    heroPriceNote: '',
  },
  {
    name: 'Recurring Cleaning',
    navName: 'Recurring Cleaning',
    heading: 'Recurring Cleaning in Montgomery County, MD',
    path: '/services/recurring-cleaning',
    audienceCount: 5,
    prices: [['Cleaning Frequency', '$149+–$169+']],
    heroPrice: 'Starting at $149+. Pricing varies by frequency.',
    heroPriceNote: 'Pricing varies by frequency.',
  },
  {
    name: 'Airbnb & Vacation Rental Cleaning',
    introductionSubject: 'Vacation Rental Turnover',
    navName: 'Airbnb & Vacation Rentals',
    heading: 'Airbnb & Vacation Rental Cleaning in Montgomery County, MD',
    path: '/services/airbnb-vacation-rental-cleaning',
    audienceCount: 4,
    prices: [['Rental Size & Turnover Timing', '$169+']],
    heroPrice: 'Starting at $169+.',
    heroPriceNote: '',
  },
  {
    name: 'Move-In & Move-Out Cleaning',
    introductionSubject: 'Move-In or Move-Out Cleaning',
    navName: 'Move-In & Move-Out',
    heading: 'Move-In & Move-Out Cleaning in Montgomery County, MD',
    path: '/services/move-in-move-out-cleaning',
    audienceCount: 5,
    prices: [['Move-In / Move-Out', '$289+ / $319+']],
    heroPrice: 'Move-In starts at $289+; Move-Out starts at $319+.',
    heroPriceNote: '',
  },
  {
    name: 'Specialty Cleaning',
    navName: 'Specialty Cleaning',
    heading: 'Specialty Cleaning in Montgomery County, MD',
    path: '/services/specialty-cleaning',
    audienceCount: 4,
    prices: [['Type of Cleaning', 'Varies']],
    heroPrice: '',
    heroPriceNote: '',
  },
] as const;
const navigationOrder = ['Home', 'Services', 'Who We Serve', 'Service Areas', 'My Bookings', 'About Us', 'Contact Us'];

const industryPaths = [
  'residential-cleaning', 'offices-professional-spaces', 'apartments-condominiums', 'car-dealerships',
  'retail-showrooms', 'medical-dental-offices', 'gyms-fitness-centers', 'churches-religious-facilities', 'schools-daycares',
].map(slug => `/industries/${slug}`);

const industryGalleryLead = [
  'Bathroom', 'Open Office', 'Building Lobby', 'Automotive Service Bay', 'Salon Styling Stations',
  'Dental Treatment Room', 'Fitness Center', 'Building Lobby', 'Classroom',
];

test('links Who We Serve to the nine dedicated pages and preserves the booking action', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation' });
  const toggle = nav.getByRole('button', { name: 'Who We Serve', exact: true });
  if (!isMobile) {
    await toggle.focus();
    await toggle.press('ArrowDown');
    await expect(nav.getByRole('link', { name: 'Homes & Residential Buildings' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('banner').locator('.header-booking-action')).toHaveAttribute('href', '/book-a-cleaning');
  }
  await expect(nav.getByRole('link', { name: 'Book a Cleaning' })).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const options = nav.locator('[data-dropdown="industries"] a');
  expect(await options.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(industryPaths);
  await nav.getByRole('link', { name: 'Homes & Residential Buildings' }).click();
  await expect(page).toHaveURL(/\/industries\/residential-cleaning$/);
  await expect(page.getByRole('heading', { name: 'Professional Cleaning Made Simple' })).toBeVisible();
  await expect(page.locator('#process .process-step')).toHaveCount(4);
  await expect(page.getByRole('navigation', { name: 'Explore Residential Services' })).toHaveCount(0);

  await page.waitForLoadState();
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await nav.getByRole('link', { name: 'Medical & Dental Offices' }).click();
  await expect(page).toHaveURL(/\/industries\/medical-dental-offices$/);
  await expect(page.getByRole('region', { name: 'Commercial Cleaning Made Simple' }).getByRole('heading', { level: 3 }))
    .toHaveText([
      'Request a FREE Assessment', 'Schedule the First Cleaning', 'Review and Accept Your Proposal',
      'Leave the Cleaning to Us', 'Relax and Enjoy',
    ]);
  await expect(page.getByRole('main')).toContainText('fixed monthly price');
});

test('opens the dealership scope and displays all FAQ answers inline', async ({ page }) => {
  await page.goto('/industries/car-dealerships');
  await page.getByRole('link', { name: 'Explore Services' }).click();
  await expect(page).toHaveURL(/#industry-services$/);
  await expect(page.getByRole('region', { name: "What's Included in Every Clean" })).toContainText('Remove tracked-in dirt');
  const faq = page.getByRole('region', { name: 'What to Know Before You Book' });
  await expect(faq.getByRole('heading', { name: 'Do you clean the cars?' })).toBeVisible();
  await expect(faq.getByText('Vehicle washing and detailing are outside our scope.', { exact: false })).toBeVisible();
  await expect(faq.getByRole('heading', { name: 'Which customer areas can you clean?' })).toBeVisible();
  await expect(faq.getByRole('button')).toHaveCount(0);
});

test('presents nine Who We Serve cards with distinct photos and appropriate destinations', async ({ page }) => {
  for (const path of ['/', '/service-areas/bethesda']) {
    await page.goto(path);
    const gallery = page.getByRole('group', { name: 'Residential and commercial cleaning photo gallery' });
    await expect(gallery.locator('figcaption').nth(0)).toHaveText('Bathroom');
    await expect(gallery.locator('figcaption').nth(1)).toHaveText('Open Office');
    const section = page.getByRole('region', { name: 'Professional Cleaning for Every Space' });
    await expect(section.locator('#who-we-serve-title .natural-underline')).toHaveText('Every Space');
    await expect(page.locator('#services .section-head p, #why-choose-us .section-head p, #process .section-head p')).toHaveCount(0);
    const cards = section.getByRole('article');
    await expect(cards).toHaveCount(9);
    await expect(cards.getByRole('heading')).toHaveText([
      'Homes & Residential Buildings', 'Offices & Professional Spaces', 'Apartments & Condos',
      'Car Dealerships', 'Retail & Showrooms', 'Medical & Dental Offices',
      'Gyms & Fitness Centers', 'Churches & Religious Facilities', 'Schools & Daycares',
    ]);
    for (const [index, destination] of industryPaths.entries()) {
      const card = cards.nth(index);
      await expect(card.locator('p')).not.toBeEmpty();
      await expect(card.getByRole('img')).toHaveAttribute('src', `/images/industry-${destination.split('/').at(-1)}.webp`);
      await expect(card.getByRole('img')).toHaveAttribute('alt', /Cleaner/);
      await expect(card.getByRole('link', { name: /Book This Service/ })).toHaveAttribute(
        'href', `${destination}#bottom-estimate-form`,
      );
      await expect(card.getByRole('link', { name: /Learn More/ })).toHaveAttribute('href', destination);
    }
  }
  const section = page.getByRole('region', { name: 'Professional Cleaning for Every Space' });
  const dialog = page.getByRole('dialog', { name: 'Request a FREE Estimate' });
  const residential = section.getByRole('link', { name: 'Book This Service for Homes & Residential Buildings' });
  await residential.click();
  await expect(dialog).toHaveAccessibleDescription('Homes & Residential Buildings');
  await expect(dialog.locator('h2 .natural-underline')).toHaveText('FREE');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(residential).toBeFocused();

  await section.getByRole('link', { name: 'Book This Service for Car Dealerships' }).click();
  await expect(page).toHaveURL('/service-areas/bethesda');
  await expect(dialog).toHaveAccessibleDescription('Car Dealerships');
  await expect(dialog.getByLabel('Company (optional)')).toHaveAttribute('placeholder', 'e.g., Westbrook Motors');
  const form = dialog.getByRole('form', { name: 'Estimate request' });
  await expect(form.getByLabel('Property Type')).toHaveValue('car-dealerships');
  await fillRequest(form);
  expect(await submitToPreview(page, submitEstimate(form))).toMatchObject({
    formId: 'estimate-modal-form', source: 'services', propertyType: 'car-dealerships',
  });
  await dialog.getByRole('button', { name: 'Close estimate form' }).click();
  await section.getByRole('link', { name: 'Learn More about Car Dealerships' }).click();
  await expect(page).toHaveURL('/industries/car-dealerships');
});

test('preserves shared underline geometry, timing, states, and reduced motion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation' });
  const current = nav.getByRole('link', { name: 'Home', exact: true }).locator('.animated-underline');
  const aboutLink = nav.getByRole('link', { name: 'About Us', exact: true });
  const underline = aboutLink.locator('.animated-underline');
  const initialSize = await aboutLink.evaluate(element => {
    const target = element as HTMLElement;
    return { height: target.offsetHeight, width: target.offsetWidth };
  });

  expect(await underline.evaluate(element => {
    const style = getComputedStyle(element, '::after');
    return {
      color: style.backgroundColor,
      duration: style.transitionDuration,
      easing: style.transitionTimingFunction,
      height: style.height,
      property: style.transitionProperty,
      width: style.width,
    };
  })).toEqual({
    color: 'rgb(96, 181, 245)',
    duration: '0.125s',
    easing: 'ease-out',
    height: '2px',
    property: 'width',
    width: '0px',
  });
  await expect.poll(() => current.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);

  await aboutLink.hover();
  await expect.poll(() => underline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
  expect(await aboutLink.evaluate(element => {
    const target = element as HTMLElement;
    return { height: target.offsetHeight, width: target.offsetWidth };
  }))
    .toEqual(initialSize);

  await page.getByRole('banner').locator('.wordmark').hover();
  await expect.poll(() => underline.evaluate(element => getComputedStyle(element, '::after').width))
    .toBe('0px');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(underline).toHaveCSS('transition-duration', '0s');
  await aboutLink.hover();
  await expect.poll(() => underline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
});

test('styles all links on both legal pages with the shared underline', async ({ page }) => {
  const contactEmail = ['hello@premierfinishcleaning.com', 'mailto:hello@premierfinishcleaning.com'];
  const supportEmail = ['support@premierfinishcleaning.com', 'mailto:support@premierfinishcleaning.com'];
  const contactPhone = ['(301) 200-1859', 'tel:+13012001859'];
  for (const path of ['/privacy-policy', '/terms-and-conditions']) {
    await page.goto(path);
    const main = page.getByRole('main');
    // The SMS section lists the support address; the closing Contact section lists the general one.
    const contacts = [supportEmail, contactPhone, contactEmail, contactPhone];
    const consent = ['Text Message Notifications', '/sms-consent'];
    const links = path === '/privacy-policy' ? [consent, ...contacts, ['Terms and Conditions', '/terms-and-conditions']] : [
      consent, ...contacts, ['Privacy Policy', '/privacy-policy'],
      ['Font Awesome Free', 'https://fontawesome.com/'],
      ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
    ];
    await expect(main.getByRole('link')).toHaveCount(links.length);
    for (const [index, [name, href]] of links.entries()) {
      // Focusing the previous link can scroll another one under a resting pointer.
      await page.mouse.move(0, 0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const repeat = links.slice(0, index).filter(([earlier]) => earlier === name).length;
      const link = main.getByRole('link', { name, exact: true }).nth(repeat);
      const underline = () => link.evaluate(element => {
        const style = getComputedStyle(element, '::after');
        return { width: parseFloat(style.width), duration: style.transitionDuration };
      });

      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveCSS('font-weight', '700');
      await expect(link).toHaveCSS('text-decoration-line', 'none');
      await expect.poll(underline).toEqual({ width: 0, duration: '0.125s' });
      await link.hover();
      await expect.poll(async () => (await underline()).width).toBeGreaterThan(0);
      await main.getByRole('heading', { name: 'Contact', exact: true }).hover();
      await expect.poll(async () => (await underline()).width).toBe(0);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.keyboard.press('Tab');
      await link.focus();
      await expect(link).toBeFocused();
      await expect.poll(async () => (await underline()).width).toBeGreaterThan(0);
      expect((await underline()).duration).toBe('0s');
      await link.blur();
    }
  }
});

test('renders the complete prerendered route set with unique cleaning metadata', async ({ page, request }) => {
  const paths = [
    '/',
    ...services.map(service => service.path),
    ...industryPaths,
    '/about',
    '/contact',
    '/book-a-cleaning',
    '/my-bookings',
    '/privacy-policy',
    '/terms-and-conditions',
    '/sms-consent',
  ];
  const titles = new Set<string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    if (path.startsWith('/industries/')) expect(await response.text(), path).toContain('Montgomery County, MD');
    await page.goto(path);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    if (industryPaths.includes(path)) {
      const main = page.getByRole('main');
      const title = `${findIndustryRoute(path)!.subject} in Montgomery County, MD`;
      await expect(main.getByRole('heading', { name: title, level: 1, exact: true })).toHaveText(title);
      const property = findIndustryRoute(path)!.label;
      await expect(main.getByRole('heading', { name: `Our Cleaning Process for ${property}` })).toBeVisible();
      const intro = main.locator('.service-purpose');
      await expect(intro.getByRole('heading', { name: 'Spaces We Clean' })).toHaveCount(0);
      await expect(intro.locator('#service-purpose-title .natural-underline')).toHaveText(property);
      await expect(intro.locator('.service-purpose-copy > p')).toHaveCount(4);
      const faq = intro.getByRole('region', { name: 'What to Know Before You Book' });
      await expect(faq.getByRole('heading', { level: 4 })).toHaveCount(4);
      const answers = await faq.locator('li > p').all();
      expect(answers).toHaveLength(4);
      for (const answer of answers) await expect(answer).toBeVisible();
      await expect(faq.getByRole('button')).toHaveCount(0);
      const included = intro.locator('.service-introduction-main').getByRole('region', { name: "What's Included in Every Clean" });
      await expect(included.locator(':scope > ul > li')).toHaveCount(6);
      await expect(main.getByRole('region', { name: 'Get 10% OFF Your First Cleaning' }).getByRole('button', { name: 'Claim Offer' })).toBeVisible();
      await expect(main.locator('#process .section-head p, #why-homeowners-return .section-head p')).toHaveCount(0);
      await expect(main.getByRole('link', { name: 'Request a FREE Estimate' })).toHaveAttribute('href', '#estimate-section');
      await expect(main.locator('#bottom-estimate-form').getByRole('button', { name: 'Request a FREE Estimate' })).toBeVisible();
      await expect(main.getByRole('heading', { name: 'Real Spaces, Real Cleaning Results' })).toBeVisible();
      const residential = path === '/industries/residential-cleaning';
      const gallery = main.locator('#estimate-section').getByRole('group', {
        name: residential ? 'Residential cleaning services photo gallery' : 'Commercial cleaning photo gallery',
      });
      await expect(gallery.locator('figcaption').first()).toHaveText(industryGalleryLead[industryPaths.indexOf(path)]);
      // Playwright's Firefox crashes if evaluateAll follows an earlier lookup of this named group.
      const photoSources = await gallery.evaluate(element =>
        [...new Set(Array.from(element.querySelectorAll<HTMLImageElement>('figure img'), image => image.src))],
      );
      expect(photoSources, path).toHaveLength(residential ? 20 : 26);
      expect(photoSources.every(src => src.includes('/gallery-commercial-') === !residential), path).toBe(true);
      await expect(gallery).not.toContainText(/illustrat/i);
      const sections = await main.evaluate(node => Array.from(node.children, element => ({
        name: element.id || [...element.classList].find(name => ['industry-page-hero', 'service-purpose', 'estimate-section'].includes(name)),
        color: getComputedStyle(element).backgroundColor,
      })));
      expect(sections.map(section => section.name)).toEqual([
        'industry-page-hero', 'service-purpose', 'first-clean-coupon', 'process', 'estimate-section',
      ]);
      expect(sections.slice(1).map(section => section.color)).toEqual([
        'rgb(255, 255, 255)', 'rgb(18, 51, 84)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)',
      ]);
    }
    const title = await page.title();
    expect(title).toMatch(/Premier Finish/i);
    expect(titles.has(title), `duplicate title: ${title}`).toBe(false);
    titles.add(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /clean|Premier Finish|Montgomery County/i
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`https://premierfinishcleaning\\.com${path === '/' ? '/?$' : path}`)
    );
  }

  const missing = await request.get('/missing-page');
  expect(missing.status()).toBe(404);
  await page.goto('/missing-page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Page Not Found/i);

  const legacySpecialty = await request.get('/services/specialty-cleaning-add-ons', { maxRedirects: 0 });
  expect(legacySpecialty.status()).toBe(308);
  expect(legacySpecialty.headers().location).toBe('/services/specialty-cleaning');
});

test('exposes an accessible Services dropdown on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop dropdown behavior.');
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Contact Us', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'About Us', exact: true })).toBeVisible();
  await expect(nav.locator(':scope > a, :scope > [data-dropdown] > button')).toHaveText(navigationOrder);

  const toggle = nav.getByRole('button', { name: 'Services', exact: true });
  await expect(toggle.locator('.services-chevron svg')).toHaveAttribute('aria-hidden', 'true');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.focus();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  for (const item of services) {
    await expect(nav.getByRole('link', { name: item.navName, exact: true })).toBeVisible();
  }
  const firstService = nav.getByRole('link', { name: 'Standard Cleaning', exact: true });
  await expect(firstService).toHaveCSS('text-decoration-line', 'none');
  await expect(nav.locator('#desktop-services-menu')).toHaveCSS('row-gap', '8px');
  await expect(firstService).toHaveCSS('padding-top', '8px');
  await firstService.hover();
  await expect(firstService).toHaveCSS('background-color', 'rgb(243, 249, 254)');
  await toggle.press('ArrowDown');
  await expect(firstService).toBeFocused();
  await firstService.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await nav.getByRole('link', { name: 'Recurring Cleaning', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/recurring-cleaning$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Recurring Cleaning');
});

test('provides the same six services in the mobile menu', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile navigation behavior.');
  await page.goto('/');
  const header = page.getByRole('banner');
  await page.setViewportSize({ width: 390, height: 820 });
  await expect(header.getByRole('link', { name: 'Call Now', exact: true })).toHaveAttribute('href', 'tel:+13012001859');
  await header.getByRole('button', { name: 'Open menu' }).click();
  const nav = header.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeVisible();
  await expect(nav.locator(':scope > a, :scope > [data-dropdown] > button')).toHaveText(navigationOrder);
  await expect(nav.locator(':scope > .button')).toHaveCount(0);

  const servicesToggle = nav.getByRole('button', { name: 'Services', exact: true });
  await expect(servicesToggle.locator('.services-chevron svg')).toHaveAttribute('aria-hidden', 'true');
  await servicesToggle.click();
  await expect(servicesToggle).toHaveAttribute('aria-expanded', 'true');
  for (const item of services) {
    await expect(nav.getByRole('link', { name: item.navName, exact: true })).toBeVisible();
  }

  await nav.getByRole('link', { name: 'Move-In & Move-Out', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/move-in-move-out-cleaning$/);
  await expect(nav).toBeHidden();
});

test('shows the service area map and checks ZIP codes, cities, and addresses', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/service-areas');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Our Service Areas');
  const map = main.getByRole('region', { name: 'Map of our Montgomery County service area' });
  await map.scrollIntoViewIfNeeded();
  await expect(map).toHaveAttribute('data-ready', '');
  await expect(map.locator('canvas')).toBeVisible();

  const field = main.getByLabel('Not sure if you’re covered?');
  const result = main.getByRole('status');
  await expect(field).not.toBeFocused();
  const pin = map.locator('.service-area-pin');
  for (const [entry, message, pinned] of [
    ['20850', 'Yes, we serve 20850.', 'ZIP code 20850: In our service area'],
    ['rockville', 'Yes, we serve Rockville. View Rockville', 'Rockville, MD: In our service area'],
    ['111 Maryland Ave, Rockville, MD', 'Yes, we serve Rockville. View Rockville', 'Rockville, MD: In our service area'],
    ['20707', 'We serve part of 20707. Contact us to confirm your address.', 'ZIP code 20707: Partly in our service area'],
    ['Poolesville', 'Yes, we serve Poolesville.', 'Poolesville, MD: In our service area'],
    ['Reston', 'Reston isn’t in our service area. If you’re close by, contact us to ask.', 'Reston, VA: Outside our service area'],
    ['21201', '21201 isn’t in our service area. If you’re close by, contact us to ask.', 'ZIP code 21201: Outside our service area'],
    ['11824 Coakley Cir', 'Add a city or ZIP code so we can check.', ''],
  ]) {
    await field.fill(entry);
    await expect(result).toBeEmpty();
    await field.press('Enter');
    await expect(result).toHaveText(message);
    if (pinned) await expect(pin).toHaveAttribute('aria-label', pinned);
    else await expect(pin).toHaveCount(0);
  }
  // What a visitor types stays in the browser.
  expect(requests.filter(url => /21201|20850|Ave,/i.test(url))).toEqual([]);
  await expect(page).toHaveURL(/\/service-areas$/);

  await field.fill('Rockville');
  await main.getByRole('button', { name: 'Check', exact: true }).click();
  await result.getByRole('link', { name: 'View Rockville' }).click();
  await expect(page).toHaveURL(/\/service-areas\/rockville$/);
});

test('names the county when the map is clicked', async ({ page }) => {
  await page.goto('/service-areas');
  const map = page.getByRole('region', { name: 'Map of our Montgomery County service area' });
  await map.scrollIntoViewIfNeeded();
  await expect(map).toHaveAttribute('data-ready', '');
  const box = (await map.boundingBox())!;
  await expect(async () => {
    // West of the listed communities, near Poolesville.
    await map.locator('canvas').click({ position: { x: box.width * .3, y: box.height * .45 } });
    await expect(map.locator('.service-area-card')).toHaveText('Montgomery CountyWe serve the whole county', { timeout: 1000 });
  }).toPass();
});

test('keeps the service area list and map side by side, then stacked on tablets and phones', async ({ page }) => {
  for (const width of [320, 390, 820, 1099, 1100, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/service-areas');
    await expect.poll(() => page.locator('.service-areas-page').evaluate((main, stacked) => {
      const copy = main.querySelector('.service-areas-copy')!.getBoundingClientRect();
      const map = main.querySelector('.service-area-map')!.getBoundingClientRect();
      const links = [...main.querySelectorAll('.service-area-list a')].map(link => link.getBoundingClientRect());
      return links.length === 17 && links.every(link => link.height >= 44 && link.right <= copy.right + 1) &&
        map.height >= 240 &&
        // On desktop the towns sit in three tight columns.
        (innerWidth < 1440 || new Set(links.map(link => link.left)).size === 3 && links.every(link => link.height < 46)) &&
        // Beside the map, the search box fills its column and ends level with the map.
        (stacked || Math.abs(main.querySelector('.coverage-check')!.getBoundingClientRect().right - copy.right) <= 1 &&
          Math.abs(main.querySelector('.coverage-check')!.getBoundingClientRect().bottom - map.bottom) <= 1) && (stacked ? map.top >= copy.bottom : map.left >= copy.right && Math.abs(map.top - copy.top) < 1);
    }, width < 1100)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    const map = page.locator('.service-area-map');
    await map.scrollIntoViewIfNeeded();
    await expect(map).toHaveAttribute('data-ready', '');
  }
});

test('links each community to its own prerendered page and keeps My Bookings available', async ({ page, isMobile, request }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation' });
  await expect(nav.getByRole('button', { name: 'Service Areas' })).toHaveCount(0);
  await nav.getByRole('link', { name: 'Service Areas', exact: true }).click();
  await expect(page).toHaveURL(/\/service-areas$/);
  await expect(page).toHaveTitle('Service Areas | Premier Finish Cleaning');
  const areasLink = page.locator(`${isMobile ? '.mobile-nav' : '.desktop-nav'} a[href="/service-areas"]`);
  await expect(areasLink).toHaveAttribute('aria-current', 'page');
  const links = page.getByRole('main').getByRole('navigation', { name: 'Service areas' }).getByRole('link');
  await expect(links).toHaveCount(17);
  const entries = await links.evaluateAll(items => items.map(link => ({ href: link.getAttribute('href')!, label: link.textContent!.trim() })));
  await Promise.all(entries.map(async ({ href, label }) => {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
    const html = await response.text();
    expect(html).toContain(`Cleaning Services in ${label} | Premier Finish Cleaning`);
    expect(html).toContain(`aria-label="Professional Cleaning Services in ${label}"`);
    expect(html).not.toContain('Maryland');
  }));
  await links.filter({ hasText: /^Bethesda, MD$/ }).click();
  await expect(page).toHaveURL(/\/service-areas\/bethesda$/);
  await expect(areasLink).toHaveAttribute('data-current', '');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Professional Cleaning Services in Bethesda, MD', level: 1, exact: true })).toBeVisible();
  await expect(main.locator('#hero-title .hero-title-subject')).toHaveText('Professional Cleaning Services in');
  await expect(main.locator('#hero-title .hero-title-subject')).toHaveCSS('white-space', 'normal');
  await expect(main.locator('#hero-title .hero-title-location')).toHaveText('Bethesda, MD');
  await expect(main.locator('#hero-title .hero-city')).toHaveText('Bethesda');
  for (const id of ['services', 'why-choose-us', 'process', 'first-clean-coupon', 'estimate-section']) {
    await expect(main.locator(`#${id}`)).toBeVisible();
  }
  await expect(main.getByRole('article').filter({ hasText: 'Standard Cleaning' })).toBeVisible();
  await expect(main.getByRole('link', { name: bookingButton })).toHaveAttribute('href', '/book-a-cleaning');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await nav.getByRole('link', { name: 'My Bookings', exact: true }).click();
  await expect(page).toHaveURL(/\/my-bookings$/);
  await expect(main.getByRole('link', { name: 'Contact Us' })).toBeVisible();
  const referral = main.getByRole('complementary', { name: 'Refer a Friend' });
  await expect(referral).toContainText('Give $25, Get $25');
  await expect(referral.getByRole('link')).toHaveCount(0);
  await expect(referral.getByRole('button')).toHaveCount(0);
});

test('presents all six services from the homepage and preselects their pages', async ({ page, isMobile }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Cleaning That Fits Your Needs' });
  await expect(section.getByRole('heading', { level: 2 })).toHaveText('Cleaning That Fits Your Needs');
  await expect(section.locator('.natural-underline')).toHaveText('Your Needs');
  for (const item of services) {
    const card = section.getByRole('article').filter({ hasText: item.name });
    await expect(card).toBeVisible();
    const pricing = card.getByRole('list', { name: `${item.name} prices` });
    await expect(pricing).toHaveCount(item.prices.length > 0 ? 1 : 0);
    if (item.prices.length > 0) {
      await expect(pricing.locator('li')).toHaveText(item.prices.map(([label, amount]) => `${label}${amount}`));
      expect(await pricing.evaluate(list => list.scrollWidth <= list.clientWidth)).toBe(true);
    }
    const learnMore = card.getByRole('link', { name: /Learn More/i });
    await expect(learnMore).toHaveAttribute('href', item.path);
    await expect(learnMore.locator(':scope > .animated-underline')).toHaveText('Learn More');
    await expect(learnMore.locator(':scope > svg[data-icon="chevron-right"]')).toBeVisible();
  }
  await expect(section.locator('.service-pricing-note'))
    .toHaveText('Starting prices vary by property size, condition, and scope. The amounts shown are residential starting prices. Request an estimate for commercial cleaning.');
  await expect(section).not.toContainText(/First-Time Cleaning|20% off|12% off|4% off|Inside Oven|Additional Square Footage/i);

  const exploreServices = page.getByRole('main').getByRole('link', { name: 'Explore Services', exact: true });
  await exploreServices.hover();
  await expect.poll(() => exploreServices.evaluate(element => {
    const shadow = getComputedStyle(element).boxShadow;
    return /rgba?\(255,\s*255,\s*255|color\(srgb 1 1 1/.test(shadow);
  })).toBe(true);

  await expect(page.getByRole('region', { name: /Professional Cleaning Made Simple/i })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(/customer review|5-star|years of experience/i);
  const hero = page.locator('#home-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Professional Cleaning Services in Montgomery County, MD');
  await expect(hero.locator('#hero-title .hero-title-subject')).toHaveText('Professional Cleaning Services in');
  await expect(hero.locator('#hero-title .hero-title-location')).toHaveText('Montgomery County, MD');
  await expect(hero.locator('#hero-title .hero-city')).toHaveText('Montgomery County');
  await expect(hero.locator('.hero-trust-points li')).toHaveText([
    'Detail-Oriented Cleaning',
    'Upfront & Transparent Pricing',
    'Locally Owned & Operated',
    'Flexible Cleaning Schedules',
  ]);
  const trustIcons = ['circle-check', 'dollar-sign', 'house', 'calendar-days'];
  const trustIconPrefixes = ['far', 'fas', 'far', 'far'];
  for (let index = 0; index < trustIcons.length; index++) {
    const icon = hero.locator('.hero-trust-points svg').nth(index);
    await expect(icon).toHaveAttribute('data-icon', trustIcons[index]);
    await expect(icon).toHaveAttribute('data-prefix', trustIconPrefixes[index]);
  }
  const process = page.getByRole('region', { name: /Professional Cleaning Made Simple/i });
  await expect(process.locator('.natural-underline')).toHaveText('Made Simple');
  await expect(process.getByRole('heading', { level: 3 })).toHaveText([
    'Choose Your Service', 'Book Your Service', 'Leave the Cleaning to Us', 'Relax and Enjoy',
  ]);
  await expect(process.locator('.process-step p')).toHaveText([
    'Find the cleaning that fits your home. Request an estimate if you’d like to discuss the details first.',
    'Book your residential cleaning online, confirm service details after an estimate, or finalize a commercial cleaning agreement.',
    'Sit back while our dedicated cleaning professionals transform your space with care, precision, and attention to detail.',
    'Experience the comfort of a spotless home, the freedom of more free time, and the joy of less stress.',
  ]);
  const activeStep = process.getByRole('button', { name: 'Step 1, Choose Your Service' });
  await expect(activeStep).toHaveCSS('width', '56px');
  await expect(activeStep).toHaveCSS('height', '56px');
  await expect(activeStep).toHaveCSS('border-radius', '50%');
  await expect(activeStep).toHaveCSS('transform', 'matrix(1.1, 0, 0, 1.1, 0, 0)');
  expect(await activeStep.evaluate(element => getComputedStyle(element).boxShadow)).toContain('12px 3px');
  await expect(page.locator('#customer-reviews, .hero-google-rating')).toHaveCount(0);
  await expect(page.locator('#first-clean-coupon + .estimate-section')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Real Spaces, Real Cleaning Results', level: 2 })).toBeVisible();
  await expect(page.locator('#cleaning-gallery-title .natural-underline')).toHaveText('Real Cleaning Results');
  expect((await page.getByRole('main').evaluate(element => element.outerHTML)).toLowerCase()).not.toMatch(/illus(?:trat)/);
  for (const name of ['Book a Cleaning', 'Explore Services']) {
    const chevron = hero.getByRole('link', { name, exact: true }).locator('svg[data-icon="chevron-right"]');
    await expect(chevron).toHaveAttribute('aria-hidden', 'true');
    await expect(chevron).toHaveAttribute('stroke-width', '3.2');
  }
});

// Reviews are commented out on the site until the review data is updated. Restore with them.
test.skip('shows the hero rating and customer reviews', async ({ page, isMobile }) => {
  await page.goto('/');
  const hero = page.locator('#home-hero');
  const rating = hero.locator('.hero-copy > p + .hero-google-rating');
  await expect(rating).toHaveAttribute('href', '#customer-reviews');
  await expect(rating).toHaveCSS('cursor', 'pointer');
  await expect(rating.getByRole('img', { name: '4.9 out of 5 stars' })).toBeVisible();
  await expect(rating.locator('.hero-review-logo')).toHaveCount(3);
  await expect(rating).toContainText('50 reviews');
  await expect(rating).toContainText('Google, Facebook & Yelp reviews');
  const reviews = page.locator('section#customer-reviews:has(+ .estimate-section)');
  await expect(reviews.getByRole('img', { name: '4.9 out of 5 stars' })).toBeVisible();
  await expect(reviews.locator('.google-reviews-overview .hero-review-logo')).toHaveCount(3);
  await expect(reviews.locator('.google-reviews-overview .hero-review-logo').first()).toHaveCSS('width', '48px');
  await expect(reviews.locator('.google-reviews-overview .hero-review-logo img').first()).toHaveCSS('width', '28px');
  await expect(reviews.getByLabel('50 customer reviews')).toHaveText('(50 reviews)');
  await expect(reviews.locator('.google-reviews-sources')).toHaveText('Google, Facebook, and Yelp reviews');
  for (const [platform, href, background, color] of [
    ['Google', 'https://www.google.com/', 'rgb(32, 33, 36)', 'rgb(255, 255, 255)'],
    ['Facebook', 'https://www.facebook.com/people/Premier-Finish-Cleaning/61597249165738/', 'rgb(24, 119, 242)', 'rgb(255, 255, 255)'],
    ['Yelp', 'https://www.yelp.com/', 'rgb(211, 35, 35)', 'rgb(255, 255, 255)'],
  ] as const) {
    const action = reviews.getByRole('link', { name: `Review on ${platform}` });
    await expect(action).toHaveAttribute('href', href);
    await expect(action).toHaveAttribute('target', '_blank');
    await expect(action).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(action).toHaveCSS('background-color', background);
    await expect(action).toHaveCSS('color', color);
    await expect(action.locator('img, svg')).toHaveCount(1);
  }
  await expect(reviews.getByRole('link', { name: 'Review on Google' })).toHaveCSS('border-top-width', '0px');
  await expect(hero.locator('.hero-review-facebook svg')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(reviews.locator('.hero-review-facebook svg')).toHaveCSS('color', 'rgb(255, 255, 255)');
  const actionWidths = await reviews.locator('.google-reviews-platform-action').evaluateAll(actions =>
    actions.map(action => action.getBoundingClientRect().width));
  expect(new Set(actionWidths).size).toBe(1);
  const initialReviewCount = isMobile ? 3 : 8;
  const reviewCards = reviews.locator('.google-review-card');
  const loadMore = reviews.getByRole('button', { name: 'Load More' });
  await expect(loadMore).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(loadMore).toHaveCSS('color', 'rgb(18, 51, 84)');
  await expect(reviewCards).toHaveCount(initialReviewCount);
  await loadMore.click();
  await expect(reviewCards).toHaveCount(initialReviewCount * 2);
  await expect(reviewCards.nth(initialReviewCount)).toBeFocused();
  while (await loadMore.count()) await loadMore.click();
  await expect(reviewCards).toHaveCount(50);
  await expect(loadMore).toHaveCount(0);
  for (const author of ['Jordan Ellis', 'Devon Brooks', 'Thomas Nguyen']) {
    const card = reviews.locator('.google-review-card').filter({ hasText: author });
    await expect(card).toHaveCount(1);
    await expect(card.locator('p')).toHaveCount(0);
  }
});

// Reviews are commented out on the site until the review data is updated. Restore with them.
test.skip('makes the hero review summary an interactive review-section link', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const rating = page.locator('#home-hero .hero-google-rating');
  expect(await rating.evaluate(element => getComputedStyle(element).transitionDuration.split(', ').every(value => value === '0.125s'))).toBe(true);
  await rating.hover();
  await expect.poll(() => rating.evaluate(element => getComputedStyle(element).transform)).not.toBe('none');
  await rating.click();
  await expect(page).toHaveURL(/#customer-reviews$/);
  await expect(page.locator('#customer-reviews')).toBeInViewport();
});

test('links footer Explore to the homepage sections and supporting pages in order', async ({ page }) => {
  await page.goto('/services/standard-cleaning');
  const explore = page.getByRole('contentinfo').locator('.footer-explore');
  await expect(explore.getByRole('link')).toHaveText([
    'Available Services', 'Who We Serve', 'Our Process', 'About Us', 'Contact Us',
  ]);

  for (const [label, id] of [['Available Services', 'services'], ['Who We Serve', 'why-choose-us']]) {
    await explore.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(`/#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await page.goto('/services/standard-cleaning');
  }

  for (const [label, path] of [['About Us', '/about'], ['Contact Us', '/contact']]) {
    await explore.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('main').getByRole('heading', { name: label, level: 1 })).toBeVisible();
    await page.goto('/services/standard-cleaning');
  }
});

test('prioritizes above-fold images and lazily loads below-fold imagery', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-header .wordmark img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('#home-hero .hero-photo')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('#home-hero .hero-photo')).toHaveAttribute('fetchpriority', 'high');

  for (const image of await page.locator('#services img, #why-choose-us img, .cleaning-gallery img').all()) {
    await expect(image).toHaveAttribute('loading', 'lazy');
    await expect(image).toHaveAttribute('decoding', 'async');
  }
  await expect(page.locator('.site-footer .wordmark img')).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('.site-footer .wordmark img')).toHaveAttribute('decoding', 'async');
});

test('reveals off-screen groups with Motion and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const footer = page.locator('.site-footer > .shell');
  await expect(footer).toHaveAttribute('data-reveal', 'ready');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveAttribute('data-reveal', 'done');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.site-footer > .shell')).not.toHaveAttribute('data-reveal', /.+/);
  await expect(page.locator('#home-hero')).toHaveCSS('opacity', '1');
});

test('supports service FAQs and booking calls to action', async ({ page }) => {
  const audienceExamples = [
    ['home kitchens', 'workplace breakrooms'], ['home kitchens', 'staff breakrooms'],
    ['household routines', 'business'], ['individually hosted rentals', 'professionally managed units'],
    ['vacant homes', 'business spaces'], ['home kitchen', 'staff kitchen'],
  ];
  for (const [index, item] of services.entries()) {
    await page.goto(item.path);
    const main = page.getByRole('main');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.heading);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading.locator('.hero-title-subject')).toHaveText(`${item.name} in`);
    await expect(heading.locator('.hero-title-location')).toHaveText('Montgomery County, MD');
    await expect(heading.locator('.hero-city')).toHaveText('Montgomery County');
    const summary = page.locator('.service-page-hero .service-hero-summary');
    await expect(summary.locator('strong')).toHaveCount(item.heroPrice ? 1 : 0);
    if (item.heroPrice) await expect(summary.locator('strong')).toHaveText(item.heroPrice);
    if (item.heroPriceNote) await expect(summary).toContainText(item.heroPriceNote);
    await expect(page.locator('.service-page-hero .service-prices, .service-page-hero .service-price-note')).toHaveCount(0);
    // Reviews are commented out on the site until the review data is updated. Restore with them.
    // await expect(page.locator('.hero-copy > p + .hero-google-rating .hero-review-logo')).toHaveCount(3);
    const purpose = main.locator('.service-purpose');
    const included = main.getByRole('region', { name: "What's Included in Every Clean" });
    await expect(included.locator('#service-project-title .natural-underline')).toHaveText('Every Clean');
    for (const example of audienceExamples[index]) await expect(included).toContainText(example);
    const introductionSubject = 'introductionSubject' in item ? item.introductionSubject : item.name;
    const introductionHeading = `What Is a ${introductionSubject}?`;
    await expect(purpose.getByRole('heading', { name: introductionHeading, level: 2, exact: true })).toHaveText(introductionHeading);
    await expect(purpose.locator('h2 .natural-underline')).toHaveText(introductionSubject);
    await expect(purpose.locator('.service-purpose-copy > p')).toHaveCount(/vacation-rental|specialty/.test(item.path) ? 5 : 4);
    if (item.path === '/services/recurring-cleaning') {
      const assessment = purpose.locator('strong.natural-underline').filter({ hasText: 'FREE ASSESSMENT' });
      await expect(assessment).toBeVisible();
      expect(await assessment.evaluate(phrase => getComputedStyle(phrase, '::after').backgroundColor)).toBe('rgb(96, 181, 245)');
    }
    for (const paragraph of await purpose.locator('.service-purpose-copy > p').all()) await expect(paragraph).not.toBeEmpty();
    const audience = purpose.getByRole('complementary', { name: 'Is This Cleaning Service Right for You?' });
    await expect(audience.locator('h3 .natural-underline')).toHaveText('Right for You?');
    await expect(audience).toHaveCSS('background-color', 'rgb(240, 247, 252)');
    await expect(purpose.locator('img')).toHaveCount(0);
    await expect(audience.getByRole('listitem')).toHaveCount(item.audienceCount);
    await expect(audience.locator('svg[data-icon="circle-check"]')).toHaveCount(item.audienceCount);
    const related = purpose.getByRole('navigation', { name: 'Find the Cleaning Service That Fits Your Needs' });
    await expect(related.locator('h3 .natural-underline')).toHaveText('That Fits Your Needs');
    await expect(related).toHaveCSS('background-color', 'rgb(240, 247, 252)');
    const relatedRows = related.locator('.service-related-row');
    await expect(relatedRows).toHaveCount(5);
    for (const row of await relatedRows.all()) {
      await expect(row.locator('.service-related-question')).not.toBeEmpty();
      await expect(row.locator('.service-related-description')).not.toBeEmpty();
      await expect(row.locator('a > span[aria-hidden="true"]')).toHaveText('→');
    }
    for (const other of services.filter(service => service.path !== item.path)) {
      await expect(related.locator(`a[href="${other.path}"]`)).toHaveCount(1);
    }
    await expect(purpose).not.toContainText(/dishwashing|\bdishes\b/i);
    const faq = page.getByRole('region', { name: 'What to Know Before You Book' });
    await expect(faq.locator('#service-faq-title .natural-underline')).toHaveText('Before You Book');
    const first = faq.getByRole('button').first();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    // Reviews are commented out on the site until the review data is updated. Restore with them.
    // await expect(main.getByRole('heading', { name: 'Why Customers Keep Returning', level: 2 })).toBeVisible();
    // await expect(main.locator('#google-reviews-title .natural-underline')).toHaveText('Keep Returning');
    await expect(main.getByRole('heading', { name: 'Real Spaces, Real Cleaning Results', level: 2 })).toBeVisible();
    const photoSources = await main.locator('#estimate-section .media-carousel-item img').evaluateAll(images =>
      [...new Set(images.map(image => image.getAttribute('src')))]
    );
    expect(photoSources).toHaveLength(24);
    expect(photoSources.filter(source => source?.startsWith('/images/gallery-commercial-'))).toHaveLength(4);
    expect(photoSources.every(source => /^\/images\/gallery-[a-z0-9-]+\.webp$/.test(source ?? ''))).toBe(true);
    await expect(main.locator(
      '.service-page-hero, .service-purpose, #service-details, .service-faq, #first-clean-coupon, .estimate-section'
    )).toHaveCount(6);
    expect(await main.locator(
      '.service-page-hero, .service-purpose, #service-details, .service-faq, #first-clean-coupon, .estimate-section'
    ).evaluateAll(nodes => nodes.map(node =>
      node.id || [...node.classList].find(name => [
        'service-page-hero', 'service-purpose', 'service-faq', 'estimate-section',
      ].includes(name))
    ))).toEqual([
      'service-page-hero', 'service-purpose', 'service-details', 'service-faq',
      'first-clean-coupon', 'estimate-section',
    ]);
    await expect(main.locator('#estimate-section #why-homeowners-return')).toHaveCount(1);
    expect(await main.locator(
      '.service-purpose, #service-details, .service-faq, #first-clean-coupon, .estimate-section'
    ).evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundColor))).toEqual([
      'rgb(255, 255, 255)', 'rgb(18, 51, 84)', 'rgb(255, 255, 255)',
      'rgb(18, 51, 84)', 'rgb(255, 255, 255)',
    ]);
    expect(await main.locator('#service-details .service-card').evaluateAll(cards =>
      cards.map(card => getComputedStyle(card).backgroundColor)
    )).toEqual(Array(6).fill('rgb(255, 255, 255)'));
    await expect(main.getByRole('link', { name: bookingButton }).first()).toBeVisible();
    expect((await main.evaluate(element => element.outerHTML)).toLowerCase()).not.toMatch(/illus(?:trat)/);
  }
});

test('keeps vacation-rental promises limited to cleaning-first service', async ({ page }) => {
  await page.goto('/services/airbnb-vacation-rental-cleaning');
  const main = page.getByRole('main');
  await expect(main).toContainText('Between-Stay Reset');
  await expect(main).toContainText('Optional Linen Changes');
  await expect(main).toContainText('Laundry, supply restocking, inventory checks, and damage reporting are not included');
  await expect(page.locator('.hero-photo')).toHaveAttribute('src', '/images/vacation-rental-cleaning.webp');
});

test('uses the business address, phone, and Contact message language', async ({ page }) => {
  await page.goto('/contact');
  const main = page.getByRole('main');
  await expect(page.locator('.header-location')).toHaveText('11824 Coakley Cir Ste A, Rockville, MD');
  for (const area of [main, page.getByRole('contentinfo')]) {
    await expect(area.locator('.contact-links')).toContainText('11824 Coakley Cir Ste A, Rockville, MD 20852');
  }
  for (const area of [page.getByRole('banner'), main, page.getByRole('contentinfo')]) {
    await expect(area.getByRole('link', { name: '(301) 200-1859', exact: true })).toHaveAttribute('href', 'tel:+13012001859');
  }
  await expect(main).toContainText('hello@premierfinishcleaning.com');
  await expect(main.locator('a[href="mailto:hello@premierfinishcleaning.com"]')).toBeVisible();
  await expect(main).toContainText(/Monday-Saturday|Mon-Sat/i);
  await expect(main).toContainText('9 AM-6 PM');
  await expect(main).not.toContainText('Montgomery County residential cleaning');
  await expect(main.getByRole('heading', { name: 'Request an Estimate' })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Send Message' })).toBeVisible();
  await expect(main.locator('a[href^="/service-areas"]')).toHaveCount(0);

  for (const path of ['/privacy-policy', '/terms-and-conditions']) {
    await page.goto(path);
    await expect(page.getByRole('main')).toContainText('EGS Cleaning LLC');
    await expect(page.getByRole('main')).toContainText(/estimate request|cleaning inquiry/i);
  }
  await page.goto('/terms-and-conditions');
  await expect(page.getByRole('main')).toContainText(/does not confirm|confirm.*availability/i);
});

test('renders the approved footer identity and social destinations', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Premier Finish Cleaning');
  await expect(footer.locator('a[href^="/service-areas/"]')).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
    'href',
    'https://www.facebook.com/people/Premier-Finish-Cleaning/61597249165738/'
  );
  await expect(footer.getByRole('link', { name: 'Instagram' })).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/company/premier-finish-cleaning/home/?viewAsMember=true'
  );
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('falls back to Contact and a monitored email address', async ({ page, isMobile }) => {
    await page.goto('/');
    const entry = isMobile
      ? page.getByRole('main')
      : page.getByRole('banner');
    await entry.getByRole('link', { name: bookingButton }).first().click();
    await expect(page).toHaveURL(/\/book-a-cleaning$/);
    await page.getByRole('main').getByRole('link', { name: 'Contact Us' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByText(/JavaScript disabled.*email us/i)).toBeVisible();
    await expect(page.getByRole('contentinfo').locator(
      'a[href="mailto:hello@premierfinishcleaning.com"]'
    )).toBeVisible();
  });
});

test('presents residential and commercial cleaning on the About page', async ({ page }) => {
  await page.goto('/about');
  const story = page.getByRole('region', { name: 'Our Story' });
  await expect(story).toContainText('residential and commercial cleaning');
  await expect(page.getByRole('region', { name: 'Our Mission' })).toContainText('helping businesses');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /residential and commercial cleaning/);
  const links = story.locator('a');
  await expect(links).toHaveCount(services.length);
  for (const [index, service] of services.entries()) {
    await expect(links.nth(index)).toHaveAttribute('href', service.path);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
