import { expect } from '@playwright/test';
import { bookingButton, test } from './fixtures';

const routes = [
  '/',
  '/services/standard-cleaning',
  '/services/deep-cleaning',
  '/services/recurring-cleaning',
  '/services/airbnb-vacation-rental-cleaning',
  '/services/move-in-move-out-cleaning',
  '/services/specialty-cleaning',
  '/about',
  '/contact',
  '/book-a-cleaning',
  '/my-bookings',
  '/service-areas/silver-spring',
  '/privacy',
  '/terms',
];

test('has no horizontal overflow from 320 through 1440 pixels', async ({ page }) => {
  test.setTimeout(75_000);
  for (const width of [320, 390, 768, 860, 861, 1100, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes) {
      await page.goto(path);
      await expect(page.getByRole('main')).toBeVisible();
      expect(
        await page.evaluate(() =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
        ),
        `${path} at ${width}px`,
      ).toBeLessThanOrEqual(1);
      const heroLocation = page.locator('.hero-title-location');
      if (await heroLocation.count()) {
        expect(await heroLocation.evaluate(element => {
          const location = element.getBoundingClientRect();
          const city = element.querySelector('.hero-city')!.getBoundingClientRect();
          return Math.abs(location.height - city.height);
        }), `${path} location at ${width}px`).toBeLessThan(1);
      }
      for (const image of await page.getByRole('main').getByRole('img').and(page.locator('img')).all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((node: HTMLImageElement) =>
          node.complete ? node.naturalWidth : 0
        )).toBeGreaterThan(0);
      }
    }
  }
});

test('combines service copy and audience beside related services', async ({ page }) => {
  for (const [width, stacked, audienceColumns] of [
    [390, true, 1], [700, true, 1], [701, true, 2], [1024, true, 2],
    [1279, true, 2], [1280, false, 2], [1440, false, 2],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/services/standard-cleaning');
    const section = page.locator('.service-purpose');
    const main = (await section.locator('.service-introduction-main').boundingBox())!;
    const copy = (await section.locator('.service-purpose-copy').boundingBox())!;
    const audience = (await section.locator('.service-audience').boundingBox())!;
    const related = (await section.locator('.service-related').boundingBox())!;
    const paragraphs = await section.locator('.service-purpose-copy > p').evaluateAll(elements =>
      elements.map(element => ({ paragraph: element.getBoundingClientRect().width, parent: element.parentElement!.getBoundingClientRect().width })));
    expect(paragraphs.every(({ paragraph, parent }) => Math.abs(paragraph - parent) < 1)).toBe(true);
    expect(audience.y).toBeGreaterThan(copy.y + copy.height);
    expect(Math.abs(audience.x - main.x)).toBeLessThan(1);
    expect(Math.abs(audience.width - main.width)).toBeLessThan(1);
    if (stacked) {
      expect(related.y).toBeGreaterThan(main.y + main.height);
      expect(Math.abs(related.x - main.x)).toBeLessThan(1);
      expect(Math.abs(related.width - main.width)).toBeLessThan(1);
    } else {
      expect(Math.abs(related.y - main.y)).toBeLessThan(2);
      expect(related.x).toBeGreaterThan(main.x + main.width);
      expect(Math.abs(main.width - related.width)).toBeLessThan(1);
      expect(Math.abs(main.height - related.height)).toBeLessThan(1);
      expect(Math.abs(audience.y + audience.height - (related.y + related.height))).toBeLessThan(1);
    }
    expect(await section.locator('.service-audience ul').evaluate(element =>
      getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(audienceColumns);
    for (const row of await section.locator('.service-related-row').all()) {
      const rowBox = (await row.boundingBox())!;
      const linkBox = (await row.getByRole('link').boundingBox())!;
      const textBox = (await row.locator(':scope > div').boundingBox())!;
      if (await row.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length === 1)) {
        expect(Math.abs(linkBox.x - rowBox.x)).toBeLessThan(1);
        expect(linkBox.y).toBeGreaterThan(textBox.y + textBox.height);
      } else {
        expect(Math.abs(rowBox.x + rowBox.width - (linkBox.x + linkBox.width))).toBeLessThan(1);
        expect(Math.abs(linkBox.y - textBox.y)).toBeLessThan(1);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('keeps related-service links beside questions until the panel narrows', async ({ page }) => {
  const servicePaths = routes.filter(path => path.startsWith('/services/'));

  for (const width of [390, 550, 560, 700, 1024, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of servicePaths) {
      await page.goto(path);
      const panel = page.locator('.service-related');
      const panelContentWidth = await panel.evaluate(element => {
        const style = getComputedStyle(element);
        return element.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      });
      for (const row of await panel.locator('.service-related-row').all()) {
        const rowBox = (await row.boundingBox())!;
        const textBox = (await row.locator(':scope > div').boundingBox())!;
        const linkBox = (await row.getByRole('link').boundingBox())!;
        const columns = await row.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
        if (panelContentWidth <= 480) {
          expect(columns, `${path} at ${width}px`).toBe(1);
          expect(Math.abs(linkBox.x - rowBox.x)).toBeLessThan(1);
          expect(linkBox.y).toBeGreaterThan(textBox.y + textBox.height);
        } else {
          expect(columns, `${path} at ${width}px`).toBe(2);
          expect(Math.abs(rowBox.x + rowBox.width - (linkBox.x + linkBox.width))).toBeLessThan(1);
          expect(Math.abs(linkBox.y - textBox.y)).toBeLessThan(1);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  }
});

test('keeps tablet and desktop service introduction headings on one line', async ({ page }) => {
  const servicePaths = routes.filter(path => path.startsWith('/services/'));

  for (const width of [390, 700]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/services/airbnb-vacation-rental-cleaning');
    await expect(page.locator('#service-purpose-title')).toHaveCSS('white-space', 'normal');
    await expect(page.locator('.service-audience h3')).toHaveCSS('font-size', '20.8px');
    await expect(page.locator('.service-related h3')).toHaveCSS('font-size', '20.8px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }

  for (const width of [701, 768, 1024, 1279, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of servicePaths) {
      await page.goto(path);
      const heading = page.locator('#service-purpose-title');
      await expect(heading).toHaveCSS('white-space', 'nowrap');
      expect(await heading.evaluate(element => element.scrollWidth <= element.clientWidth + 1), `${path} at ${width}px`).toBe(true);
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  const sizes: number[] = [];
  for (const path of servicePaths) {
    await page.goto(path);
    sizes.push(await page.locator('#service-purpose-title').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize)));
  }
  expect(sizes[1]).toBeGreaterThan(sizes[0]);
  expect(sizes[0]).toBeGreaterThan(sizes[3]);
  expect(sizes[0]).toBe(sizes[2]);
  expect(sizes[0]).toBe(sizes[5]);
  expect(sizes[3]).toBe(sizes[4]);
});

test('evenly fills the desktop related-services panel', async ({ page }) => {
  const servicePaths = routes.filter(path => path.startsWith('/services/'));

  await page.setViewportSize({ width: 1279, height: 900 });
  await page.goto('/services/standard-cleaning');
  await expect(page.locator('.service-related')).toHaveCSS('display', 'block');
  await expect(page.locator('.service-related-list')).toHaveCSS('display', 'block');
  await expect(page.locator('.service-related-row').last()).toHaveCSS('padding-bottom', '0px');

  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of servicePaths) {
      await page.goto(path);
      const panel = page.locator('.service-related');
      const list = panel.locator('.service-related-list');
      const rows = list.locator('.service-related-row');
      await expect(panel).toHaveCSS('display', 'grid');
      await expect(list).toHaveCSS('display', 'grid');
      await expect(rows.last()).toHaveCSS('padding-bottom', '18px');
      expect(await panel.evaluate(element => {
        const panelStyle = getComputedStyle(element);
        const lastRowStyle = getComputedStyle(element.querySelector('.service-related-row:last-child')!);
        return Math.abs(Number.parseFloat(panelStyle.paddingTop) - Number.parseFloat(panelStyle.paddingBottom) - Number.parseFloat(lastRowStyle.paddingBottom));
      }), `${path} at ${width}px`).toBeLessThanOrEqual(1);
      const heights = await rows.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height));
      expect(Math.max(...heights) - Math.min(...heights), `${path} at ${width}px`).toBeLessThanOrEqual(1);
      expect(await panel.evaluate(element => {
        const panelBox = element.getBoundingClientRect();
        const listBox = element.querySelector('.service-related-list')!.getBoundingClientRect();
        return Math.abs(panelBox.bottom - Number.parseFloat(getComputedStyle(element).paddingBottom) - listBox.bottom);
      }), `${path} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('centers desktop navigation and switches to the mobile menu below 1280 pixels', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const header = page.getByRole('banner');
  for (const width of [320, 860, 1279]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.getByRole('button', { name: 'Open menu' })).toBeVisible();
    await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
  }
  const bookAction = header.locator('.mobile-booking-action');
  for (const width of [320, 599, 768, 1024, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.locator('.call-fab')).toBeVisible();
  }
  await expect(bookAction).toHaveAttribute('href', '/book-a-cleaning');
  await expect(bookAction.locator('svg[data-icon="calendar-check"]')).toHaveCount(1);
  for (const width of [600, 860, 1279]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(bookAction).toBeVisible();
    const actions = (await header.locator('.mobile-header-actions').boundingBox())!;
    const logo = (await header.locator('.wordmark').boundingBox())!;
    const menu = (await header.getByRole('button', { name: 'Open menu' }).boundingBox())!;
    expect(logo.width).toBeGreaterThanOrEqual(140);
    expect(logo.width).toBeLessThanOrEqual(174);
    const logoGap = actions.x - (logo.x + logo.width);
    const menuGap = menu.x - (actions.x + actions.width);
    expect(logoGap).toBeGreaterThan(0);
    expect(menuGap).toBeGreaterThan(0);
    expect(Math.abs(logoGap - menuGap)).toBeLessThan(1);
  }
  await page.setViewportSize({ width: 599, height: 800 });
  await expect(bookAction).toBeHidden();
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.getByRole('button', { name: 'Open menu' })).toBeHidden();
    const nav = header.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav).toBeVisible();
    const menu = (await nav.boundingBox())!;
    const action = (await header.locator('.header-booking-action').boundingBox())!;
    const logo = (await header.locator('.wordmark').boundingBox())!;
    expect(Math.abs(menu.x + menu.width / 2 - width / 2)).toBeLessThan(1);
    expect(logo.x + logo.width).toBeLessThan(menu.x);
    expect(menu.x + menu.width).toBeLessThan(action.x);
    await expect(nav.locator('.nav-booking-text')).toHaveCSS('color', 'rgb(96, 181, 245)');
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await header.getByRole('button', { name: 'Open menu' }).click();
  const mobileNav = header.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(mobileNav.locator('.nav-booking-text'))
    .toHaveCSS('color', 'rgb(96, 181, 245)');
  await expect(mobileNav.locator(':scope > .button')).toHaveCount(0);
});

test('wraps the six homepage services into clean responsive rows', async ({ page }) => {
  for (const [width, columns] of [[1440, 3], [900, 2], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const layout = await page.locator('.home-services .service-grid').evaluate(grid => {
      const cards = Array.from(grid.querySelectorAll<HTMLElement>('.service-card'));
      const boxes = cards.map(card => card.getBoundingClientRect());
      const rows = new Map<number, DOMRect[]>();
      for (const box of boxes) {
        const key = Math.round(box.top);
        rows.set(key, [...(rows.get(key) ?? []), box]);
      }
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        rows: rows.size,
        rowHeightsAligned: [...rows.values()].every(row => Math.max(...row.map(box => box.height)) - Math.min(...row.map(box => box.height)) < 1),
        actionsBottomAligned: cards.every((card, index) => {
          const action = card.querySelector<HTMLElement>('.service-actions')!.getBoundingClientRect();
          return Math.abs(boxes[index].bottom - action.bottom - 20) < 1;
        }),
      };
    });
    expect(layout).toEqual({ columns, rows: 6 / columns, rowHeightsAligned: true, actionsBottomAligned: true });
  }
});

test('keeps the footer copyright row compact and visually centered', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.locator('.site-footer').evaluate(footer => {
      const footerStyle = getComputedStyle(footer);
      const bottomStyle = getComputedStyle(footer.querySelector('.footer-bottom')!);
      return {
        footerBottom: footerStyle.paddingBottom,
        rowTop: bottomStyle.paddingTop,
        rowBottom: bottomStyle.paddingBottom,
      };
    })).toEqual({ footerBottom: '0px', rowTop: '18px', rowBottom: '14px' });
  }
});

test('reflows footer groups around offers without displacing copyright', async ({ page }) => {
  for (const width of [900, 1099]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const boxes = await page.locator('.site-footer').evaluate(footer => {
      const box = (selector: string) => {
        const bounds = footer.querySelector(selector)!.getBoundingClientRect();
        return { top: Math.round(bounds.top), bottom: Math.round(bounds.bottom) };
      };
      return {
        brand: box('.footer-brand'),
        offers: box('.footer-offers'),
        explore: box('.footer-explore'),
        services: box('.footer-services'),
        contact: box('.footer-contact'),
        copyright: box('.footer-bottom'),
      };
    });
    expect(boxes.offers.top).toBe(boxes.brand.top);
    expect(boxes.explore.top).toBe(boxes.services.top);
    expect(boxes.services.top).toBe(boxes.contact.top);
    expect(boxes.explore.top).toBeGreaterThan(boxes.brand.bottom);
    expect(boxes.copyright.top).toBeGreaterThan(boxes.contact.bottom);
  }

  await page.setViewportSize({ width: 836, height: 900 });
  await page.goto('/');
  const tabletFooter = await page.locator('.site-footer').evaluate(footer => {
    const brand = footer.querySelector('.footer-brand')!.getBoundingClientRect();
    const offers = footer.querySelector('.footer-offers')!.getBoundingClientRect();
    const items = Array.from(footer.querySelectorAll<HTMLElement>('.footer-offer > p, .footer-offer > .button'));
    return {
      widthDelta: Math.abs(brand.width - offers.width),
      overflow: items.some(item => item.scrollWidth > item.clientWidth),
    };
  });
  expect(tabletFooter.widthDelta).toBeLessThan(1);
  expect(tabletFooter.overflow).toBe(false);

  for (const width of [620, 700, 800, 835]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const boxes = await page.locator('.site-footer').evaluate(footer => {
      const box = (selector: string) => {
        const bounds = footer.querySelector(selector)!.getBoundingClientRect();
        return { top: Math.round(bounds.top), bottom: Math.round(bounds.bottom) };
      };
      return {
        brand: box('.footer-brand'),
        offers: box('.footer-offers'),
        explore: box('.footer-explore'),
        services: box('.footer-services'),
        contact: box('.footer-contact'),
        copyright: box('.footer-bottom'),
      };
    });
    expect(boxes.explore.top).toBeGreaterThan(boxes.brand.bottom);
    expect(boxes.explore.top).toBe(boxes.services.top);
    expect(boxes.contact.top).toBeGreaterThan(boxes.explore.bottom);
    expect(boxes.contact.top).toBe(boxes.offers.top);
    expect(boxes.copyright.top).toBeGreaterThan(Math.max(boxes.contact.bottom, boxes.offers.bottom));
    await expect(page.locator('.footer-offer > p').first()).toHaveCSS('white-space', 'nowrap');
    await expect(page.locator('.footer-offer > .button').first()).toHaveCSS('white-space', 'nowrap');
    expect(await page.locator('.footer-offer').first().evaluate(offer => {
      const button = offer.querySelector('.button')!.getBoundingClientRect();
      return button.width < offer.getBoundingClientRect().width;
    })).toBe(true);
    expect(await page.locator('.footer-offer > .button').evaluateAll(buttons =>
      new Set(buttons.map(button => Math.round(button.getBoundingClientRect().width))).size
    )).toBe(1);
    expect(await page.locator('.footer-offers').evaluate(element => element.scrollWidth - element.clientWidth))
      .toBeLessThanOrEqual(1);
  }

  for (const width of [320, 390, 600]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const phoneOrder = await page.locator('.site-footer').evaluate(footer => {
      const top = (selector: string) => Math.round(footer.querySelector(selector)!.getBoundingClientRect().top);
      return [top('.footer-brand'), top('.footer-explore'), top('.footer-services'), top('.footer-contact'), top('.footer-offers'), top('.footer-bottom')];
    });
    expect(phoneOrder).toEqual([...phoneOrder].sort((a, b) => a - b));
  }
});

test('keeps rectangular action padding and chevrons visually centered', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const actions = [
    page.locator('#home-hero .button').first(),
    page.locator('.home-services .service-actions .button').first(),
    page.locator('#estimate-section button[type="submit"]'),
    page.locator('.footer-offer > .button').first(),
  ];

  for (const action of actions) {
    const geometry = await action.evaluate(element => {
      const style = getComputedStyle(element);
      const button = element.getBoundingClientRect();
      const chevron = element.querySelector<SVGElement>('svg[data-icon="chevron-right"]')!;
      const icon = chevron.getBoundingClientRect();
      return {
        left: Number.parseFloat(style.paddingLeft),
        right: Number.parseFloat(style.paddingRight),
        iconDisplay: getComputedStyle(chevron).display,
        iconPaddingBottom: Number.parseFloat(getComputedStyle(chevron).paddingBottom),
        centerDelta: Math.abs(icon.top + icon.height / 2 - (button.top + button.height / 2)),
        stroke: chevron.getAttribute('stroke-width'),
      };
    });
    expect(geometry.left).toBeGreaterThanOrEqual(14);
    expect(geometry.right).toBeGreaterThanOrEqual(10);
    expect(geometry.iconDisplay).toBe('block');
    expect(geometry.iconPaddingBottom).toBe(1.25);
    expect(geometry.centerDelta).toBeLessThanOrEqual(1);
    expect(geometry.stroke).toBe('3.2');
  }
});

test('uses consistent navigation and footer underline geometry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const navBooking = page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Book a Cleaning', exact: true });
  const navUnderline = navBooking.locator('.animated-underline');
  expect(await navUnderline.evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return {
      color: underline.backgroundColor,
      height: underline.height,
      width: underline.width,
      duration: underline.transitionDuration,
      property: underline.transitionProperty,
    };
  })).toEqual({
    color: 'rgb(96, 181, 245)',
    height: '2px',
    width: '0px',
    duration: '0.125s',
    property: 'width',
  });
  await navBooking.hover();
  await expect.poll(() => navUnderline.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);

  const footerLinks = page.getByRole('contentinfo').locator('.footer-explore a, .footer-services a').first();
  expect(await footerLinks.evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return {
      color: underline.backgroundColor,
      height: underline.height,
      width: underline.width,
      duration: underline.transitionDuration,
      property: underline.transitionProperty,
    };
  })).toEqual({
    color: 'rgb(96, 181, 245)', height: '2px', width: '0px',
    duration: '0.125s', property: 'width',
  });
  await footerLinks.hover();
  await expect.poll(() => footerLinks.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
  expect(await page.locator('.footer-explore ul, .footer-services ul').evaluateAll(lists => lists.map(list => {
    const underlines = [...list.querySelectorAll<HTMLElement>('.animated-underline')].map(element => {
      const style = getComputedStyle(element, '::after');
      return element.getBoundingClientRect().top + parseFloat(style.top);
    });
    return underlines.slice(1).every((top, index) =>
      Math.abs(top - underlines[index] - Math.round(top - underlines[index])) < .01);
  }))).toEqual([true, true]);

  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole('button', { name: 'Open menu' }).click();
  const mobileBooking = page.getByRole('navigation', { name: 'Mobile navigation' }).locator('.nav-booking-text');
  expect(await mobileBooking.locator('span').evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return {
      height: underline.height,
      width: underline.width,
      duration: underline.transitionDuration,
    };
  })).toEqual({ height: '2px', width: '0px', duration: '0.125s' });
  await page.getByRole('button', { name: 'Close menu' }).click();

  const narrowFooterLink = page.getByRole('contentinfo').getByRole('link', { name: 'Airbnb & Vacation Rentals' });
  expect(await narrowFooterLink.evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
  })).toBe(1);
  const naturalUnderline = page.locator('#services .natural-underline');
  expect(await naturalUnderline.evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return { height: underline.height, mask: underline.maskImage };
  })).toEqual({ height: '11px', mask: expect.stringContaining('data:image/svg+xml') });

  await page.goto('/privacy');
  const legalLink = page.getByRole('main').getByRole('link', { name: 'support@premierfinishcleaning.com' });
  expect(await legalLink.evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return {
      color: underline.backgroundColor,
      gap: Math.round((parseFloat(underline.top) - element.getBoundingClientRect().height) * 100) / 100,
      height: underline.height,
      transform: underline.transform,
    };
  })).toEqual({ color: 'rgb(96, 181, 245)', gap: 3, height: '2px', transform: 'matrix(1, 0, 0, 1, 0, 0)' });
});

test('uses the full hero width below 1100px and keeps the desktop layout aligned', async ({ page }) => {
  for (const width of [1024, 1100, 1200, 1201, 1280, 1440, 1500, 1600, 1601]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const hero = page.locator('#home-hero');
    const copy = (await hero.locator('.hero-copy').boundingBox())!;
    if (width < 1100) {
      const actions = (await hero.locator('.hero-cta-buttons').boundingBox())!;
      const title = (await hero.locator('.hero-title-subject').boundingBox())!;
      expect(actions.width).toBeLessThanOrEqual(560);
      expect(actions.x).toBeCloseTo(title.x, 0);
    } else {
      expect(copy.width / width).toBeGreaterThanOrEqual(.46);
      expect(copy.width / width).toBeLessThanOrEqual(width < 1280 ? .68 : .6);
    }
    const location = (await hero.locator('.hero-title-location').boundingBox())!;
    const subject = (await hero.locator('.hero-title-subject').boundingBox())!;
    const city = (await hero.locator('.hero-city').boundingBox())!;
    const textLayout = await hero.evaluate(element => {
      const metrics = (selector: string) => {
        const target = element.querySelector(selector)!;
        const range = document.createRange();
        range.selectNodeContents(target);
        const rects = [...range.getClientRects()];
        return {
          lines: new Set(rects.map(rect => Math.round(rect.top))).size,
          right: Math.max(...rects.map(rect => rect.right)),
        };
      };
      return {
        eyebrow: metrics('.hero-eyebrow'),
        subject: metrics('.hero-title-subject'),
        location: metrics('.hero-title-location'),
        intro: metrics('.hero-copy > p:not(.hero-eyebrow)'),
      };
    });
    expect(textLayout.subject.lines, `${width}px subject stays on the first line`).toBe(1);
    if (width < 1280) {
      expect(textLayout.eyebrow.lines, `${width}px eyebrow is hidden`).toBe(0);
    } else {
      expect(textLayout.eyebrow.lines, `${width}px eyebrow stays on one line`).toBe(1);
      expect(textLayout.eyebrow.right, `${width}px eyebrow ends within the first heading line`)
        .toBeLessThanOrEqual(textLayout.subject.right + 1);
    }
    expect(textLayout.intro.right, `${width}px intro ends within the first heading line`)
      .toBeLessThanOrEqual(textLayout.subject.right + 1);
    expect(location.y, `${width}px location starts on the second line`).toBeGreaterThanOrEqual(subject.y + subject.height - 1);
    if (width >= 1024) expect(Math.abs(location.height - city.height), `${width}px location stays on one line`).toBeLessThan(1);
    if (width >= 1100) {
      const form = (await hero.locator('.hero-estimate').boundingBox())!;
      expect(form.x - Math.max(textLayout.subject.right, textLayout.location.right), `${width}px title-to-form gap`)
        .toBeGreaterThanOrEqual(width <= 1600 ? 40 : 39);
    }
    expect(await hero.locator('.hero-city').evaluate(element => {
      const underline = getComputedStyle(element, '::after');
      return { height: underline.height, mask: underline.maskImage };
    })).toEqual({ height: '11px', mask: expect.stringContaining('data:image/svg+xml') });
    const trustGrid = hero.locator('.hero-trust-points');
    await expect(trustGrid).toHaveCSS('row-gap', '16px');
    await expect(trustGrid).toHaveCSS('column-gap', '32px');
    await expect(trustGrid).toHaveCSS('text-align', 'left');
    const trustBox = (await trustGrid.boundingBox())!;
    const actionBox = (await hero.locator('.hero-cta-buttons').boundingBox())!;
    expect(Math.abs(trustBox.x - actionBox.x), `${width}px trust points align with actions`).toBeLessThan(1);
    expect(await trustGrid.locator('li').evaluateAll(items => items.every(item => getComputedStyle(item).justifySelf === 'start'))).toBe(true);
    expect(await trustGrid.locator('li').evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth + 1))).toBe(true);
    expect(await trustGrid.locator('li').evaluateAll(items => items.every(item => {
      const icon = item.querySelector('svg')!.getBoundingClientRect();
      const label = item.querySelector('span')!.getBoundingClientRect();
      return Math.abs(icon.top + icon.height / 2 - (label.top + label.height / 2)) < 1;
    })), `${width}px trust icons and labels are vertically centered`).toBe(true);
    if (width >= 1280) {
      for (const item of await trustGrid.locator('li').all()) {
        await expect(item).toHaveCSS('white-space', 'nowrap');
        expect(await item.evaluate(element => element.getBoundingClientRect().height)).toBeLessThanOrEqual(24);
      }
    }
    const standards = page.locator('.standards-layout');
    const standardsVisual = standards.locator('.standards-visual');
    const standardsSparkles = standards.locator(':scope > .section-sparkle');
    const standardsCopy = (await standards.locator(':scope > div').nth(1).boundingBox())!;
    await expect(standardsSparkles).toHaveCount(3);
    expect(await standardsSparkles.evaluateAll(items => items.map(item => getComputedStyle(item).display)))
      .toEqual(Array(3).fill(width <= 1200 ? 'block' : 'none'));
    if (width <= 1200) {
      await expect(standardsVisual).toBeHidden();
      await expect(standardsSparkles.first()).toHaveCSS('background-image', /sparkle\.png/);
      const standardsBox = (await standards.boundingBox())!;
      const middleSparkle = (await standardsSparkles.nth(1).boundingBox())!;
      expect(middleSparkle.x, `${width}px middle standards sparkle stays in the navy gutter`)
        .toBeGreaterThanOrEqual(standardsBox.x + standardsBox.width - 1);
      expect(standardsCopy.width, `${width}px standards copy uses the freed width`).toBeCloseTo(standardsBox.width, 0);
    } else {
      const visual = (await standardsVisual.boundingBox())!;
      expect(Math.abs(visual.height - standardsCopy.height), `${width}px standards columns align`).toBeLessThan(1);
      await expect(standards.locator('img')).toHaveCSS('object-fit', 'cover');
      expect(await standards.locator('#why-title').evaluate(heading => {
        const range = document.createRange();
        range.selectNodeContents(heading);
        return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
      }), `${width}px standards heading stays on one line beside the image`).toBe(1);
    }
  }

  await page.setViewportSize({ width: 1099, height: 900 });
  await page.goto('/services/recurring-cleaning');
  const serviceHero = page.locator('.service-page-hero');
  const serviceActions = (await serviceHero.locator('.hero-cta-buttons').boundingBox())!;
  const serviceTitle = (await serviceHero.locator('.hero-title-subject').boundingBox())!;
  expect(serviceActions.x).toBeCloseTo(serviceTitle.x, 0);
  expect(serviceActions.width).toBeLessThanOrEqual(560);

  for (const width of [1100, 1200, 1201, 1279, 1280, 1500, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/services/recurring-cleaning');
    const hero = page.locator('.service-page-hero');
    const detailSparkles = page.locator('.service-page-details .section-sparkle');
    await expect(detailSparkles).toHaveCount(3);
    expect(await detailSparkles.evaluateAll(items => items.map(item => getComputedStyle(item).display)))
      .toEqual(Array(3).fill(width <= 1200 ? 'block' : 'none'));
    if (width <= 1200) {
      const detailsBox = (await page.locator('.service-page-details > .shell').boundingBox())!;
      const middleSparkle = (await detailSparkles.nth(1).boundingBox())!;
      expect(middleSparkle.x, `${width}px middle service sparkle stays in the navy gutter`)
        .toBeGreaterThanOrEqual(detailsBox.x + detailsBox.width - 1);
    }
    const clearance = await hero.evaluate(element => {
      const form = element.querySelector('.hero-estimate')!.getBoundingClientRect();
      const heading = element.querySelector('h1')!;
      const lines = ['.hero-title-subject', '.hero-title-location'].map(selector => {
        const range = document.createRange();
        range.selectNodeContents(element.querySelector(selector)!);
        return Math.max(...[...range.getClientRects()].map(rect => rect.right));
      });
      return {
        formVisible: form.width > 0,
        gap: form.left - Math.max(...lines),
        fontSize: Number.parseFloat(getComputedStyle(heading).fontSize),
      };
    });
    expect(clearance.formVisible, `${width}px service hero form visibility`).toBe(width >= 1280);
    if (width >= 1280) {
      expect(clearance.gap, `${width}px service title-to-form gap`).toBeGreaterThanOrEqual(32);
    }
    expect(clearance.fontSize, `${width}px service hero font`).toBeLessThanOrEqual(62.56);
  }

  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await expect(page.locator('.standards-visual')).toBeHidden();
  expect(await page.locator('.standards-grid').evaluate(grid =>
    getComputedStyle(grid).gridTemplateColumns.split(' ').length
  )).toBe(1);
});

test('keeps the standards sparkle clear of the heading on narrow screens', async ({ page }) => {
  for (const width of [320, 390, 620, 899]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const positions = await page.locator('.standards-layout').evaluate(element => {
      const heading = element.querySelector('#why-title')!;
      const range = document.createRange();
      range.selectNodeContents(heading);
      const sparkle = element.querySelector('.section-sparkle-top')!.getBoundingClientRect();
      return {
        sparkleRight: sparkle.right,
        viewportRight: document.documentElement.clientWidth,
        overlaps: [...range.getClientRects()].some(line => !(
          sparkle.right <= line.left || sparkle.left >= line.right ||
          sparkle.bottom <= line.top || sparkle.top >= line.bottom
        )),
      };
    });
    expect(positions.sparkleRight, `${width}px sparkle reaches the right edge`).toBeCloseTo(positions.viewportRight, 0);
    expect(positions.overlaps, `${width}px sparkle clears the heading`).toBe(false);
  }
});

test('sizes service hero titles and summaries across responsive breakpoints', async ({ page }) => {
  const servicePaths = [
    '/services/standard-cleaning',
    '/services/deep-cleaning',
    '/services/recurring-cleaning',
    '/services/airbnb-vacation-rental-cleaning',
    '/services/move-in-move-out-cleaning',
    '/services/specialty-cleaning',
  ];
  const viewports = [390, 700, 900, 1099, 1100, 1200, 1279, 1280, 1440, 1600]
    .map(width => ({ width, height: 900 }));
  viewports.push(...[1099, 1100, 1279, 1280].map(width => ({ width, height: 1200 })));
  for (const { width, height } of viewports) {
    await page.setViewportSize({ width, height });
    for (const path of servicePaths) {
      await page.goto(path);
      const hero = page.locator('.service-page-hero');
      const eyebrow = hero.locator('.hero-eyebrow');
      if (width >= 1280) {
        await expect(eyebrow).toBeVisible();
        await expect(eyebrow).toHaveText('Residential cleaning across Montgomery County');
      } else {
        await expect(eyebrow).toBeHidden();
      }
      const layout = await hero.evaluate(hero => {
        const copy = hero.querySelector<HTMLElement>('.hero-copy')!;
        const summary = hero.querySelector<HTMLElement>('.service-hero-summary')!;
        const heading = hero.querySelector('h1')!;
        const copyStyle = getComputedStyle(copy);
        const contentWidth = copy.getBoundingClientRect().width
          - Number.parseFloat(copyStyle.paddingLeft)
          - Number.parseFloat(copyStyle.paddingRight);
        const textRight = (element: Element) => {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          const rights: number[] = [];
          while (walker.nextNode()) {
            if (!walker.currentNode.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(walker.currentNode);
            rights.push(...[...range.getClientRects()].map(rect => rect.right));
          }
          return Math.max(...rights);
        };
        const actions = hero.querySelector('.hero-cta-buttons')!.getBoundingClientRect();
        const buttons = [...hero.querySelectorAll('.hero-cta-buttons .button')].map(button => button.getBoundingClientRect());
        const trust = hero.querySelector('.hero-trust-points')!;
        const trustBox = trust.getBoundingClientRect();
        const columns = getComputedStyle(trust).gridTemplateColumns.split(' ').map(parseFloat);
        const eyebrow = hero.querySelector('.hero-eyebrow')!.getBoundingClientRect();
        const form = hero.querySelector('.hero-estimate')!;
        return {
          heroHeight: hero.getBoundingClientRect().height,
          heroMinHeight: parseFloat(getComputedStyle(hero).minHeight),
          contentWidth,
          actionsWidth: actions.width,
          equalButtons: buttons.length === 2 && Math.abs(buttons[0].width - buttons[1].width) < 1,
          trustWidth: trustBox.width,
          trustAligned: Math.abs(actions.left - trustBox.left) < 1 &&
            Math.abs(heading.getBoundingClientRect().left - trustBox.left) < 1,
          equalTrustColumns: columns.length === 2 && Math.abs(columns[0] - columns[1]) < 1,
          eyebrowAboveHeading: eyebrow.bottom < heading.getBoundingClientRect().top,
          eyebrowFormOffset: Math.abs(eyebrow.top - form.getBoundingClientRect().top),
          titleFormGap: form.getBoundingClientRect().left - textRight(heading),
          formWidth: form.getBoundingClientRect().width,
          bottomFormWidth: document.querySelector('.estimate-form-panel')!.getBoundingClientRect().width,
          fontSize: Number.parseFloat(getComputedStyle(heading).fontSize),
          formVisible: getComputedStyle(form).display !== 'none',
          noOverflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
          summaryEndsWithinHeading: textRight(summary) <= textRight(heading) + 1,
          summaryRatio: summary.getBoundingClientRect().width / contentWidth,
        };
      });
      expect(layout.formVisible, `${path} form at ${width}px`).toBe(width >= 1280);
      expect(layout.noOverflow, `${path} viewport at ${width}px`).toBe(true);
      expect(layout.summaryEndsWithinHeading, `${path} summary at ${width}px`).toBe(true);
      expect(layout.summaryRatio, `${path} summary width at ${width}px`).toBeLessThanOrEqual(.751);
      if (width >= 1280) {
        expect(layout.eyebrowAboveHeading).toBe(true);
        expect(layout.eyebrowFormOffset, `${path} eyebrow and form at ${width}×${height}`).toBeLessThanOrEqual(1);
        expect(layout.titleFormGap, `${path} title clearance at ${width}px`).toBeGreaterThanOrEqual(31);
        expect(layout.formWidth, `${path} hero form width at ${width}px`).toBeCloseTo(layout.bottomFormWidth, 1);
        expect(layout.formWidth, `${path} shared form width at ${width}px`).toBeCloseTo(Math.min(580, width * .37), 1);
      }
      if (width >= 800 && width < 1280) {
        expect(layout.heroMinHeight, `${path} hero minimum at ${width}×${height}`).toBeCloseTo(Math.max(620, width * .52), 0);
        expect(layout.heroHeight, `${path} hero at ${width}×${height}`).toBeLessThanOrEqual(860);
        expect(layout.actionsWidth).toBeCloseTo(560, 0);
        expect(layout.equalButtons).toBe(true);
        expect(layout.trustWidth).toBeCloseTo(layout.actionsWidth, 0);
        expect(layout.trustAligned).toBe(true);
        expect(layout.equalTrustColumns).toBe(true);
        if (width >= 1100) expect(layout.contentWidth).toBeCloseTo(800, 0);
      }
      if (width >= 701 && width <= 1099) {
        const expected = Math.min(62.4, Math.max(52, width * .0565));
        expect(layout.fontSize, `${path} heading size at ${width}px`).toBeCloseTo(expected, 1);
      }
      if (width >= 1100 && width < 1280 && !path.includes('move-in') && !path.includes('airbnb')) {
        expect(layout.fontSize, `${path} heading size at ${width}px`).toBeCloseTo(width * .044, 1);
      }
    }
  }

  for (const path of ['/services/move-in-move-out-cleaning', '/services/airbnb-vacation-rental-cleaning']) {
    for (const width of [1100, 1200, 1279, 1280, 1440, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const title = await page.locator('#service-page-title').evaluate(heading => {
        const lineCount = (element: Element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
        };
        const subject = heading.querySelector('.hero-title-subject')!;
        const location = heading.querySelector('.hero-title-location')!;
        const city = heading.querySelector('.hero-city')!;
        return {
          fontSize: Number.parseFloat(getComputedStyle(heading).fontSize),
          locationSingleLine: Math.abs(location.getBoundingClientRect().height - city.getBoundingClientRect().height) < 1,
          locationTop: location.getBoundingClientRect().top,
          subjectBottom: subject.getBoundingClientRect().bottom,
          subjectLines: lineCount(subject),
        };
      });
      const expectedFontSize = width < 1280
        ? Math.max(46.4, width * .0365)
        : path.includes('airbnb') ? Math.max(39.2, width * .0305) : width * .033;
      expect(title.fontSize, `${path} font size at ${width}px`).toBeCloseTo(expectedFontSize, 1);
      expect(title.subjectLines, `${path} subject at ${width}px`).toBe(1);
      expect(title.locationSingleLine, `${path} location at ${width}px`).toBe(true);
      expect(title.locationTop, `${path} location row at ${width}px`).toBeGreaterThanOrEqual(title.subjectBottom - 1);
    }
  }
});

test('caps quote-form hero actions and keeps trust columns compact below 1100 pixels', async ({ page }) => {
  for (const path of ['/', '/services/recurring-cleaning']) {
    for (const width of [799, 800, 900, 1024, 1099, 1100, 1101]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const actions = page.locator('.quote-form-hero .hero-cta-buttons');
      const style = await actions.evaluate(element => ({
        maxWidth: getComputedStyle(element).maxWidth,
        fits: element.scrollWidth <= element.clientWidth + 1,
      }));
      const capped = width >= 800 && (path !== '/' || width <= 1100);
      expect(style.maxWidth, `${path} actions at ${width}px`).toBe(capped ? '560px' : '100%');
      expect(style.fits, `${path} action containment at ${width}px`).toBe(true);
      if (width >= 800 && width <= 1100) {
        const box = (await actions.boundingBox())!;
        expect(box.width, `${path} action width at ${width}px`).toBeLessThanOrEqual(560);
        const buttons = await actions.locator('.button').evaluateAll(items => items.map(item => item.getBoundingClientRect()));
        expect(Math.max(...buttons.map(button => button.top)) - Math.min(...buttons.map(button => button.top))).toBeLessThan(1);
        expect(Math.max(...buttons.map(button => button.height)) - Math.min(...buttons.map(button => button.height))).toBeLessThan(1);
      }
      if (width < 1100) {
        const trust = page.locator('.quote-form-hero .hero-trust-points');
        const trustBox = (await trust.boundingBox())!;
        expect(trustBox.width, `${path} trust width at ${width}px`).toBeLessThanOrEqual(560);
        await expect(trust).toHaveCSS('column-gap', '32px');
        if (width >= 799) {
          const items = await trust.locator('li').evaluateAll(elements => elements.slice(0, 2).map(element => element.getBoundingClientRect().x));
          expect(items[1] - items[0], `${path} trust column offset at ${width}px`).toBeCloseTo(296, 0);
        }
      }
    }
  }
});

test('loads two review rows on desktop and three on smaller grids', async ({ page }) => {
  for (const [width, batchSize] of [[540, 3], [541, 6], [940, 6], [941, 8]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const reviews = page.locator('#customer-reviews');
    const cards = reviews.locator('.google-review-card');
    const loadMore = reviews.getByRole('button', { name: 'Load More' });
    await expect(cards, `${width}px initial review batch`).toHaveCount(batchSize);
    await loadMore.click();
    await expect(cards, `${width}px second review batch`).toHaveCount(batchSize * 2);
    await expect(cards.nth(batchSize), `${width}px first newly loaded review`).toBeFocused();
  }
});

test('keeps review actions side by side until the phone breakpoint', async ({ page }) => {
  for (const [width, columns] of [[620, 1], [621, 3], [1100, 3], [1101, 3], [1440, 3]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const actions = page.locator('.google-reviews-platform-actions');
    const layout = await actions.evaluate(element => {
      const buttons = Array.from(element.children, child => (child as HTMLElement).getBoundingClientRect());
      return {
        columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
        equalWidths: new Set(buttons.map(button => Math.round(button.width))).size === 1,
        wraps: Array.from(element.querySelectorAll<HTMLElement>('a')).some(button => button.scrollWidth > button.clientWidth),
      };
    });
    expect(layout, `${width}px review action layout`).toEqual({ columns, equalWidths: true, wraps: false });
  }
});

test('hides the responsive eyebrow and keeps hero title lines contained', async ({ page }) => {
  for (const width of [320, 390, 599, 600, 620, 700, 900, 1099, 1279]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('#home-hero .hero-eyebrow')).toBeHidden();
    const layout = await page.locator('#home-hero').evaluate(hero => {
      const metrics = (selector: string) => {
        const target = hero.querySelector(selector)!;
        const range = document.createRange();
        range.selectNodeContents(target);
        const rects = [...range.getClientRects()];
        return {
          lines: new Set(rects.map(rect => Math.round(rect.top))).size,
          left: Math.min(...rects.map(rect => rect.left)),
          right: Math.max(...rects.map(rect => rect.right)),
          height: target.getBoundingClientRect().height,
        };
      };
      return {
        subject: metrics('.hero-title-subject'),
        location: metrics('.hero-title-location'),
        cityHeight: hero.querySelector('.hero-city')!.getBoundingClientRect().height,
        intro: metrics('.hero-copy > p:not(.hero-eyebrow)'),
        underlineHeight: getComputedStyle(hero.querySelector('.hero-city')!, '::after').height,
        introMaxWidth: Number.parseFloat(getComputedStyle(hero.querySelector('.hero-copy > p:not(.hero-eyebrow)')!).maxWidth),
        copyRight: hero.querySelector('.hero-copy')!.getBoundingClientRect().right,
      };
    });
    expect(layout.subject.lines, `${width}px subject line count`).toBe(1);
    expect(Math.abs(layout.location.height - layout.cityHeight), `${width}px location line height`).toBeLessThan(1);
    expect(layout.location.right, `${width}px location containment`).toBeLessThanOrEqual(layout.copyRight + 1);
    expect(layout.underlineHeight, `${width}px hero underline thickness`).toBe(width < 600 ? '7px' : '11px');
    const target = width <= 620 ? layout.location : layout.subject;
    expect(layout.intro.right, `${width}px intro endpoint`).toBeLessThanOrEqual(target.right + 1);
    expect(layout.introMaxWidth / (target.right - target.left), `${width}px subheader ratio`)
      .toBeCloseTo(.95, 1);
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('#home-hero .hero-eyebrow')).toBeVisible();
});

test('keeps both header rows pinned without a scrollbar, booking banner, or covered anchor targets', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const header = page.getByRole('banner');
  const topStrip = header.locator('.contact-strip');
  for (const width of [320, 390, 599, 600, 860, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const compact = width < 600;
    if (compact) await expect(topStrip.locator('.header-location')).toBeHidden();
    else await expect(topStrip.locator('.header-location')).toBeVisible();
    const visibleItems = compact ? '.header-hours, .header-phone' : '.header-location, .header-hours, .header-phone';
    const iconCenterOffsets = await topStrip.locator(visibleItems).evaluateAll(items =>
      items.map(item => {
        const [icon, text] = Array.from(item.children, child => child.getBoundingClientRect());
        const itemBox = item.getBoundingClientRect();
        return {
          iconText: Math.abs(icon.top + icon.height / 2 - (text.top + text.height / 2)),
          item: Math.abs(itemBox.top + itemBox.height / 2 - (icon.top + icon.height / 2)),
        };
      }),
    );
    expect(iconCenterOffsets).toHaveLength(compact ? 2 : 3);
    expect(iconCenterOffsets.every(offset => offset.iconText <= 1 && offset.item <= 1), `${width}px banner alignment`).toBe(true);
    if (width < 1280) {
      const items = await Promise.all([
        ...(!compact ? [topStrip.locator('.header-location').boundingBox()] : []),
        topStrip.locator('.header-hours').boundingBox(),
        topStrip.locator('.header-phone').boundingBox(),
      ]);
      expect(Math.max(...items.map(item => item!.y)) - Math.min(...items.map(item => item!.y)), `${width}px contact row`).toBeLessThan(1);
      for (let index = 1; index < items.length; index += 1) {
        expect(items[index - 1]!.x + items[index - 1]!.width, `${width}px contact order`).toBeLessThan(items[index]!.x);
      }
    }
    const [inner, hours, phone] = await Promise.all([
      topStrip.locator('.contact-strip-inner').boundingBox(),
      topStrip.locator('.header-hours').boundingBox(),
      topStrip.locator('.header-phone').boundingBox(),
    ]);
    expect(Math.abs(phone!.x + phone!.width - (inner!.x + inner!.width)), `${width}px phone alignment`).toBeLessThan(1);
    if (width >= 1280) expect(Math.abs(hours!.x + hours!.width / 2 - width / 2)).toBeLessThan(1);
  }
  await expect(topStrip.locator('.header-location > svg')).toHaveCSS('padding-bottom', '0.5px');
  await expect(topStrip.locator('.header-hours > svg')).toHaveCSS('padding-bottom', '0.5px');
  for (const width of [320, 600, 1279]) {
    await page.setViewportSize({ width, height: 900 });
    const logo = header.locator('.wordmark img');
    const style = await logo.evaluate(element => {
      const computed = getComputedStyle(element);
      return { width: Number.parseFloat(computed.width), marginLeft: computed.marginLeft, marginRight: computed.marginRight };
    });
    expect(style.width, `${width}px logo width`).toBeGreaterThanOrEqual(158);
    expect(style.width, `${width}px logo width`).toBeLessThanOrEqual(190);
    expect(style.marginLeft).toBe('-8px');
    expect(style.marginRight).toBe('-8px');
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Explore Services', exact: true }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(header.getByRole('navigation', { name: 'Main navigation' })).toBeInViewport();
  await expect(header.locator('.header-booking-action')).toBeInViewport();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Explore Services', exact: true }).click();
    await expect(topStrip).toBeInViewport();
    await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'none');
    await expect(page.locator('.sticky-estimate, #sticky-estimate-form')).toHaveCount(0);
    const target = await page.locator('#services').boundingBox();
    const navRow = await header.locator('.header-inner').boundingBox();
    expect(target!.y).toBeGreaterThan(navRow!.y + navRow!.height);
  }
});

test('stacks the Contact layout on narrow screens and aligns it on desktop', async ({ page }) => {
  for (const width of [320, 390, 780, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/contact');
    const layout = page.locator('.contact-page');
    const panel = layout.locator('.contact-panel');
    const expectedPadding = width === 320 ? { block: '16px', inline: '20px' }
      : width === 1440 ? { block: '24px', inline: '36px' } : undefined;
    if (expectedPadding) {
      await expect(panel).toHaveCSS('padding-top', expectedPadding.block);
      await expect(panel).toHaveCSS('padding-bottom', expectedPadding.block);
      await expect(panel).toHaveCSS('padding-left', expectedPadding.inline);
      await expect(panel).toHaveCSS('padding-right', expectedPadding.inline);
    }
    await expect.poll(() => layout.evaluate((main, width) => {
      const details = main.querySelector('.contact-details')!.getBoundingClientRect();
      const panel = main.querySelector('.contact-panel')!.getBoundingClientRect();
      const stacked = getComputedStyle(main).gridTemplateColumns.split(' ').length === 1;
      const communities = getComputedStyle(main.querySelector('.contact-service-areas ul')!).gridTemplateColumns.split(' ');
      if (communities.length !== 3) return false;
      return width <= 780
        ? stacked && panel.top >= details.bottom
        : !stacked && panel.left >= details.right && Math.abs(panel.top - details.top) < 1 && Math.abs(panel.height - details.height) < 1;
    }, width)).toBe(true);
  }
});

test('animates the Contact underlines and brightens action buttons with a glow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/contact');
  const main = page.getByRole('main');
  for (const name of ['Bethesda, MD', 'Book Online']) {
    const link = main.getByRole('link', { name, exact: true });
    expect(await link.evaluate(element => {
      const underline = getComputedStyle(element, '::after');
      return {
        color: underline.backgroundColor,
        height: underline.height,
        width: underline.width,
        duration: underline.transitionDuration,
        property: underline.transitionProperty,
      };
    })).toEqual({
      color: 'rgb(96, 181, 245)', height: '2px', width: '0px',
      duration: '0.125s', property: 'width',
    });
    await link.hover();
    await expect.poll(() => link.evaluate(element =>
      Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
      .toBe(1000);
  }
  await expect(main.getByRole('link', { name: 'Book Online' })).toHaveCSS('font-weight', '700');
  await expect(main.getByText('support@premierfinishcleaning.com', { exact: true })).toBeVisible();
  for (const link of await page.locator('a[href^="tel:"]:has(.animated-underline), main a[href^="mailto:"]').all()) {
    const underline = link.locator('.animated-underline');
    const expanded = () => underline.evaluate(el => Math.abs(parseFloat(getComputedStyle(el, '::after').width) - el.getBoundingClientRect().width) < 1);
    await link.hover();
    await expect.poll(expanded).toBe(true);
    await page.mouse.move(0, 0);
    await expect.poll(expanded).toBe(false);
    await page.keyboard.press('Tab');
    await link.focus();
    await expect.poll(expanded).toBe(true);
    await link.blur();
  }
  const submit = main.getByRole('button', { name: 'Send Message' });
  await expect(submit).toHaveCSS('background-color', 'rgb(96, 181, 245)');
  await expect(submit).toHaveCSS('transition-duration', '0.125s');
  expect(await submit.evaluate(element => getComputedStyle(element).transitionDuration))
    .toBe(await main.getByRole('link', { name: 'Book Online' }).evaluate(element => getComputedStyle(element, '::after').transitionDuration));
  await submit.hover();
  await expect(submit).toHaveCSS('background-color', 'rgb(96, 181, 245)');
  await expect(submit).not.toHaveCSS('box-shadow', 'none');
});

test('uses the brand blue booking action and animated Contact Us fallbacks', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('link', { name: 'Book a Cleaning', exact: true }).first())
    .toHaveCSS('background-color', 'rgb(96, 181, 245)');
  await expect(page.getByRole('main').getByRole('link', { name: 'Explore Services', exact: true }))
    .toHaveCSS('background-color', 'rgb(255, 255, 255)');

  for (const path of ['/book-a-cleaning', '/my-bookings']) {
    await page.goto(path);
    const contact = page.getByRole('main').getByRole('link', { name: 'Contact Us' });
    await expect(contact).toHaveCSS('font-weight', '700');
    await expect.poll(() => contact.evaluate(element => getComputedStyle(element, '::after').width))
      .toBe('0px');
    await contact.hover();
    await expect.poll(() => contact.evaluate(element =>
      Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
      .toBe(1000);
  }
});

test('keeps the service areas and booking links usable on short mobile viewports', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 450 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await nav.getByRole('button', { name: 'Service Areas' }).click();
  await expect(nav).toHaveCSS('max-height', '340px');
  await expect(nav.locator('#mobile-service-areas-menu a')).toHaveCount(12);
  await nav.getByRole('link', { name: 'Book a Cleaning' }).click();
  await expect(page).toHaveURL(/\/book-a-cleaning$/);
  const contact = page.getByRole('main').getByRole('link', { name: 'Contact Us' });
  await expect(contact).toBeVisible();
  await expect(contact).toHaveCSS('font-weight', '700');
  await expect.poll(() => contact.evaluate(element => getComputedStyle(element, '::after').width))
    .toBe('0px');
});

test('keeps the process glow visible and disables its motion when requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const active = page.getByRole('button', { name: 'Step 1, Choose Your Service' });
  await expect(active).toHaveCSS('transition-duration', '0.45s');
  expect(await active.evaluate(element => getComputedStyle(element).boxShadow))
    .toMatch(/\/ 0\.35\).*12px 3px|rgba\(96, 181, 245, 0\.35\).*12px 3px/);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(active).toHaveCSS('transition-duration', '0s');
  await expect(active).not.toHaveCSS('box-shadow', 'none');
});

test('shows the full hero form only when space allows and keeps the mobile CTA visible', async ({ page }) => {
  await page.goto('/services/recurring-cleaning');
  for (const width of [320, 390, 768, 860, 1100, 1279]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('#hero-estimate-form')).toBeHidden();
    await expect(page.getByRole('main').getByRole('link', { name: bookingButton }).first())
      .toBeVisible();
  }
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('#hero-estimate-form')).toBeVisible();
  }
});

test('keeps the hero and bottom estimate forms equally wide at corresponding desktop breakpoints', async ({ page }) => {
  for (const width of [1100, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const hero = await page.locator('.hero-estimate').boundingBox();
    const bottom = await page.locator('.estimate-form-panel').boundingBox();
    const expected = Math.min(580, Math.max(400, width * .37));
    expect(hero?.width, `${width}px hero form width`).toBeCloseTo(expected, 1);
    expect(bottom?.width, `${width}px bottom form width`).toBeCloseTo(expected, 1);
  }

  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero-estimate')).toBeHidden();
  const panel = page.locator('.estimate-form-panel');
  const section = page.locator('.estimate-section-inner');
  expect((await panel.boundingBox())?.width).toBe((await section.boundingBox())?.width);
});

test('caps the desktop homepage hero on tall viewports', async ({ page }) => {
  for (const height of [900, 964, 1100, 1400]) {
    await page.setViewportSize({ width: 1440, height });
    await page.goto('/');
    const hero = page.locator('#home-hero');
    const heroBox = (await hero.boundingBox())!;
    const formBox = (await hero.locator('.hero-estimate').boundingBox())!;
    const expectedHeight = Math.min(height - 116, 860);
    expect(heroBox.height, `${height}px viewport hero height`).toBeCloseTo(expectedHeight, 1);
    expect(formBox.y, `${height}px viewport form top`).toBeGreaterThanOrEqual(heroBox.y);
    expect(formBox.y + formBox.height, `${height}px viewport form bottom`)
      .toBeLessThanOrEqual(heroBox.y + heroBox.height + 1);
  }
});

test('keeps the cleaning gallery readable on tablets without upscaling modal images', async ({ page }) => {
  for (const width of [768, 1024, 1180]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const gallery = page.locator('#why-homeowners-return');
    await gallery.scrollIntoViewIfNeeded();
    await expect.poll(() => gallery.evaluate(section => {
      const viewport = section.querySelector('.media-carousel-viewport')!.getBoundingClientRect();
      const slide = section.querySelector('.media-carousel-item')!.getBoundingClientRect();
      return slide.width / viewport.width;
    })).toBeGreaterThan(.46);
    expect(await gallery.evaluate(section => {
      const viewport = section.querySelector('.media-carousel-viewport')!.getBoundingClientRect();
      const slide = section.querySelector('.media-carousel-item')!.getBoundingClientRect();
      return slide.width / viewport.width;
    })).toBeLessThan(.51);
  }

  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto('/');
  const buttons = page.locator('#why-homeowners-return .gallery-photo-button');
  for (const index of [0, 1]) {
    await buttons.nth(index).scrollIntoViewIfNeeded();
    await buttons.nth(index).click();
    const dialog = page.locator('.gallery-image-dialog');
    await expect(dialog).toBeVisible();
    const dimensions = await dialog.locator('img').evaluate(image => {
      const node = image as HTMLImageElement;
      const box = node.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        naturalWidth: node.naturalWidth,
        naturalHeight: node.naturalHeight,
        viewportWidth: innerWidth,
        viewportHeight: innerHeight,
      };
    });
    expect(dimensions.width).toBeLessThanOrEqual(dimensions.naturalWidth);
    expect(dimensions.height).toBeLessThanOrEqual(dimensions.naturalHeight);
    expect(dimensions.width).toBeLessThan(dimensions.viewportWidth);
    expect(dimensions.height).toBeLessThan(dimensions.viewportHeight);
    expect(dimensions.width / dimensions.height).toBeCloseTo(
      dimensions.naturalWidth / dimensions.naturalHeight,
      3,
    );
    await dialog.getByRole('button', { name: 'Close image' }).click();
  }
});

test('stabilizes responsive dropdowns and keeps their typography and columns consistent', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto('/');
  const header = page.getByRole('banner');
  await header.getByRole('button', { name: 'Open menu' }).click();
  const mobileNav = header.getByRole('navigation', { name: 'Mobile navigation' });
  const services = mobileNav.getByRole('button', { name: 'Services', exact: true });

  await services.evaluate(button => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(services).toHaveAttribute('aria-expanded', 'true');

  const typography = async (locator: typeof services) => locator.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      family: style.fontFamily,
      size: style.fontSize,
      style: style.fontStyle,
      weight: style.fontWeight,
      lineHeight: style.lineHeight,
    };
  });
  const serviceLink = mobileNav.getByRole('link', { name: 'Standard Cleaning', exact: true });
  const booking = mobileNav.getByRole('link', { name: 'Book a Cleaning', exact: true });
  expect(await typography(serviceLink)).toEqual(await typography(services));
  expect(await typography(booking)).toEqual(await typography(services));

  await page.waitForTimeout(310);
  await services.click();
  await expect(services).toHaveAttribute('aria-expanded', 'false');

  const areas = mobileNav.getByRole('button', { name: 'Service Areas', exact: true });
  await areas.evaluate(button => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(areas).toHaveAttribute('aria-expanded', 'true');
  const mobileAreaLinks = mobileNav.locator('#mobile-service-areas-menu a');
  expect(await mobileAreaLinks.evaluateAll(links =>
    new Set(links.map(link => Math.round(link.getBoundingClientRect().x))).size
  )).toBe(2);

  await page.setViewportSize({ width: 390, height: 820 });
  expect(await mobileAreaLinks.evaluateAll(links =>
    new Set(links.map(link => Math.round(link.getBoundingClientRect().x))).size
  )).toBe(1);

  await page.setViewportSize({ width: 1440, height: 900 });
  const desktopNav = header.getByRole('navigation', { name: 'Main navigation' });
  const desktopAreas = desktopNav.getByRole('button', { name: 'Service Areas', exact: true });
  await desktopAreas.click();
  const desktopAreaLinks = desktopNav.locator('#desktop-service-areas-menu a');
  await expect(desktopAreaLinks.first()).toBeVisible();
  expect(await desktopAreaLinks.evaluateAll(links =>
    new Set(links.map(link => Math.round(link.getBoundingClientRect().x))).size
  )).toBe(2);
});
