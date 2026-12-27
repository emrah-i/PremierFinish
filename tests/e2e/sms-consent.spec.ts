import { expect, type Page } from '@playwright/test';
import { expectInvalid, test } from './fixtures';

const box = (page: Page) => page.getByRole('checkbox', { name: /I agree to receive SMS messages from Premier Finish Cleaning/ });
const save = (page: Page) => page.getByRole('button', { name: 'Yes, Sign Me Up!' });

async function fill(page: Page) {
  const form = page.getByRole('form', { name: 'Text message preferences' });
  await form.getByLabel('First Name').fill('Test');
  await form.getByLabel('Last Name').fill('Customer');
  await form.getByLabel('Email Address').fill('customer@example.invalid');
  await form.getByLabel('Mobile Phone Number').fill('2405550142');
}

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('premier-finish-cleaning.sms-consent') ?? 'null'));

test('shows every SMS disclosure beside an unchecked, optional box', async ({ page }) => {
  await page.goto('/sms-consent');
  await expect(box(page)).not.toBeChecked();
  await expect(box(page)).not.toHaveAttribute('required');
  const choice = page.locator('.sms-consent-choice');
  for (const text of ['appointment confirmations, reminders, service updates, payment reminders, and customer support', 'Message frequency varies.',
    'Message and data rates may apply.', 'Reply STOP to opt out or HELP for assistance.', 'not a condition of purchase']) {
    await expect(choice).toContainText(text);
  }
  await expect(choice.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy');
  await expect(choice.getByRole('link', { name: 'Terms and Conditions' })).toHaveAttribute('href', '/terms-and-conditions');
  await expect(page.getByRole('main')).toContainText('EGS Cleaning LLC');
  await expect(page.locator('.first-clean-pill')).toHaveCount(0);
});

test('saves an opt-in in the browser with the keyboard and sends nothing', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', request => { if (request.method() === 'POST') posts.push(request.url()); });
  await page.goto('/sms-consent');
  await fill(page);
  await box(page).focus();
  await page.keyboard.press('Space');
  await expect(box(page)).toBeChecked();
  await save(page).click();
  await expect(page.getByRole('heading', { name: 'You’re Signed Up for Texts' })).toBeFocused();
  expect(await saved(page)).toMatchObject({
    status: 'opted_in', phone: '+12405550142', firstName: 'Test', lastName: 'Customer', email: 'customer@example.invalid',
    source: 'web:/sms-consent', consentVersion: 'sms-consent-v1', privacyVersion: '2026-12-27', termsVersion: '2026-12-27',
    consentText: expect.stringContaining('Reply STOP to opt out'), recordedAt: expect.stringMatching(/Z$/),
  });
  expect(posts).toEqual([]);
});

test('saves without consent and explains how to request service', async ({ page }) => {
  await page.goto('/sms-consent');
  await fill(page);
  await save(page).click();
  await expect(page.getByRole('heading', { name: 'You’re Not Signed Up for Texts' })).toBeFocused();
  expect(await saved(page)).toMatchObject({ status: 'not_opted_in' });
  await expect(page.getByRole('main').getByRole('link', { name: 'Contact Us' })).toHaveAttribute('href', '/contact');
  await page.getByRole('link', { name: 'return to the form' }).click();
  await expect(save(page)).toBeEnabled();
  await expect(box(page)).not.toBeChecked();
});

test('guides invalid entries and never claims success when saving fails', async ({ page }) => {
  await page.goto('/sms-consent');
  await save(page).click();
  await expect(page.getByLabel('First Name')).toBeFocused();
  await expectInvalid(page.getByLabel('First Name'), /first name/);
  await expectInvalid(page.getByLabel('Mobile Phone Number'), /mobile number/);
  await fill(page);
  await box(page).check();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  await save(page).click();
  await expect(page.getByRole('alert')).toContainText('blocked saving');
  await expect(page.getByRole('heading', { name: /Signed Up/ })).toHaveCount(0);
  await expect(box(page)).toBeChecked();
});

test('opens a policy without checking the box and redirects the old addresses', async ({ page }) => {
  await page.goto('/sms-consent');
  await page.locator('.sms-consent-choice').getByRole('link', { name: 'Terms and Conditions' }).click();
  await expect(page).toHaveURL(/\/terms-and-conditions$/);
  await expect(page.getByRole('main')).toContainText('Carriers are not liable for any delayed or undelivered messages');
  await page.goBack();
  await expect(box(page)).not.toBeChecked();
  await page.goto('/privacy');
  await expect(page).toHaveURL(/\/privacy-policy$/);
  await expect(page.getByRole('main')).toContainText('No mobile information, SMS opt-in data, or consent will be shared with third parties or affiliates');
  await page.goto('/terms');
  await expect(page).toHaveURL(/\/terms-and-conditions$/);
});
