import { expect } from '@playwright/test';
import { bookingButton, test } from './fixtures';

const services = [
  {
    name: 'Standard Cleaning',
    navName: 'Standard Cleaning',
    heading: 'Standard Cleaning in Montgomery County, MD',
    path: '/services/standard-cleaning',
    audienceCount: 5,
    prices: [['Standard Cleaning', '$179+']],
    heroPrice: 'Starting at $179+.',
    heroPriceNote: '',
  },
  {
    name: 'Deep Cleaning',
    navName: 'Deep Cleaning',
    heading: 'Deep Cleaning in Montgomery County, MD',
    path: '/services/deep-cleaning',
    audienceCount: 5,
    prices: [['Deep Cleaning', '$259+']],
    heroPrice: 'Starting at $259+.',
    heroPriceNote: '',
  },
  {
    name: 'Recurring Cleaning',
    navName: 'Recurring Cleaning',
    heading: 'Recurring Cleaning in Montgomery County, MD',
    path: '/services/recurring-cleaning',
    audienceCount: 5,
    prices: [['Weekly / Biweekly / Monthly', '$149+–$169+']],
    heroPrice: 'Starting at $149+. Pricing varies by frequency.',
    heroPriceNote: 'Pricing varies by frequency.',
  },
  {
    name: 'Airbnb & Vacation Rental Cleaning',
    navName: 'Airbnb & Vacation Rentals',
    heading: 'Airbnb & Vacation Rental Cleaning in Montgomery County, MD',
    path: '/services/airbnb-vacation-rental-cleaning',
    audienceCount: 4,
    prices: [['Airbnb / Rental Turnover', '$169+']],
    heroPrice: 'Starting at $169+.',
    heroPriceNote: '',
  },
  {
    name: 'Move-In & Move-Out Cleaning',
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
    prices: [],
    heroPrice: '',
    heroPriceNote: '',
  },
] as const;
const navigationOrder = ['Home', 'Services', 'Service Areas', 'Book a Cleaning', 'My Bookings', 'About Us', 'Contact Us'];

test('preserves shared underline geometry, timing, states, and reduced motion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation' });
  const current = nav.getByRole('link', { name: 'Home', exact: true }).locator('.animated-underline');
  const bookingLink = nav.getByRole('link', { name: 'Book a Cleaning', exact: true });
  const underline = bookingLink.locator('.animated-underline');
  const initialSize = await bookingLink.evaluate(element => {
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

  await bookingLink.hover();
  await expect.poll(() => underline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
  expect(await bookingLink.evaluate(element => {
    const target = element as HTMLElement;
    return { height: target.offsetHeight, width: target.offsetWidth };
  }))
    .toEqual(initialSize);

  await page.getByRole('banner').locator('.wordmark').hover();
  await expect.poll(() => underline.evaluate(element => getComputedStyle(element, '::after').width))
    .toBe('0px');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(underline).toHaveCSS('transition-duration', '0s');
  await bookingLink.hover();
  await expect.poll(() => underline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
});

test('styles all links on both legal pages with the shared underline', async ({ page }) => {
  const contactEmail = ['support@premierfinishcleaning.com', 'mailto:support@premierfinishcleaning.com'];
  for (const path of ['/privacy', '/terms']) {
    await page.goto(path);
    const main = page.getByRole('main');
    const links = path === '/privacy' ? [contactEmail] : [
      ['Font Awesome Free', 'https://fontawesome.com/'],
      ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
      contactEmail,
    ];
    await expect(main.getByRole('link')).toHaveCount(links.length);
    for (const [name, href] of links) {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const link = main.getByRole('link', { name, exact: true });
      const underline = () => link.evaluate(element => {
        const style = getComputedStyle(element, '::after');
        return { width: parseFloat(style.width), duration: style.transitionDuration };
      });

      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveCSS('font-weight', '700');
      await expect(link).toHaveCSS('text-decoration-line', 'none');
      expect(await underline()).toEqual({ width: 0, duration: '0.125s' });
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
    '/about',
    '/contact',
    '/book-a-cleaning',
    '/my-bookings',
    '/privacy',
    '/terms',
  ];
  const titles = new Set<string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).not.toContain('Maryland');
    await page.goto(path);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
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
  const bookNow = header.getByRole('link', { name: 'Book Now', exact: true });
  await page.setViewportSize({ width: 600, height: 820 });
  await expect(bookNow).toBeVisible();
  await expect(bookNow.locator('svg[data-icon="calendar-check"]')).toHaveCount(1);
  const actions = (await header.locator('.mobile-header-actions').boundingBox())!;
  const logo = (await header.locator('.wordmark').boundingBox())!;
  const menu = (await header.getByRole('button', { name: 'Open menu' }).boundingBox())!;
  expect(logo.width).toBeGreaterThanOrEqual(140);
  expect(Math.abs(
    actions.x - (logo.x + logo.width) -
    (menu.x - (actions.x + actions.width))
  )).toBeLessThan(1);
  await page.setViewportSize({ width: 390, height: 820 });
  await expect(bookNow).toBeHidden();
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

test('links each community to its own prerendered page and keeps My Bookings available', async ({ page, isMobile, request }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation' });
  const toggle = nav.getByRole('button', { name: 'Service Areas', exact: true });
  if (isMobile) await toggle.tap();
  else await toggle.press('ArrowDown');
  const links = nav.locator('[data-dropdown="service-areas"]').getByRole('link');
  await expect(links).toHaveCount(12);
  if (!isMobile) await expect(links.first()).toBeFocused();
  const entries = await links.evaluateAll(items => items.map(link => ({ href: link.getAttribute('href')!, label: link.textContent!.trim() })));
  await Promise.all(entries.map(async ({ href, label }) => {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
    const html = await response.text();
    expect(html).toContain(`Cleaning Services in ${label} | Premier Finish Cleaning`);
    expect(html).not.toContain('Maryland');
  }));
  await links.first().click();
  await expect(page).toHaveURL(/\/service-areas\/bethesda$/);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Cleaning Services in Bethesda, MD', level: 1 })).toBeVisible();
  await expect(main.locator('#hero-title .hero-title-subject')).toHaveText('Cleaning Services in');
  await expect(main.locator('#hero-title .hero-title-location')).toHaveText('Bethesda, MD');
  await expect(main.locator('#hero-title .hero-city')).toHaveText('Bethesda');
  for (const id of ['services', 'why-choose-us', 'process', 'customer-reviews', 'estimate-section']) {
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
  const section = page.getByRole('region', { name: /Cleaning for the way you live/i });
  await expect(section.getByRole('heading', { level: 2 })).toHaveText('Cleaning for the Way You Live');
  const learnMoreShadows: string[] = [];
  for (const item of services) {
    const card = section.getByRole('article').filter({ hasText: item.name });
    await expect(card).toBeVisible();
    const pricing = card.getByRole('list', { name: `${item.name} prices` });
    await expect(pricing).toHaveCount(item.prices.length > 0 ? 1 : 0);
    if (item.prices.length > 0) {
      await expect(pricing.locator('li')).toHaveText(item.prices.map(([label, amount]) => `${label}${amount}`));
    }
    const learnMore = card.getByRole('link', { name: /Learn More/i });
    await expect(learnMore).toHaveAttribute('href', item.path);
    await expect(learnMore).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await learnMore.hover();
    await expect.poll(() => learnMore.evaluate(element => {
      const shadow = getComputedStyle(element).boxShadow;
      return /rgba?\(255,\s*255,\s*255|color\(srgb 1 1 1/.test(shadow);
    })).toBe(true);
    learnMoreShadows.push(await learnMore.evaluate(element => getComputedStyle(element).boxShadow));
  }
  await expect(section.locator('.service-pricing-note'))
    .toHaveText('Starting prices; final pricing depends on home size, condition, and scope.');
  await expect(section).not.toContainText(/First-Time Cleaning|20% off|12% off|4% off|Inside Oven|Additional Square Footage/i);

  const exploreServices = page.getByRole('main').getByRole('link', { name: 'Explore Services', exact: true });
  await exploreServices.hover();
  await expect.poll(() => exploreServices.evaluate(element => {
    const shadow = getComputedStyle(element).boxShadow;
    return /rgba?\(255,\s*255,\s*255|color\(srgb 1 1 1/.test(shadow);
  })).toBe(true);
  const exploreServicesShadow = await exploreServices.evaluate(element => getComputedStyle(element).boxShadow);
  expect(learnMoreShadows).toEqual(Array(services.length).fill(exploreServicesShadow));

  const standards = page.getByRole('region', { name: 'Our Professional Cleaning Standards' });
  const standardCards = standards.locator('.standard-card');
  await expect(standardCards.getByRole('heading')).toHaveText([
    'Exceptional Cleaning Quality',
    'Thorough & Detailed Cleaning',
    'Safe & Responsible Cleaning',
    'Reliable & Consistent Service',
    'Customized Home Cleaning',
    'Customer Satisfaction',
  ]);
  await expect(standardCards.locator('p')).toHaveText([
    'We deliver high-quality residential cleaning services with meticulous attention to detail, leaving your home fresh, spotless, and inviting.',
    'From kitchens and bathrooms to bedrooms and living areas, our house cleaning services focus on removing dirt, dust, and buildup throughout your home.',
    'We use effective cleaning products and responsible cleaning methods while respecting your household, belongings, and surfaces.',
    'Our professional house cleaning services prioritize punctuality, dependability, and consistent results with every scheduled cleaning.',
    'We tailor our residential cleaning services to your household’s unique needs, whether you require routine housekeeping, deep cleaning, or one-time cleaning services.',
    'We are committed to providing exceptional home cleaning services through professional care, clear communication, and attention to your expectations.',
  ]);
  await expect(standardCards.locator('svg')).toHaveCount(0);
  expect(await standards.evaluate(element => getComputedStyle(element, '::after').content)).toBe('none');
  for (const card of await standardCards.all()) {
    await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(card.locator('h3')).toHaveCSS('color', 'rgb(18, 51, 84)');
    expect(await card.locator('h3').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(23.2);
    await expect(card.locator('p')).toHaveCSS('color', 'rgb(18, 51, 84)');
  }
  await expect(page.getByRole('region', { name: /From Booking to Refresh/i })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(/customer review|5-star|years of experience/i);
  const hero = page.locator('#home-hero');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Cleaning Services in Montgomery County, MD');
  await expect(hero.locator('#hero-title .hero-title-subject')).toHaveText('Cleaning Services in');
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
  const process = page.getByRole('region', { name: /From Booking to Refresh/i });
  await expect(process.getByRole('heading', { level: 3 })).toHaveText([
    'Choose Your Service', 'Book Your Service', 'Leave the Cleaning to Us', 'Relax and Enjoy',
  ]);
  await expect(process.locator('.process-step p')).toHaveText([
    'Find the cleaning that fits your home. Request an estimate if you’d like to discuss the details first.',
    'Use “Book a Cleaning” to check availability and confirm your appointment.',
    'Sit back while our dedicated cleaning professionals transform your space with care, precision, and attention to detail.',
    'Experience the comfort of a spotless home, the freedom of more free time, and the joy of less stress.',
  ]);
  const activeStep = process.getByRole('button', { name: 'Step 1, Choose Your Service' });
  await expect(activeStep).toHaveCSS('width', '56px');
  await expect(activeStep).toHaveCSS('height', '56px');
  await expect(activeStep).toHaveCSS('border-radius', '50%');
  await expect(activeStep).toHaveCSS('transform', 'matrix(1.1, 0, 0, 1.1, 0, 0)');
  expect(await activeStep.evaluate(element => getComputedStyle(element).boxShadow)).toContain('12px 3px');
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
    ['Facebook', 'https://www.facebook.com/', 'rgb(24, 119, 242)', 'rgb(255, 255, 255)'],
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
  await expect(page.getByRole('heading', { name: 'Why Homeowners Keep Returning', level: 2 })).toBeVisible();
  expect((await page.getByRole('main').evaluate(element => element.outerHTML)).toLowerCase()).not.toMatch(/illus(?:trat)/);
  for (const name of ['Book a Cleaning', 'Explore Services']) {
    const chevron = hero.getByRole('link', { name, exact: true }).locator('svg[data-icon="chevron-right"]');
    await expect(chevron).toHaveAttribute('aria-hidden', 'true');
    await expect(chevron).toHaveAttribute('stroke-width', '3.2');
  }
});

test('makes the hero review summary an interactive review-section link', async ({ page }) => {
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
    'Available Services', 'Service Standards', 'Our Process', 'Reviews', 'About Us', 'Contact Us',
  ]);

  for (const [label, id] of [['Available Services', 'services'], ['Reviews', 'customer-reviews']]) {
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
  await expect(page.locator('.google-reviews-platform img')).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('.google-reviews-platform img')).toHaveAttribute('decoding', 'async');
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
  for (const item of services) {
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
    await expect(page.locator('.hero-copy > p + .hero-google-rating .hero-review-logo')).toHaveCount(3);
    const purpose = main.locator('.service-purpose');
    await expect(purpose.getByRole('heading', { name: `What Is ${item.name}?`, level: 2 })).toBeVisible();
    await expect(purpose.locator('h2 .natural-underline')).toHaveText(item.name);
    await expect(purpose.locator('.service-purpose-copy > p')).toHaveCount(2);
    for (const paragraph of await purpose.locator('.service-purpose-copy > p').all()) await expect(paragraph).not.toBeEmpty();
    const audience = purpose.getByRole('complementary', { name: 'Who Is This Service For?' });
    await expect(audience).toHaveCSS('background-color', 'rgb(240, 247, 252)');
    await expect(purpose.locator('img')).toHaveCount(0);
    await expect(audience.getByRole('listitem')).toHaveCount(item.audienceCount);
    await expect(audience.locator('svg[data-icon="circle-check"]')).toHaveCount(item.audienceCount);
    const related = purpose.getByRole('navigation', { name: 'Looking for Something Else?' });
    await expect(related).toHaveCSS('background-color', 'rgb(240, 247, 252)');
    const relatedRows = related.locator('.service-related-row');
    await expect(relatedRows).toHaveCount(5);
    for (const row of await relatedRows.all()) {
      await expect(row.locator('.service-related-question')).not.toBeEmpty();
      await expect(row.locator('.service-related-description')).not.toBeEmpty();
      await expect(row.locator('a > span[aria-hidden="true"]')).toHaveText('→');
    }
    expect((await related.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).sort())
      .toEqual(services.filter(service => service.path !== item.path).map(service => service.path).sort());
    await expect(purpose).not.toContainText(/dishwashing|\bdishes\b/i);
    const faq = page.getByRole('region', { name: 'Frequently Asked Questions' });
    const first = faq.getByRole('button').first();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(main.getByRole('heading', { name: 'What Homeowners Say About Our Services', level: 2 })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Why Homeowners Keep Returning', level: 2 })).toBeVisible();
    const photoSources = await main.locator('#estimate-section .media-carousel-item img').evaluateAll(images =>
      [...new Set(images.map(image => image.getAttribute('src')))]
    );
    expect(photoSources).toHaveLength(20);
    expect(photoSources.every(source => /^\/images\/gallery-[a-z0-9-]+\.webp$/.test(source ?? ''))).toBe(true);
    await expect(main.locator(
      '.service-page-hero, .service-purpose, #service-details, .service-faq, #customer-reviews, .estimate-section'
    )).toHaveCount(6);
    expect(await main.locator(
      '.service-page-hero, .service-purpose, #service-details, .service-faq, #customer-reviews, .estimate-section'
    ).evaluateAll(nodes => nodes.map(node =>
      node.id || [...node.classList].find(name => [
        'service-page-hero', 'service-purpose', 'service-faq', 'estimate-section',
      ].includes(name))
    ))).toEqual([
      'service-page-hero', 'service-purpose', 'service-details', 'service-faq',
      'customer-reviews', 'estimate-section',
    ]);
    await expect(main.locator('#estimate-section #why-homeowners-return')).toHaveCount(1);
    expect(await main.locator(
      '.service-purpose, #service-details, .service-faq, #customer-reviews, .estimate-section'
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

test('uses Montgomery County business details and Contact message language', async ({ page }) => {
  await page.goto('/contact');
  const main = page.getByRole('main');
  await expect(main).toContainText('Montgomery County, MD');
  for (const area of [page.getByRole('banner'), main, page.getByRole('contentinfo')]) {
    await expect(area.getByRole('link', { name: '(301) 200-1859', exact: true })).toHaveAttribute('href', 'tel:+13012001859');
  }
  await expect(main).toContainText('support@premierfinishcleaning.com');
  await expect(main.locator('a[href="mailto:support@premierfinishcleaning.com"]')).toBeVisible();
  await expect(main).toContainText(/Monday-Saturday|Mon-Sat/i);
  await expect(main).toContainText('9 AM-6 PM');
  await expect(main).not.toContainText('Montgomery County residential cleaning');
  await expect(main.getByRole('heading', { name: 'Request an Estimate' })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Send Message' })).toBeVisible();
  for (const community of ['Bethesda', 'Rockville', 'Silver Spring', 'Gaithersburg', 'Germantown']) {
    await expect(main).toContainText(community);
  }

  for (const path of ['/privacy', '/terms']) {
    await page.goto(path);
    await expect(page.getByRole('main')).toContainText('EGS Cleaning LLC');
    await expect(page.getByRole('main')).toContainText(/estimate request|cleaning inquiry/i);
  }
  await page.goto('/terms');
  await expect(page.getByRole('main')).toContainText(/does not confirm|confirm.*availability/i);
});

test('renders the approved footer identity and generic social destinations', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Premier Finish Cleaning');
  await expect(footer.locator('a[href^="/service-areas/"]')).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
    'href',
    'https://www.facebook.com/'
  );
  await expect(footer.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/'
  );
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveCount(0);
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
      'a[href="mailto:support@premierfinishcleaning.com"]'
    )).toBeVisible();
  });
});
