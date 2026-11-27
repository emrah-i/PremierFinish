import { expect } from '@playwright/test';
import { bookingButton, test } from './fixtures';

const services = [
  {
    name: 'Standard Cleaning',
    navName: 'Standard Cleaning',
    heading: /Standard House Cleaning/i,
    path: '/services/standard-cleaning',
  },
  {
    name: 'Deep Cleaning',
    navName: 'Deep Cleaning',
    heading: /Deep House Cleaning/i,
    path: '/services/deep-cleaning',
  },
  {
    name: 'Recurring Cleaning',
    navName: 'Recurring Cleaning',
    heading: /Recurring House Cleaning/i,
    path: '/services/recurring-cleaning',
  },
  {
    name: 'Move-In & Move-Out Cleaning',
    navName: 'Move-In & Move-Out',
    heading: /Move-In & Move-Out Cleaning/i,
    path: '/services/move-in-move-out-cleaning',
  },
  {
    name: 'Specialty Cleaning & Add-Ons',
    navName: 'Specialty & Add-Ons',
    heading: /Specialty Cleaning and Add-Ons/i,
    path: '/services/specialty-cleaning-add-ons',
  },
] as const;

test('renders the complete prerendered route set with unique cleaning metadata', async ({ page, request }) => {
  const paths = [
    '/',
    ...services.map(service => service.path),
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ];
  const titles = new Set<string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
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
});

test('exposes an accessible Services dropdown on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop dropdown behavior.');
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Contact', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'About', exact: true })).toBeVisible();

  const toggle = nav.getByRole('button', { name: /Services/i });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.focus();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  for (const item of services) {
    await expect(nav.getByRole('link', { name: item.navName, exact: true })).toBeVisible();
  }
  await nav.getByRole('link', { name: 'Recurring Cleaning', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/recurring-cleaning$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Recurring Cleaning');
});

test('provides the same five services in the mobile menu', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile navigation behavior.');
  await page.goto('/');
  const header = page.getByRole('banner');
  await header.getByRole('button', { name: 'Open menu' }).click();
  const nav = header.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeVisible();

  const servicesToggle = nav.getByRole('button', { name: /Services/i });
  await servicesToggle.click();
  await expect(servicesToggle).toHaveAttribute('aria-expanded', 'true');
  for (const item of services) {
    await expect(nav.getByRole('link', { name: item.navName, exact: true })).toBeVisible();
  }

  await nav.getByRole('link', { name: 'Move-In & Move-Out', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/move-in-move-out-cleaning$/);
  await expect(nav).toBeHidden();
});

test('presents all five services from the homepage and preselects their pages', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /Cleaning for the way you live/i });
  for (const item of services) {
    const card = section.getByRole('article').filter({ hasText: item.name });
    await expect(card).toBeVisible();
    await expect(card.getByRole('link', { name: /Learn More/i })).toHaveAttribute(
      'href',
      item.path
    );
  }

  await expect(page.getByRole('region', { name: /Premier Finish Standard/i }))
    .toContainText(/consistent|care|communication|respect/i);
  await expect(page.getByRole('region', { name: /From Request to Refresh/i })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(/customer review|5-star|years of experience/i);
});

test('supports service FAQs and booking calls to action', async ({ page }) => {
  for (const item of services) {
    await page.goto(item.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.heading);
    const faq = page.getByRole('region', { name: 'Frequently Asked Questions' });
    const first = faq.getByRole('button').first();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('main').getByRole('link', { name: bookingButton }).first())
      .toBeVisible();
  }
});

test('uses Montgomery County business details and booking-request legal language', async ({ page }) => {
  await page.goto('/contact');
  const main = page.getByRole('main');
  await expect(main).toContainText('Montgomery County, MD');
  await expect(main).toContainText('(240) 555-0142');
  await expect(main).toContainText('support@premierfinishcleaning.com');
  await expect(main).toContainText(/Monday-Saturday|Mon-Sat/i);
  for (const community of ['Bethesda', 'Rockville', 'Silver Spring', 'Gaithersburg', 'Germantown']) {
    await expect(main).toContainText(community);
  }

  for (const path of ['/privacy', '/terms']) {
    await page.goto(path);
    await expect(page.getByRole('main')).toContainText('EGS Cleaning LLC');
    await expect(page.getByRole('main')).toContainText(/booking request|cleaning inquiry/i);
  }
  await page.goto('/terms');
  await expect(page.getByRole('main')).toContainText(/does not confirm|confirm.*availability/i);
});

test('renders the approved footer identity and generic social destinations', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Premier Finish Cleaning');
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
    await expect(page).toHaveURL(/\/contact#estimate-contact$/);
    await expect(page.getByText(/JavaScript disabled.*email us/i)).toBeVisible();
    await expect(page.getByRole('contentinfo').locator(
      'a[href="mailto:support@premierfinishcleaning.com"]'
    )).toBeVisible();
  });
});
