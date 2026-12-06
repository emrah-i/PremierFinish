import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures';

const dismissedKey = 'premier-finish-cleaning.first-clean-offer-dismissed';
const shownKey = 'premier-finish-cleaning.first-clean-offer-shown';

async function scrollToHeroBoundary(page: Page, offset: number) {
  await page.evaluate(offset => {
    const hero = document.querySelector('main > .hero')!.getBoundingClientRect();
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    window.scrollTo(0, Math.ceil(window.scrollY + hero.bottom - header.bottom) + offset);
  }, offset);
}

test('opens both footer offers and dismisses them with focus restored', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  const discount = footer.getByRole('button', { name: 'Claim Offer' });
  const referral = footer.getByRole('button', { name: 'Refer a Friend' });
  await expect(footer.getByRole('paragraph').and(footer.getByText('Give $25, Get $25', { exact: true }))).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(discount).toHaveCSS('background-color', 'rgb(96, 181, 245)');
  await expect(referral).toHaveCSS('background-color', 'rgb(96, 181, 245)');

  await discount.click();
  const couponDialog = page.getByRole('dialog', { name: 'Unlock Your Discount' });
  const closeOffer = couponDialog.getByRole('button', { name: 'Close offer' });
  await expect(couponDialog).toHaveCSS('animation-name', 'modal-enter');
  await couponDialog.evaluate(dialog => Promise.all(dialog.getAnimations().map(animation => animation.finished)));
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
  const discountFormBox = (await couponDialog.locator('.offer-form').boundingBox())!;
  const discountDismissBox = (await declineDiscount.boundingBox())!;
  expect(discountCtaBox.width).toBeCloseTo(discountFormBox.width, 1);
  await expect(discountCta).toHaveCSS('justify-content', 'center');
  const discountActionGap = discountDismissBox.y - discountCtaBox.y - discountCtaBox.height;
  expect(discountActionGap).toBeCloseTo(isMobile ? 4 : 6, 3);
  await expect.poll(() => discountUnderline.evaluate(element => getComputedStyle(element, '::after').width))
    .toBe('0px');
  await declineDiscount.hover();
  await expect.poll(() => discountUnderline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
  expect(await discountUnderline.evaluate(element => getComputedStyle(element, '::after').backgroundColor))
    .toContain(await discount.evaluate(element => getComputedStyle(element).backgroundColor));
  await declineDiscount.click();
  await expect(couponDialog).toHaveCount(0);
  await expect(discount).toBeFocused();

  await referral.click();
  const referralDialog = page.getByRole('dialog', { name: 'Share Your Referral Link' });
  await expect(referralDialog).toHaveCSS('animation-name', 'modal-enter');
  await referralDialog.evaluate(dialog => Promise.all(dialog.getAnimations().map(animation => animation.finished)));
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
  await expect.poll(() => referralUnderline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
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
  await expect(imageDialog).toHaveCSS('animation-name', 'modal-enter');
  await expect(closeImage).toHaveCSS('border-top-width', '0px');
  await expect(closeImage).toHaveCSS('transition-duration', '0.125s');
  const closing = await imageDialog.evaluate((dialog: HTMLDialogElement) => {
    dialog.querySelector<HTMLButtonElement>('.dialog-close')!.click();
    return { open: dialog.open, animation: getComputedStyle(dialog).animationName };
  });
  expect(closing).toEqual({ open: true, animation: 'modal-fade-out' });
  await expect(imageDialog).not.toHaveAttribute('open');
  await expect(enlarge).toBeFocused();

  await enlarge.press('Enter');
  await expect(imageDialog).toHaveAttribute('open');
  await page.mouse.click(2, 2);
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
    await expect(discount.locator('.offer-dialog-summary')).toBeHidden();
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
    await expect(referral.locator('.offer-dialog-summary')).toBeHidden();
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

test.describe('automatic first-clean offer', () => {
  test.use({ autoOffer: true });

  test('opens after scrolling beyond a hero and remembers it', async ({ page, browserName }) => {
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: 'Unlock Your Discount' });
    const focusTarget = page.getByRole('link', { name: 'Explore Services' });
    await focusTarget.focus();
    await expect(dialog).toHaveCount(0);

    await scrollToHeroBoundary(page, -40);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(dialog).toHaveCount(0);
    await scrollToHeroBoundary(page, 20);
    await expect(dialog).toBeVisible();
    const fullName = dialog.getByLabel('Full Name');
    const close = dialog.getByRole('button', { name: 'Close offer' });
    await expect(fullName).toBeFocused();
    await expect(close).not.toBeFocused();
    await expect(dialog).toHaveCSS('animation-name', 'none');
    await expect.poll(() => page.evaluate(key => sessionStorage.getItem(key), shownKey)).toBe('true');
    // WebKit's default Tab navigation skips buttons without full keyboard access.
    if (browserName === 'webkit') await close.focus();
    else await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(focusTarget).toBeFocused();
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), dismissedKey)).toBe('true');

    await page.reload();
    await scrollToHeroBoundary(page, 20);
    await expect(dialog).toHaveCount(0);
  });

  test('auto-opens on community and service heroes but not pages without a hero', async ({ page }) => {
    for (const path of ['/service-areas/bethesda', '/services/standard-cleaning']) {
      await page.goto(path);
      await scrollToHeroBoundary(page, 20);
      await expect(page.getByRole('dialog', { name: 'Unlock Your Discount' })).toBeVisible();
      await page.evaluate(key => sessionStorage.removeItem(key), shownKey);
    }

    await page.evaluate(([dismissed, shown]) => {
      localStorage.removeItem(dismissed);
      sessionStorage.removeItem(shown);
    }, [dismissedKey, shownKey]);
    await page.goto('/contact');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('waits for the next downward scroll when a gallery modal is open', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Enlarge / }).first().evaluate((button: HTMLButtonElement) => button.click());
    const gallery = page.locator('.gallery-image-dialog[open]');
    await expect(gallery).toBeVisible();
    const offer = page.getByRole('dialog', { name: 'Unlock Your Discount' });
    await scrollToHeroBoundary(page, 20);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(offer).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(gallery).toHaveCount(0);
    await expect(offer).toHaveCount(0);
    await scrollToHeroBoundary(page, 60);
    await expect(offer).toBeVisible();
  });
});

test('keeps offer actions fluid and removes the summary at the narrow breakpoint', async ({ page }) => {
  for (const width of [800, 780, 760, 740, 737, 736, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('button', { name: 'Refer a Friend' }).click();
    const dialog = page.getByRole('dialog', { name: 'Share Your Referral Link' });
    const summary = dialog.locator('.offer-dialog-summary');
    if (width > 736) await expect(summary).toBeVisible();
    else await expect(summary).toBeHidden();

    const contentBox = (await dialog.locator('.offer-dialog-content').boundingBox())!;
    const actionBox = (await dialog.getByRole('link', { name: 'Get My Referral Link' }).boundingBox())!;
    const titleBox = (await dialog.getByRole('heading', { name: 'Share Your Referral Link' }).boundingBox())!;
    const closeBox = (await dialog.getByRole('button', { name: 'Close offer' }).boundingBox())!;
    expect(actionBox.x).toBeGreaterThanOrEqual(contentBox.x - 1);
    expect(actionBox.x + actionBox.width).toBeLessThanOrEqual(contentBox.x + contentBox.width + 1);
    expect(Math.abs(titleBox.y + titleBox.height / 2 - closeBox.y - closeBox.height / 2)).toBeLessThan(1);
    expect(await dialog.getByRole('heading', { name: 'Share Your Referral Link' }).evaluate(element =>
      parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(22.4);
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    if (width > 736) {
      const details = summary.locator('.offer-dialog-details');
      expect(await details.evaluate(element => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(14);
      await expect(details).toHaveCSS('overflow-wrap', 'normal');
    }
    if (width <= 736) expect(contentBox.width).toBeCloseTo((await dialog.boundingBox())!.width, 1);
    await page.keyboard.press('Escape');

    await page.getByRole('contentinfo').getByRole('button', { name: 'Claim Offer' }).click();
    const discount = page.getByRole('dialog', { name: 'Unlock Your Discount' });
    const discountTitleBox = (await discount.getByRole('heading', { name: 'Unlock Your Discount' }).boundingBox())!;
    const discountCloseBox = (await discount.getByRole('button', { name: 'Close offer' }).boundingBox())!;
    expect(Math.abs(discountTitleBox.y + discountTitleBox.height / 2
      - discountCloseBox.y - discountCloseBox.height / 2)).toBeLessThan(1);
    expect(await discount.getByRole('heading', { name: 'Unlock Your Discount' }).evaluate(element =>
      parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(22.4);
    expect(await discount.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    if (width > 736) await expect(discount.locator('.offer-dialog-summary')).toBeVisible();
    else await expect(discount.locator('.offer-dialog-summary')).toBeHidden();
    await page.keyboard.press('Escape');
  }
});

test.describe('successful first-clean offer', () => {
  test.use({ autoOffer: true });

  test('accepts a preview request, suppresses future prompts, and sends no email', async ({ page }) => {
    await page.goto('/contact');
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), dismissedKey)).toBeNull();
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
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), dismissedKey)).toBe('true');
  });
});
