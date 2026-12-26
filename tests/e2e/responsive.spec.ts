import { expect } from '@playwright/test';
import { industryRoutes } from '../../src/shared/industry-routes';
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
  '/privacy-policy',
  '/terms-and-conditions',
  '/sms-consent',
];

// One test per width, so the image checks on every page run in parallel and stay within the time limit.
for (const width of [320, 390, 768, 860, 861, 1100, 1280, 1440]) {
  test(`has no horizontal overflow at ${width} pixels`, async ({ page }) => {
    test.setTimeout(60_000);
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
  });
}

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
        const linkY = stacked ? linkBox.y : linkBox.y + linkBox.height / 2;
        const textY = stacked ? textBox.y : textBox.y + textBox.height / 2;
        expect(Math.abs(linkY - textY)).toBeLessThan(1);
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
      const rows = await panel.locator('.service-related-row').all();
      for (const [index, row] of rows.entries()) {
        const rowPadding = width >= 1280 ? '12px' : '18px';
        await expect(row).toHaveCSS('padding-top', rowPadding);
        await expect(row).toHaveCSS('padding-bottom', index === rows.length - 1 ? '0px' : rowPadding);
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
          const linkY = width < 1280 ? linkBox.y : linkBox.y + linkBox.height / 2;
          const textY = width < 1280 ? textBox.y : textBox.y + textBox.height / 2;
          expect(Math.abs(linkY - textY)).toBeLessThan(1);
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
    for (const path of servicePaths) {
      await page.goto(path);
      const heading = page.locator('#service-purpose-title');
      await expect(heading).toHaveCSS('white-space', 'normal');
      expect(await heading.evaluate(element => element.scrollWidth <= element.clientWidth + 1), `${path} at ${width}px`).toBe(true);
      await expect(page.locator('.service-audience h3')).toHaveCSS('font-size', '20.8px');
      await expect(page.locator('.service-related h3')).toHaveCSS('font-size', '20.8px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  }

  for (const width of [701, 768, 1024, 1279, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of servicePaths) {
      await page.goto(path);
      const heading = page.locator('#service-purpose-title');
      expect(await heading.evaluate(element =>
        Math.round(element.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(element).lineHeight))), `${path} lines at ${width}px`).toBe(1);
      expect(await heading.evaluate(element => element.scrollWidth <= element.clientWidth + 1), `${path} at ${width}px`).toBe(true);
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  const sizes: number[] = [];
  for (const path of servicePaths) {
    await page.goto(path);
    sizes.push(await page.locator('#service-purpose-title').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize)));
  }
  expect(new Set(sizes).size, 'service headings share one size').toBe(1);
});

test('balances the top and bottom spacing of the desktop related-services panel', async ({ page }) => {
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
      await expect(panel).toHaveCSS('display', 'flex');
      await expect(list).toHaveCSS('display', 'flex');
      await expect(rows.last()).toHaveCSS('padding-bottom', '0px');
      expect(await panel.evaluate(element => {
        const panelStyle = getComputedStyle(element);
        return Math.abs(Number.parseFloat(panelStyle.paddingTop) - Number.parseFloat(panelStyle.paddingBottom));
      }), `${path} at ${width}px`).toBeLessThanOrEqual(1);
      const spacing = await panel.evaluate(element => {
        const panel = element.getBoundingClientRect();
        const heading = element.querySelector('.service-panel-heading')!.getBoundingClientRect();
        const lastRow = element.querySelector('.service-related-row:last-child')!;
        const lastContentBottom = Math.max(...Array.from(lastRow.children, child => child.getBoundingClientRect().bottom));
        const rows = Array.from(element.querySelectorAll('.service-related-row'), row => {
          const box = row.getBoundingClientRect();
          const text = row.firstElementChild!.getBoundingClientRect();
          return { above: text.top - box.top - Number.parseFloat(getComputedStyle(row).borderTopWidth), below: box.bottom - text.bottom };
        });
        return {
          top: heading.top - panel.top, bottom: panel.bottom - lastContentBottom,
          padding: Number.parseFloat(getComputedStyle(element).paddingTop), rows,
        };
      });
      expect(spacing.bottom, `${path} at ${width}px`).toBeCloseTo(spacing.top, 0);
      expect(Math.abs(spacing.top - spacing.padding), `${path} title at ${width}px`).toBeLessThanOrEqual(1);
      for (const [index, row] of spacing.rows.entries()) {
        expect(Math.abs(row.above - spacing.rows[0].above), `${path} row ${index + 1} at ${width}px`).toBeLessThanOrEqual(1);
        if (index < spacing.rows.length - 1) {
          expect(Math.abs(row.above - row.below), `${path} row ${index + 1} at ${width}px`).toBeLessThanOrEqual(1);
        }
      }
    }
  }
});

test('centers desktop navigation and switches to the mobile menu below 1280 pixels', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const header = page.getByRole('banner');
  for (const width of [320, 599, 600, 860, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(header.locator('.call-fab')).toBeVisible();
    const booking = header.locator('.header-booking-action');
    const nav = header.getByRole('navigation', { name: 'Main navigation' });
    const toggle = header.getByRole('button', { name: 'Open menu' });
    const logo = (await header.locator('.wordmark').boundingBox())!;
    if (width < 1280) {
      await expect(toggle).toBeVisible();
      await expect(booking).toBeHidden();
      await expect(nav).toBeHidden();
      const menu = (await toggle.boundingBox())!;
      expect(logo.x + logo.width).toBeLessThan(menu.x);
    } else {
      await expect(toggle).toBeHidden();
      await expect(nav).toBeVisible();
      await expect(booking).toBeVisible();
      const menu = (await nav.boundingBox())!;
      expect(menu.x + menu.width).toBeLessThan((await booking.boundingBox())!.x);
      expect(Math.abs(menu.x + menu.width / 2 - width / 2)).toBeLessThan(1);
      expect(logo.x + logo.width).toBeLessThan(menu.x);
    }
  }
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

test('centers footer social links and aligns the legal links to the right when there is room', async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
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
    const { row, social, legal } = await page.locator('.footer-bottom').evaluate(element => {
      const box = (target: Element) => {
        const { left, right, top, bottom } = target.getBoundingClientRect();
        return { center: (left + right) / 2, right, top, bottom };
      };
      return { row: box(element), social: box(element.querySelector('.footer-social')!), legal: box(element.querySelector('.footer-legal')!) };
    });
    expect(social.center).toBeCloseTo(row.center, 0);
    if (width >= 768) expect(legal.right).toBeCloseTo(row.right, 0);
    else {
      expect(legal.center).toBeCloseTo(row.center, 0);
      expect(legal.top).toBeGreaterThan(social.bottom);
    }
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
    const referral = page.getByRole('button', { name: 'Refer a Friend' });
    await expect(referral).toHaveCSS('padding-left', '18px');
    expect(await referral.evaluate(button => button.scrollWidth <= button.clientWidth + 1)).toBe(true);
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
  const navAbout = page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About Us', exact: true });
  const navUnderline = navAbout.locator('.animated-underline');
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
  await navAbout.hover();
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
  const mobileAbout = page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'About Us', exact: true });
  expect(await mobileAbout.locator('span').evaluate(element => {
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

  await page.goto('/privacy-policy');
  const legalLink = page.getByRole('main').getByRole('link', { name: 'support@premierfinishcleaning.com' }).last();
  expect(await legalLink.evaluate(element => {
    const underline = getComputedStyle(element, '::after');
    return {
      color: underline.backgroundColor,
      bottom: underline.bottom,
      height: underline.height,
      width: underline.width,
    };
  })).toEqual({ color: 'rgb(96, 181, 245)', bottom: '0px', height: '2px', width: '0px' });
  await legalLink.hover();
  await expect.poll(() => legalLink.evaluate(element =>
    Math.round(parseFloat(getComputedStyle(element, '::after').width) / element.getBoundingClientRect().width * 1000)))
    .toBe(1000);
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
    expect(textLayout.subject.lines, `${width}px heading wraps within the copy`).toBeLessThanOrEqual(3);
    if (width < 1280) {
      expect(textLayout.eyebrow.lines, `${width}px eyebrow is hidden`).toBe(0);
    } else {
      expect(textLayout.eyebrow.lines, `${width}px eyebrow stays on one line`).toBe(1);
      expect(textLayout.eyebrow.right, `${width}px eyebrow fits in the hero copy`)
        .toBeLessThanOrEqual(copy.x + copy.width + 1);
    }
    expect(textLayout.intro.right, `${width}px intro ends within the first heading line`)
      .toBeLessThanOrEqual(textLayout.subject.right + 1);
    expect(location.y, `${width}px location follows the subject`).toBeGreaterThanOrEqual(subject.y + subject.height - 1);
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

});

test('keeps Who We Serve cards aligned across desktop, tablet, and phone widths', async ({ page }) => {
  for (const [width, columns] of [[320, 1], [390, 1], [768, 2], [1000, 2], [1024, 3], [1440, 3]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const grid = page.getByRole('region', { name: 'Professional Cleaning for Every Space' }).locator('.service-grid');
    await expect(grid.getByRole('article')).toHaveCount(9);
    const layout = await grid.evaluate(element => {
      const rows = new Map<number, number[]>();
      let fits = true;
      for (const card of element.querySelectorAll('article')) {
        const box = card.getBoundingClientRect();
        const actions = card.querySelector('.service-actions')!.getBoundingClientRect();
        const row = Math.round(box.top);
        rows.set(row, [...(rows.get(row) ?? []), actions.bottom]);
        fits &&= card.scrollWidth <= card.clientWidth + 1;
      }
      return {
        columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
        aligned: [...rows.values()].every(row => Math.max(...row) - Math.min(...row) < 1),
        fits,
      };
    });
    expect(layout, `layout at ${width}px`).toEqual({ columns, aligned: true, fits: true });
  }
});

test('underlines Learn More words while keeping their chevrons clickable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [sectionId, target] of [['services', '/services/standard-cleaning'], ['why-choose-us', '/industries/residential-cleaning']]) {
    await page.goto('/');
    const learnMore = page.locator(`#${sectionId}`).getByRole('link', { name: /^Learn More/ }).first();
    const label = learnMore.locator('.animated-underline');
    const chevron = learnMore.locator(':scope > svg[data-icon="chevron-right"]');
    await expect(learnMore).toHaveCSS('min-height', '44px');
    expect(await label.evaluate(element => {
      const underline = getComputedStyle(element, '::after');
      return [underline.width, underline.transitionProperty, underline.transitionDuration];
    })).toEqual(['0px', 'width', '0.125s']);
    await page.keyboard.press('Tab');
    await learnMore.focus();
    await expect.poll(() => label.evaluate(element =>
      Math.abs(parseFloat(getComputedStyle(element, '::after').width) - element.getBoundingClientRect().width)
    )).toBeLessThan(1);
    await page.mouse.move(0, 0);
    await learnMore.blur();
    await expect.poll(() => label.evaluate(element => getComputedStyle(element, '::after').width)).toBe('0px');
    await chevron.hover();
    await expect.poll(() => learnMore.evaluate(element => {
      const words = element.querySelector('.animated-underline')!;
      const underlineRight = words.getBoundingClientRect().left + parseFloat(getComputedStyle(words, '::after').width);
      return words.getBoundingClientRect().right - underlineRight < 1 &&
        underlineRight < element.querySelector('svg')!.getBoundingClientRect().left;
    })).toBe(true);
    await chevron.click();
    await expect(page).toHaveURL(target);
  }
});

test('fits the property estimate title and keeps the close button accessible', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('#why-choose-us').getByRole('link', { name: /Book This Service/ }).first();
  const dialog = page.getByRole('dialog', { name: 'Request a FREE Estimate' });
  const close = dialog.getByRole('button', { name: 'Close estimate form' });
  for (const width of [1440, 768, 480, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 420 : 900 });
    await trigger.click();
    await expect(dialog.locator('h2 .natural-underline')).toHaveText('FREE');
    const layout = await dialog.evaluate(element => {
      const heading = element.querySelector('h2')!;
      return {
        lines: Math.round(heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight)),
        width: Math.round(element.getBoundingClientRect().width),
        fits: element.scrollWidth <= element.clientWidth + 1,
      };
    });
    expect(layout, `modal at ${width}px`).toEqual({ lines: width === 320 ? 2 : 1, width: Math.min(696, width - 24), fits: true });
    if (width === 320) {
      await dialog.getByRole('button', { name: 'Request a FREE Estimate' }).scrollIntoViewIfNeeded();
      await expect(dialog.getByRole('button', { name: 'Request a FREE Estimate' })).toBeInViewport();
    }
    await expect(close).toBeInViewport();
    await close.click();
    await expect(dialog).not.toBeVisible();
  }
});

test('contains hero titles and forms across all service, community, and property pages', async ({ page }) => {
  test.setTimeout(65_000);
  await page.goto('/');
  const communityPaths = await page.locator('.desktop-nav [data-dropdown="service-areas"] a').evaluateAll(links =>
    links.map(link => link.getAttribute('href')!),
  );
  expect(communityPaths).toHaveLength(12);
  const paths = ['/', ...routes.filter(path => path.startsWith('/services/')),
    ...communityPaths, ...industryRoutes.map(route => route.href)];
  for (const [width, height] of [[320, 640], [768, 900], [1100, 700], [1180, 820], [1280, 700], [1440, 900], [1680, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const path of paths) {
      await page.goto(path);
      if (communityPaths.includes(path)) {
        const title = page.locator('#hero-title');
        await expect(page.locator('#hero-title + p')).toHaveText('Book professional cleaning online or request a FREE estimate.');
        if (width >= 1100) {
          await page.evaluate(() => document.fonts.ready);
          expect(await title.evaluate(el => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))),
            `${path} at ${width}px`).toBe(2);
        }
      }
      const layout = await page.locator('main .hero').evaluate(hero => {
        const form = hero.querySelector('.hero-estimate')!.getBoundingClientRect();
        const title = hero.querySelector('h1')!;
        const subject = title.querySelector('.hero-title-subject')!;
        const location = title.querySelector('.hero-title-location')!;
        const range = document.createRange();
        range.selectNodeContents(title);
        const right = Math.max(...Array.from(range.getClientRects(), line => line.right));
        const heroBox = hero.getBoundingClientRect();
        const copy = hero.querySelector('.hero-copy')!.getBoundingClientRect();
        return {
          eyebrowSize: getComputedStyle(hero.querySelector('.hero-eyebrow')!).fontSize,
          titleContained: right <= copy.right + 1 && (!form.width || right + 30 <= form.left),
          locationBelow: location.getBoundingClientRect().top >= subject.getBoundingClientRect().bottom - 1,
          formContained: !form.width || form.top >= heroBox.top && form.bottom <= heroBox.bottom,
          formCentered: !form.width || Math.abs((form.top + form.bottom) / 2 - (copy.top + copy.bottom) / 2) <= 1,
          propertyTitleSizesMatch: !hero.classList.contains('industry-page-hero') || getComputedStyle(location).fontSize === getComputedStyle(subject).fontSize,
        };
      });
      expect(layout, `${path} at ${width}×${height}`).toEqual({ eyebrowSize: '13.12px', titleContained: true, locationBelow: true, formContained: true, formCentered: true, propertyTitleSizesMatch: true });
    }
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
        await expect(eyebrow).toHaveText('Commercial & Residential Cleaning Across Montgomery County');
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
        expect(layout.titleFormGap, `${path} title clearance at ${width}px`).toBeGreaterThanOrEqual(31);
        expect(layout.formWidth, `${path} hero form width at ${width}px`).toBeCloseTo(layout.bottomFormWidth, 1);
        const expectedWidth = Math.min(580, width * .37) + (width >= 1680 ? 24 : 0);
        expect(layout.formWidth, `${path} shared form width at ${width}px`).toBeCloseTo(expectedWidth, 1);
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
      expect(title.subjectLines, `${path} subject at ${width}px`).toBeLessThanOrEqual(2);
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
    expect(layout.subject.lines, `${width}px subject line count`).toBeLessThanOrEqual(4);
    expect(layout.subject.right, `${width}px subject containment`).toBeLessThanOrEqual(layout.copyRight + 1);
    expect(Math.abs(layout.location.height - layout.cityHeight), `${width}px location line height`).toBeLessThan(1);
    expect(layout.location.right, `${width}px location containment`).toBeLessThanOrEqual(layout.copyRight + 1);
    expect(layout.underlineHeight, `${width}px hero underline thickness`).toBe(width < 600 ? '7px' : '11px');
    expect(layout.intro.right, `${width}px intro containment`).toBeLessThanOrEqual(layout.copyRight + 1);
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
  await expect(topStrip.locator('.header-location > svg')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -0.63)');
  await expect(topStrip.locator('.header-hours > svg')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -0.63)');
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
  for (const width of [320, 390, 780, 781, 1100, 1440]) {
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
      const list = main.querySelector('.contact-service-areas ul')!;
      const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
      const links = [...list.querySelectorAll('a')];
      if (columns !== ([780, 1440].includes(width) ? 3 : 2) || links.length !== 12) return false;
      if (list.scrollWidth > list.clientWidth || (width !== 320 && links.some(link => link.getClientRects().length > 1))) return false;
      return width <= 780
        ? stacked && panel.top >= details.bottom
        : !stacked && panel.left >= details.right && Math.abs(panel.top - details.top) < 1 && Math.abs(panel.height - details.height) < 1;
    }, width)).toBe(true);
    if (width === 1440) {
      const communities = (await layout.locator('.contact-service-areas').boundingBox())!;
      const formPanel = (await panel.boundingBox())!;
      expect(formPanel.y + formPanel.height).toBeCloseTo(communities.y + communities.height, 0);
    }
    if (width === 390 || width === 1440) {
      const message = panel.getByRole('textbox', { name: 'Message' });
      const originalHeight = (await message.boundingBox())!.height;
      await layout.locator('.contact-details').evaluate(details => {
        details.style.minHeight = `${Math.max(details.getBoundingClientRect().height, details.nextElementSibling!.getBoundingClientRect().height) + 120}px`;
      });
      const newHeight = (await message.boundingBox())!.height;
      if (width === 1440) {
        expect(newHeight - originalHeight).toBeCloseTo(120, 0);
        await expect(message).toHaveCSS('resize', 'vertical');
        const box = (await message.boundingBox())!;
        const handle = { x: box.x + box.width - 4, y: box.y + box.height - 4 };
        await message.scrollIntoViewIfNeeded();
        const visibleBox = (await message.boundingBox())!;
        await page.mouse.move(handle.x, visibleBox.y + visibleBox.height - 4);
        await page.mouse.down();
        await page.mouse.move(handle.x, visibleBox.y + visibleBox.height + 36, { steps: 5 });
        await page.mouse.up();
        const resized = (await message.boundingBox())!;
        const submit = (await panel.getByRole('button', { name: 'Send Message' }).boundingBox())!;
        expect(resized.height).toBeGreaterThan(newHeight);
        expect(submit.y).toBeGreaterThan(resized.y + resized.height);
      }
      else expect(newHeight).toBeCloseTo(originalHeight, 0);
    }
  }
});

test('animates the Contact underlines and brightens action buttons with a glow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/contact');
  const main = page.getByRole('main');
  for (const name of ['Bethesda, MD']) {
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
  await expect(main.locator('#contact-form').getByRole('link', { name: 'Book Online' })).toHaveCount(0);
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
    .toBe(await main.getByRole('link', { name: 'Bethesda, MD', exact: true }).evaluate(element => getComputedStyle(element, '::after').transitionDuration));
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

test('keeps the service areas and My Bookings usable on short mobile viewports', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 450 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await nav.getByRole('button', { name: 'Service Areas' }).click();
  expect(await nav.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(450);
  await expect(nav.locator('#mobile-service-areas-menu a')).toHaveCount(12);
  await nav.getByRole('link', { name: 'My Bookings' }).click();
  await expect(page).toHaveURL(/\/my-bookings$/);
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
  for (const width of [1100, 1280, 1440, 1680]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const hero = await page.locator('.hero-estimate').boundingBox();
    const bottom = await page.locator('.estimate-form-panel').boundingBox();
    const expected = Math.min(580, Math.max(400, width * .37)) + (width >= 1680 ? 24 : 0);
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

test('keeps estimate and Contact fields in responsive rows with a compact ZIP', async ({ page }) => {
  async function checkRows(selector: string) {
    const layout = await page.locator(selector).locator('.estimate-fields').evaluate(fields => {
      const width = fields.clientWidth;
      const controls = [...fields.querySelectorAll('input, select, textarea')].map(input => input.getBoundingClientRect());
      const [name, company, zip, email, phone, property, service, message] = controls;
      const wide = width >= 420 && innerWidth > 620;
      return {
        zipFits: Math.abs(zip.width - 84) < 1 && zip.left > company.right && zip.top === company.top,
        nameFits: wide ? name.top === company.top && Math.abs(name.width - company.width) < 1
          : company.top > name.bottom && Math.abs(name.width - width) < 1,
        rows: wide ? email.top === phone.top && property.top === service.top
          : email.top > zip.bottom && phone.top > email.bottom && property.top > phone.bottom && service.top > property.bottom,
        widths: [email, phone, property, service].every(field => Math.abs(field.width - (wide ? email.width : width)) < 1),
        messageFits: !message || Math.abs(message.width - width) < 1,
        contained: fields.scrollWidth <= width,
      };
    });
    expect(layout, selector).toEqual({ zipFits: true, nameFits: true, rows: true, widths: true, messageFits: true, contained: true });
  }

  for (const width of [1440, 768, 621, 620, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/contact');
    await checkRows('#contact-form');
    await page.goto('/');
    await checkRows('#bottom-estimate-form');
    if (width === 1440) await checkRows('#hero-estimate-form');
    await page.locator('.who-we-serve').getByRole('link', { name: /Book This Service/ }).first().click();
    await checkRows('#estimate-modal-form');
    await page.keyboard.press('Escape');
    await page.getByRole('contentinfo').getByRole('button', { name: 'Claim Offer' }).click();
    await checkRows('.offer-form');
  }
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
  const industries = mobileNav.getByRole('button', { name: 'Who We Serve', exact: true });
  expect(await typography(serviceLink)).toEqual(await typography(services));
  expect(await typography(industries)).toEqual(await typography(services));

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

test('keeps the industry introduction and process aligned across viewport sizes', async ({ page }) => {
  for (const width of [320, 390, 820, 959, 960, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/industries/car-dealerships');
    const intro = page.locator('.service-purpose');
    const copy = (await intro.locator('.service-purpose-copy').boundingBox())!;
    const checklist = (await intro.locator('#industry-services').boundingBox())!;
    const faq = (await intro.getByRole('region', { name: 'What to Know Before You Book' }).boundingBox())!;
    expect(checklist.x).toBeCloseTo(copy.x, 0);
    expect(checklist.y).toBeGreaterThan(copy.y + copy.height);
    if (width >= 1280) {
      expect(faq.x).toBeGreaterThan(copy.x + copy.width);
      expect(faq.y).toBeCloseTo(copy.y, 0);
      expect(checklist.y + checklist.height).toBeCloseTo(faq.y + faq.height, 0);
    } else {
      expect(faq.x).toBeCloseTo(copy.x, 0);
      expect(faq.y).toBeGreaterThan(checklist.y + checklist.height);
      expect(checklist.y - copy.y - copy.height).toBeLessThanOrEqual(36);
    }
    const includedTitle = page.locator('#industry-services-title');
    expect(await includedTitle.evaluate(title => title.scrollWidth <= title.clientWidth + 1)).toBe(true);
    const process = page.getByRole('region', { name: 'Commercial Cleaning Made Simple' });
    await expect(process.locator('.process-step')).toHaveCount(5);
    const firstStep = process.locator('.process-step').first();
    await expect(firstStep.getByRole('heading')).toHaveText('Request a FREE Assessment');
    await expect(firstStep.locator('.natural-underline')).toHaveText('FREE');
    expect(await firstStep.locator('.natural-underline').evaluate(element =>
      getComputedStyle(element, '::after').backgroundColor
    )).toBe('rgb(96, 181, 245)');
    const rowCount = await process.locator('.process-grid').evaluate(grid => new Set(
      Array.from(grid.children, step => Math.round(step.getBoundingClientRect().top))
    ).size);
    expect(rowCount, `process rows at ${width}px`).toBe(width >= 960 ? 1 : 5);
    const estimate = page.getByRole('link', { name: 'Request a FREE Estimate' });
    await expect(estimate).toHaveCSS('padding-left', '20px');
    await expect(estimate).toHaveCSS('padding-right', '20px');
  }
});

test('aligns desktop introduction panels and preserves natural heights when stacked', async ({ page }) => {
  const paths = [...industryRoutes.map(route => route.href), ...routes.filter(path => path.startsWith('/services/'))];
  for (const [width, height] of [[1280, 900], [1440, 900], [1680, 900], [1920, 964], [1180, 820], [768, 1024], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const path of paths) {
      await page.goto(path);
      const layout = await page.locator('.service-purpose').evaluate(section => {
        const left = section.querySelector('.service-introduction-main')!;
        const side = section.querySelector(':scope > :is(.industry-faq, .service-related)')!;
        const checklist = left.querySelector('.service-audience')!;
        const beforeLeft = left.getBoundingClientRect();
        const beforeSide = side.getBoundingClientRect();
        const beforeChecklist = checklist.getBoundingClientRect();
        const rows = [...side.querySelectorAll('.service-related-row, li')];
        const rowsFit = rows.every((row, index) => {
          const rowBox = row.getBoundingClientRect();
          return rowBox.bottom <= (rows[index + 1]?.getBoundingClientRect().top ?? beforeSide.bottom) + 1
            && [...row.children].every(child => child.getBoundingClientRect().bottom <= rowBox.bottom + 1)
            && row.scrollWidth <= row.clientWidth + 1;
        });
        const paragraph = document.createElement('p');
        paragraph.textContent = 'More information about the cleaning visit. '.repeat(40);
        left.querySelector('.service-purpose-copy')!.appendChild(paragraph);
        const afterLeft = left.getBoundingClientRect();
        const afterSide = side.getBoundingClientRect();
        return {
          beforeLeft: beforeLeft.toJSON(), beforeSide: beforeSide.toJSON(), beforeChecklistBottom: beforeChecklist.bottom,
          afterChecklistBottom: checklist.getBoundingClientRect().bottom, rowsFit,
          checklistHeightChange: checklist.getBoundingClientRect().height - beforeChecklist.height,
          afterLeft: afterLeft.toJSON(), afterSide: afterSide.toJSON(),
        };
      });
      const context = `${path} at ${width}px`;
      expect(layout.rowsFit, context).toBe(true);
      if (width >= 1280) {
        expect(Math.abs(layout.beforeSide.top - layout.beforeLeft.top), context).toBeLessThanOrEqual(1);
        expect(Math.abs(layout.beforeChecklistBottom - layout.beforeSide.bottom), context).toBeLessThanOrEqual(1);
        expect(Math.abs(layout.afterChecklistBottom - layout.afterSide.bottom), context).toBeLessThanOrEqual(1);
        expect(layout.afterSide.height, context).toBeGreaterThan(layout.beforeSide.height);
        expect(layout.checklistHeightChange, context).toBeCloseTo(0, 0);
      } else {
        expect(layout.afterSide.height, context).toBeCloseTo(layout.beforeSide.height, 0);
        expect(layout.beforeSide.top, context).toBeGreaterThan(layout.beforeLeft.bottom);
        expect(layout.afterSide.top - layout.afterLeft.bottom, context)
          .toBeCloseTo(layout.beforeSide.top - layout.beforeLeft.bottom, 0);
      }
    }
  }
});

test('fits expanded introductions on desktop and iPad sizes', async ({ page }) => {
  const services = routes.filter(path => path.startsWith('/services/'));
  const properties = industryRoutes.map(route => route.href);
  for (const [width, height] of [[320, 640], [768, 1024], [1024, 768], [1180, 820], [1280, 900], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const path of [...services, ...properties]) {
      await page.goto(path);
      const intro = page.locator('.service-purpose');
      const metrics = await intro.evaluate(section => {
        const copy = section.querySelector('.service-purpose-copy')!;
        const heading = section.querySelector(':scope > .section-head')!;
        const title = heading.querySelector('h2')!;
        const side = section.querySelector(':scope > :is(.industry-faq, .service-related)')!.getBoundingClientRect();
        const headingBox = heading.getBoundingClientRect();
        const copyBox = copy.getBoundingClientRect();
        const panel = section.querySelector('.service-audience')!;
        return {
          headingFits: title.scrollWidth <= title.clientWidth + 1,
          headingAboveBoth: headingBox.bottom <= Math.min(copyBox.top, side.top)
            && Math.abs(headingBox.left - copyBox.left) < 1 && Math.abs(headingBox.right - side.right) < 1,
          words: [...copy.querySelectorAll(':scope > p')].map(p => p.textContent).join(' ').trim().split(/\s+/).length,
          gap: panel.getBoundingClientRect().top - copy.getBoundingClientRect().bottom,
        };
      });
      expect.soft(metrics.headingFits, `${path} heading at ${width}px`).toBe(true);
      expect(metrics.headingAboveBoth, `${path} heading spans the section at ${width}px`).toBe(true);
      expect(metrics.words, `${path} intro length`).toBeGreaterThanOrEqual(90);
      expect.soft(metrics.gap, `${path} introduction spacing at ${width}px`).toBeLessThanOrEqual(76);
    }
  }
});

test('fits the cleaning results heading on one desktop line and wraps when needed', async ({ page }) => {
  for (const [width, largeText] of [[320, false], [768, false], [1100, false], [1280, false], [1440, false], [1440, true]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    if (largeText) await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    const title = page.getByRole('heading', { name: 'Real Spaces, Real Cleaning Results' });
    await expect(title.locator('.natural-underline')).toHaveText('Real Cleaning Results');
    const layout = await title.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const height = range.getBoundingClientRect().height;
      return {
        singleLine: height < parseFloat(getComputedStyle(node).lineHeight) * 1.5,
        fits: node.scrollWidth <= node.clientWidth + 1,
      };
    });
    expect(layout.fits, `heading width at ${width}px`).toBe(true);
    if (width >= 1100 && !largeText) expect(layout.singleLine, `heading lines at ${width}px`).toBe(true);
    if (width === 320 || largeText) expect(layout.singleLine).toBe(false);
  }
});

test('draws section heading underlines on first reveal and honors reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/industries/car-dealerships');
  const heading = page.locator('#process-title');
  const underline = heading.locator('.natural-underline');
  const scale = () => underline.evaluate(node => new DOMMatrix(getComputedStyle(node, '::after').transform).a);
  await expect(heading.locator('..')).toHaveAttribute('data-reveal', 'ready');
  expect(await scale()).toBe(0);
  const drewFromLeft = await underline.evaluate(node => new Promise<boolean>(resolve => {
    const timer = window.setTimeout(() => resolve(false), 2000);
    node.addEventListener('transitionrun', event => {
      if (!(event instanceof TransitionEvent)) return;
      clearTimeout(timer);
      const style = getComputedStyle(node, '::after');
      resolve(event.pseudoElement === '::after' && event.propertyName === 'transform'
        && style.transformOrigin.startsWith('0px') && style.transitionDelay === '0.5s' && new DOMMatrix(style.transform).a === 0);
    }, { once: true });
    node.scrollIntoView({ block: 'center' });
  }));
  expect(drewFromLeft).toBe(true);
  await expect.poll(scale).toBe(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await scale()).toBe(1);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(heading.locator('..')).not.toHaveAttribute('data-reveal', /.+/);
  expect(await scale()).toBe(1);
});
