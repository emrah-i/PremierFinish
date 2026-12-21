import { expect } from '@playwright/test';
import { industryRoutes } from '../../src/shared/industry-routes';
import {
  customer,
  expectInvalid,
  fillRequest,
  formattedPhone,
  service,
  submitEstimate,
  submitMessage,
  submitToPreview,
  test,
  watchSubmissions,
} from './fixtures';

test('uses the same field order, placeholders, and focus ring across customer forms', async ({ page }) => {
  for (const [path, selector, labels] of [
    ['/contact', '#contact-form', ['Full Name', 'Company (optional)', 'ZIP Code', 'Email Address', 'Phone Number', 'Property Type', 'Cleaning Service', 'Message']],
    ['/services/deep-cleaning', '#bottom-estimate-form', ['Full Name', 'Company (optional)', 'ZIP Code', 'Email Address', 'Phone Number', 'Property Type', 'Cleaning Service']],
  ] as const) {
    await page.goto(path);
    const form = page.locator(selector);
    await expect(form.locator('.dialog-field > label')).toHaveText(labels);
    await form.getByLabel(labels[0], { exact: true }).focus();
    for (const label of labels.slice(1)) {
      await page.keyboard.press('Tab');
      await expect(form.getByLabel(label, { exact: true })).toBeFocused();
    }
    for (const [label, placeholder] of [
      ['Full Name', 'Jane Smith'],
      ['Company (optional)', path === '/contact' ? 'e.g., Oakridge Co.' : 'e.g., Oakridge Realty'],
      ['Email Address', 'jane@example.com'],
      ['Phone Number', '(301) 555-0142'],
      ['ZIP Code', '20852'],
    ] as const) {
      await expect(form.getByLabel(label, { exact: true })).toHaveAttribute('placeholder', placeholder);
    }
    await expect(service(form).locator('option').first()).toHaveText('Select Service');
    const property = form.getByLabel('Property Type', { exact: true });
    await expect(property).toHaveAttribute('required');
    await expect(property.locator('option')).toHaveText(['Select Property Type', ...industryRoutes.map(item => item.label), 'Other Property Type']);
    await service(form).selectOption('vacation-rental');
    await expect(form.getByLabel('Company (optional)')).toHaveAttribute('placeholder', 'e.g., Pinecrest Stays');
    await page.evaluate(() => localStorage.removeItem('premier-finish-cleaning.form-draft'));
    await form.getByLabel('Email Address', { exact: true }).focus();
    await expect(form.getByLabel('Email Address', { exact: true })).toHaveCSS('outline-width', '3px');
    await expect(form.getByLabel('Email Address', { exact: true })).toHaveCSS('outline-color', 'rgb(96, 181, 245)');
  }
});

test('uses the full panel width for estimate instructions', async ({ page, isMobile }) => {
  await page.goto('/');
  const panels = ['.estimate-form-panel', ...isMobile ? [] : ['.hero-estimate']];
  for (const selector of panels) {
    const { text, fields } = await page.locator(selector).evaluate(panel => {
      const text = panel.querySelector('.hero-estimate-intro, .section-head p')!.getBoundingClientRect();
      const fields = panel.querySelector('.dialog-fields')!.getBoundingClientRect();
      return { text: { left: text.left, right: text.right }, fields: { left: fields.left, right: fields.right } };
    });
    expect(text.left).toBeCloseTo(fields.left, 0);
    expect(text.right).toBeCloseTo(fields.right, 0);
  }
});

test('validates and submits the homepage hero estimate request', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The full hero form is desktop-only.');
  const posts = watchSubmissions(page);
  await page.goto('/');
  const hero = page.locator('#hero-estimate-form');
  await expect(page.locator('#hero-estimate-title')).toHaveText('Tell Us About Your Cleaning Needs');
  await submitEstimate(hero).click();

  await expect(hero.getByLabel('Full Name')).toBeFocused();
  await expectInvalid(hero.getByLabel('Full Name'), /Enter your name/i);
  await expectInvalid(hero.getByLabel('Phone Number'), /valid phone/i);
  await expectInvalid(service(hero), /Select a cleaning service/i);
  await expectInvalid(hero.getByLabel('Property Type'), /Select a property type/i);
  const layout = await hero.evaluate(form => {
    const panel = form.closest('.hero-estimate')!;
    const copy = panel.parentElement!.querySelector('.hero-copy')!;
    const before = panel.getBoundingClientRect();
    const extraCopy = document.createElement('p');
    extraCopy.textContent = 'More information about the cleaning visit. '.repeat(50);
    copy.appendChild(extraCopy);
    const after = panel.getBoundingClientRect();
    const grownCopy = copy.getBoundingClientRect();
    extraCopy.remove();
    return {
      formHeightUnchanged: Math.abs(after.height - before.height) < 1,
      formCentered: Math.abs((after.top + after.bottom) - (grownCopy.top + grownCopy.bottom)) < 2,
    };
  });
  expect(layout).toEqual({ formHeightUnchanged: true, formCentered: true });
  expect(posts).toHaveLength(0);

  await fillRequest(hero);
  await expect(hero.getByRole('link', { name: 'book online' })).toHaveCount(0);
  await expect(hero.getByLabel('Phone Number')).toHaveValue(formattedPhone);
  const payload = await submitToPreview(page, submitEstimate(hero));
  expect(payload).toMatchObject({
    ...customer,
    organization: '',
    description: '',
    phone: formattedPhone,
    source: 'hero',
    formId: 'hero-estimate-form',
  });
  expect(posts).toHaveLength(1);
  await expect(page.getByRole('status')).toContainText('Preview Estimate Request Accepted');
});

test('submits a Contact message with its own disclosure and confirmation', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('#contact-form');
  await submitMessage(form).click();
  await expectInvalid(form.getByLabel('Full Name'), /Enter your name/i);
  if (page.viewportSize()!.width >= 781) {
    const details = (await page.locator('.contact-details').boundingBox())!;
    const panel = (await page.locator('.contact-panel').boundingBox())!;
    expect(panel.height).toBeCloseTo(details.height, 0);
  }
  await fillRequest(form, {
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
  }, true);

  const payload = await submitToPreview(page, submitMessage(form));
  expect(payload).toMatchObject({
    category: 'move',
    description: 'Please contact me about a move-out cleaning date.',
    source: 'contact',
    formId: 'contact-form',
    disclosureVersion: 'contact-message-intake-v2',
  });
  await expect(page.getByRole('status')).toContainText('Preview Message Accepted');
});

test('prefills each service page form with its cleaning category', async ({ page, isMobile }) => {
  const routes = [
    ['/services/standard-cleaning', 'standard'],
    ['/services/deep-cleaning', 'deep'],
    ['/services/recurring-cleaning', 'recurring'],
    ['/services/airbnb-vacation-rental-cleaning', 'vacation-rental'],
    ['/services/move-in-move-out-cleaning', 'move'],
    ['/services/specialty-cleaning', 'specialty'],
  ] as const;

  for (const [path, category] of routes) {
    await page.goto(path);
    const form = page.locator(isMobile ? '#bottom-estimate-form' : '#hero-estimate-form');
    await expect(service(form)).toHaveValue(category);
  }
});

test('opens the booking page from the remaining page and footer actions', async ({ page }) => {
  for (const [path, selector] of [
    ['/', '#home-hero .booking-action'],
    ['/', '#standard .booking-action'],
    ['/', '.site-footer .booking-action'],
    ['/about', 'main .booking-action'],
    ['/services/deep-cleaning', '#service-details .booking-action'],
  ]) {
    await page.goto(path);
    const booking = page.locator(selector).first();
    await expect(booking).toHaveAttribute('href', '/book-a-cleaning');
    await booking.click();
    await expect(page).toHaveURL(/\/book-a-cleaning$/);
    await expect(page.getByRole('heading', { name: 'Book a Cleaning', level: 1 })).toBeVisible();
    await expect(page.locator('#estimate-modal-form')).toHaveCount(0);
  }
});

test('keeps lower-page estimate submissions separate from scheduling', async ({ page }) => {
  await page.goto('/services/deep-cleaning');
  await expect(page.locator('#estimate-section-title')).toHaveText('Tell Us About Your Cleaning Needs');
  const form = page.locator('#bottom-estimate-form');
  await expect(form).toContainText(/follow up about your estimate/i);
  await fillRequest(form, { category: 'deep' });
  expect(await submitToPreview(page, submitEstimate(form))).toMatchObject({
    category: 'deep',
    source: 'inline',
    formId: 'bottom-estimate-form',
    disclosureVersion: 'estimate-intake-v2',
  });
  await expect(page.getByRole('status')).toContainText(/Preview Estimate Request Accepted/i);
});

test('submits a commercial estimate through the existing request form', async ({ page }) => {
  await page.goto('/industries/offices-professional-spaces');
  await page.getByRole('link', { name: 'Request a FREE Estimate' }).click();
  const form = page.getByRole('form', { name: 'Estimate request', exact: true });
  await expect(form.getByLabel('Property Type')).toHaveValue('offices-professional-spaces');
  await expect(form.getByRole('link', { name: 'book online' })).toHaveCount(0);
  const organization = form.getByLabel('Company (optional)', { exact: true });
  await expect(organization).not.toHaveAttribute('required');
  await expect(organization).toHaveAttribute('placeholder', 'e.g., Cedar Lane Group');
  await organization.fill('Oakview Property Management');
  await fillRequest(form, { category: 'recurring' });
  await expect(organization).toHaveAttribute('placeholder', 'e.g., Cedar Lane Group');
  const payload = await submitToPreview(page, form.getByRole('button', { name: 'Request a FREE Estimate' }));
  expect(payload.organization).toBe('Oakview Property Management');
  expect(payload.propertyType).toBe('offices-professional-spaces');
  await expect(page.getByRole('heading', { name: 'Preview Estimate Request Accepted' })).toBeVisible();
});

test('restores an edited property type and clears it after a successful request', async ({ page }) => {
  await page.goto('/industries/car-dealerships');
  const property = page.locator('#bottom-estimate-form').getByLabel('Property Type');
  await expect(property).toHaveValue('car-dealerships');
  await property.selectOption('other');
  await expect(property).toHaveValue('other');

  await page.goto('/contact');
  const form = page.locator('#contact-form');
  await expect(form.getByLabel('Property Type')).toHaveValue('other');
  await fillRequest(form, {}, true);
  expect(await submitToPreview(page, submitMessage(form))).toMatchObject({ propertyType: 'other' });

  await page.goto('/contact');
  await expect(form.getByLabel('Property Type')).toHaveValue('');
  await expect(form.getByLabel('Full Name')).toHaveValue(customer.name);
});
