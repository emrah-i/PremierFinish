import { expect } from '@playwright/test';
import { test } from './fixtures';

test('opens both footer offers and dismisses them with focus restored', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  const discount = footer.getByRole('button', { name: 'Claim Offer' });
  const referral = footer.getByRole('button', { name: 'Refer a Friend' });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(discount).toHaveCSS('background-color', 'rgb(96, 181, 245)');
  await expect(referral).toHaveCSS('background-color', 'rgb(96, 181, 245)');

  await discount.click();
  const couponDialog = page.getByRole('dialog', { name: 'Unlock Your Discount' });
  const closeOffer = couponDialog.getByRole('button', { name: 'Close offer' });
  await expect(closeOffer).toBeFocused();
  await expect(closeOffer).toHaveCSS('border-top-width', '0px');
  await expect(closeOffer).toHaveCSS('transition-duration', '0.125s');
  await closeOffer.hover();
  await expect(closeOffer).toHaveCSS('background-color', 'rgb(226, 232, 240)');
  await expect(couponDialog.locator('.offer-dialog-content')).toHaveCSS('background-color', 'rgb(243, 249, 254)');
  if (!isMobile) {
    const dialogBox = await couponDialog.boundingBox();
    const summaryBox = await couponDialog.locator('.offer-dialog-summary').boundingBox();
    const contentBox = await couponDialog.locator('.offer-dialog-content').boundingBox();
    expect(dialogBox?.width).toBe(960);
    expect(summaryBox?.width).toBeGreaterThan(400);
    expect(contentBox?.width).toBeGreaterThan(summaryBox?.width ?? 0);
    await expect(couponDialog.locator('.offer-dialog-headline')).toHaveCSS('white-space', 'nowrap');
    await expect(couponDialog.locator('.dialog-head h2')).toHaveCSS('white-space', 'nowrap');
  }
  await expect(couponDialog.locator('.offer-form .dialog-field > label')).toHaveText([
    'Full Name', 'Email Address', 'Phone Number', 'ZIP Code', 'Cleaning Service',
  ]);
  for (const [label, placeholder] of [
    ['Full Name', 'Jane Smith'],
    ['Email Address', 'jane@example.com'],
    ['Phone Number', '(614) 555-0142'],
    ['ZIP Code', '20852'],
  ] as const) {
    await expect(couponDialog.getByLabel(label)).toHaveAttribute('placeholder', placeholder);
  }
  await expect(couponDialog.getByLabel('Phone Number')).toHaveAttribute('required');
  await expect(couponDialog.getByLabel('Cleaning Service')).toHaveAttribute('required');
  await expect(couponDialog.getByLabel('Cleaning Service').locator('option').first()).toHaveText('Select Service');
  await couponDialog.getByLabel('Full Name').focus();
  await expect(couponDialog.getByLabel('Full Name')).toHaveCSS('outline-width', '3px');
  await expect(couponDialog.getByLabel('Full Name')).toHaveCSS('outline-color', 'rgb(96, 181, 245)');
  const discountCta = couponDialog.getByRole('button', { name: 'Email My 10% Off Code' });
  const declineDiscount = couponDialog.getByRole('button', { name: "I Don't Want 10% Off" });
  const discountUnderline = declineDiscount.locator('.animated-underline');
  await expect(declineDiscount).toHaveCSS('color', 'rgb(18, 51, 84)');
  await expect(declineDiscount).toHaveCSS('border-top-width', '0px');
  await expect.poll(async () => {
    const content = (await couponDialog.locator('.offer-dialog-content').boundingBox())!;
    const dismiss = (await declineDiscount.boundingBox())!;
    return Math.abs(dismiss.x + dismiss.width / 2 - (content.x + content.width / 2));
  }).toBeLessThan(1);
  const discountCtaBox = (await discountCta.boundingBox())!;
  const discountDismissBox = (await declineDiscount.boundingBox())!;
  const discountActionGap = discountDismissBox.y - discountCtaBox.y - discountCtaBox.height;
  expect(discountActionGap).toBeCloseTo(isMobile ? 0 : 4, 3);
  await expect.poll(() => discountUnderline.evaluate(element => getComputedStyle(element, '::after').transform))
    .toBe('matrix(0, 0, 0, 1, 0, 0)');
  await declineDiscount.hover();
  await expect.poll(() => discountUnderline.evaluate(element => getComputedStyle(element, '::after').transform))
    .toBe('matrix(1, 0, 0, 1, 0, 0)');
  expect(await discountUnderline.evaluate(element => getComputedStyle(element, '::after').backgroundColor))
    .toContain(await discount.evaluate(element => getComputedStyle(element).backgroundColor));
  await declineDiscount.click();
  await expect(couponDialog).toHaveCount(0);
  await expect(discount).toBeFocused();

  await referral.click();
  const referralDialog = page.getByRole('dialog', { name: 'Share Your Referral Link' });
  await expect(referralDialog).toContainText('Give $25, Get $25');
  await expect(referralDialog).toContainText('friend');
  await expect(referralDialog.locator('.offer-dialog-content')).toHaveCSS('background-color', 'rgb(243, 249, 254)');
  await expect(referralDialog.getByRole('link', { name: 'Get My Referral Link' })).toHaveAttribute('href', '/my-bookings');
  const declineReferral = referralDialog.getByRole('button', { name: "I Don't Want $25 Off" });
  const referralUnderline = declineReferral.locator('.animated-underline');
  await expect(declineReferral).toHaveCSS('color', 'rgb(18, 51, 84)');
  await expect(declineReferral).toHaveCSS('border-top-width', '0px');
  await expect.poll(async () => {
    const content = (await referralDialog.locator('.offer-dialog-content').boundingBox())!;
    const dismiss = (await declineReferral.boundingBox())!;
    return Math.abs(dismiss.x + dismiss.width / 2 - (content.x + content.width / 2));
  }).toBeLessThan(1);
  const referralCtaBox = (await referralDialog.getByRole('link', { name: 'Get My Referral Link' }).boundingBox())!;
  const referralDismissBox = (await declineReferral.boundingBox())!;
  const referralActionGap = referralDismissBox.y - referralCtaBox.y - referralCtaBox.height;
  expect(referralActionGap).toBeCloseTo(discountActionGap, 3);
  await declineReferral.hover();
  await expect.poll(() => referralUnderline.evaluate(element => getComputedStyle(element, '::after').transform))
    .toBe('matrix(1, 0, 0, 1, 0, 0)');
  expect(await referralUnderline.evaluate(element => getComputedStyle(element, '::after').backgroundColor))
    .toContain(await referral.evaluate(element => getComputedStyle(element).backgroundColor));
  await declineReferral.click();
  await expect(referralDialog).toHaveCount(0);
  await expect(referral).toBeFocused();

  const enlarge = page.getByRole('button', { name: /^Enlarge / }).first();
  await enlarge.focus();
  await enlarge.press('Enter');
  const imageDialog = page.locator('.gallery-image-dialog');
  const closeImage = imageDialog.getByRole('button', { name: 'Close image' });
  await expect(closeImage).toHaveCSS('border-top-width', '0px');
  await expect(closeImage).toHaveCSS('transition-duration', '0.125s');
  await closeImage.click();
  await expect(imageDialog).not.toHaveAttribute('open');
  await expect(enlarge).toBeFocused();
});

test('keeps every modal accessible on short phone viewports', async ({ page }) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 667 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const footer = page.getByRole('contentinfo');

    await footer.getByRole('button', { name: 'Claim Offer' }).click();
    const discount = page.getByRole('dialog', { name: 'Unlock Your Discount' });
    await expect(discount.locator('.offer-dialog-headline')).toHaveCSS('white-space', 'normal');
    await expect(discount.locator('.dialog-head h2')).toHaveCSS('white-space', 'normal');
    expect(await discount.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const discountBox = (await discount.boundingBox())!;
    expect(discountBox.x).toBeGreaterThanOrEqual(0);
    expect(discountBox.y).toBeGreaterThanOrEqual(0);
    expect(discountBox.x + discountBox.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(discountBox.y + discountBox.height).toBeLessThanOrEqual(viewport.height + 1);
    await expect(discount.locator('.offer-form .dialog-field')).toHaveCount(5);
    const submit = discount.getByRole('button', { name: 'Email My 10% Off Code' });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport();
    const dismissDiscount = discount.getByRole('button', { name: "I Don't Want 10% Off" });
    await dismissDiscount.scrollIntoViewIfNeeded();
    await expect(dismissDiscount).toBeInViewport();
    await page.keyboard.press('Escape');

    await footer.getByRole('button', { name: 'Refer a Friend' }).click();
    const referral = page.getByRole('dialog', { name: 'Share Your Referral Link' });
    await expect(referral.locator('.offer-dialog-headline')).toHaveCSS('white-space', 'normal');
    await expect(referral.locator('.dialog-head h2')).toHaveCSS('white-space', 'normal');
    expect(await referral.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const referralAction = referral.getByRole('link', { name: 'Get My Referral Link' });
    await referralAction.scrollIntoViewIfNeeded();
    await expect(referralAction).toBeInViewport();
    await page.keyboard.press('Escape');

    const enlarge = page.getByRole('button', { name: /^Enlarge / }).first();
    await enlarge.scrollIntoViewIfNeeded();
    await enlarge.click();
    const gallery = page.locator('.gallery-image-dialog');
    const galleryBox = (await gallery.boundingBox())!;
    expect(galleryBox.x).toBeGreaterThanOrEqual(0);
    expect(galleryBox.y).toBeGreaterThanOrEqual(0);
    expect(galleryBox.x + galleryBox.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(galleryBox.y + galleryBox.height).toBeLessThanOrEqual(viewport.height + 1);
    await expect(gallery.getByRole('button', { name: 'Close image' })).toBeInViewport();
    await gallery.getByRole('button', { name: 'Close image' }).click();
  }
});

test('accepts a first-clean request in preview without sending an email', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Claim Offer' }).click();
  const dialog = page.getByRole('dialog', { name: 'Unlock Your Discount' });
  await dialog.getByLabel('Full Name').fill('Test Customer');
  await dialog.getByLabel('Email Address').fill('customer@example.invalid');
  await dialog.getByLabel('Phone Number').fill('2405550142');
  await expect(dialog.getByLabel('Phone Number')).toHaveValue('+1 (240) 555-0142');
  await dialog.getByLabel('ZIP Code').fill('20852');
  await dialog.getByLabel('Cleaning Service').selectOption('standard');
  await expect(dialog.locator('[data-test-verified]')).toHaveCount(1);
  const response = page.waitForResponse(result => result.url().endsWith('/api/first-clean-offer'));
  await dialog.getByRole('button', { name: 'Email My 10% Off Code' }).click();
  expect(await (await response).json()).toEqual({ accepted: true, preview: true });
  const receipt = dialog.getByRole('status');
  await expect(receipt).toHaveText('Preview request accepted. No email was sent.');
  await expect(receipt).toBeFocused();
});
