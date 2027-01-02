# Premier Finish Cleaning

Commercial and residential cleaning website for Premier Finish Cleaning, operated by EGS Cleaning LLC and serving Montgomery County, Maryland.

The application follows the Frame & Finish foundation: SolidJS, TypeScript, Vite SSR, Tailwind CSS 4, Hono, Cloudflare Workers, Wrangler, Resend, Turnstile, prerendered routes, and responsive Playwright coverage.

## Local preview

Use Node.js 22.13 or newer.

```sh
npm ci
npm run build:preview
npm run dev:worker
```

Open <http://127.0.0.1:8787>. Local preview accepts synthetic estimate requests without storing data or sending email.

For frontend editing, run `npm run dev` in a second terminal. Vite proxies `/api` requests to the local Worker.

## Verification

```sh
npm run check
npm test
npm run smoke:local
npm run test:e2e
```

`npm run test:all` runs type checking, Vitest, and Playwright. Browser tests cover Chromium, Firefox, WebKit, Android, and iPhone profiles.

## Launch configuration

The repository is prepared for `premierfinishcleaning.com`. Search indexing is enabled, while integrations can be connected as they become available.

Before production:

1. Add a managed Turnstile public key to `src/content/site.json` and set the `TURNSTILE_SECRET_KEY` Worker secret.
2. Verify `premierfinishcleaning.com` with Resend and set the `RESEND_API_KEY` Worker secret.
3. Confirm the sender and inbox in `src/server/email.ts`.
4. Optionally set `PREMIER_FINISH_ANALYTICS_TOKEN` in the build environment for cookie-free Cloudflare Web Analytics.

Set `phone` in `src/content/site.json` to update the sticky banner, floating call button, footer, Contact Us page, and business structured data.

The in-page estimate forms still submit to `POST /api/booking-requests`. It sends a business lead and a separate customer acknowledgment using a stable idempotency key. No database is used.

## SMS consent

The `/sms-consent` form saves each choice in the visitor's browser only. See [docs/sms-consent.md](docs/sms-consent.md) for the Twilio registration copy.

## BookingKoala

In `src/content/site.json`, set `bookingKoala.embedUrl` to the HTTPS URL from the BookingKoala booking iframe, `bookingKoala.bookingUrl` to the public hosted booking link if it differs, and `bookingKoala.customerLoginUrl` to the public customer sign-in URL. BookingKoala lists these under **Settings → Design Forms & Website → Embed Forms**. Rebuild after adding the URLs so the generated frame policy allows the embed origin. Check both booking and sign-in with the store before publishing.

For the footer offers, create the new-client 10% coupon in BookingKoala and set `FIRST_CLEAN_COUPON_CODE` as a production Worker secret. The first-clean form uses the configured Resend sender and email link. Enable BookingKoala referrals with $25 in cleaning credit for each participant. The referral offer uses `bookingKoala.customerLoginUrl` to send customers to their own referral link.

## Page layout

Use the existing cleaning-page pattern on Home, service areas, service details, and Who We Serve pages. Start with a hero, then alternate full-width white, navy, and white content sections. Keep the contents aligned to the shared page gutter.

On Who We Serve pages, use the service introduction layout in the first white section. Put the cleaning overview and spaces served on the left, with the What’s Included checklist on the right. Stack them in that order on smaller screens. Follow with five property-specific FAQs on navy and a white timeline. The residential process has four steps. The commercial process has five steps in one row from 960 px, with a vertical timeline below that width.

Finish cleaning pages with **What Homeowners Say About Our Services** on navy, then **Why Customers Keep Returning** with the gallery and estimate form on white, then the footer. Identify the reviews as residential on commercial pages. Show the full commercial photo collection on commercial industry pages, residential photos on the Residential Cleaning page, and a mix on the home and service pages.

## Service area map

The Service Areas page lists the main communities in `serviceAreas` in `src/content/site.json`, and the map outlines them and all of Montgomery County. Smaller towns are not listed, but the checker still recognizes them. After changing the list, rebuild the outlines and the ZIP codes used by the address checker:

```sh
npm run areas:build
```

The script downloads public-domain US Census boundaries and writes `service-area-map.json` and `service-area-coverage.json` in `src/content`. Street tiles come from [OpenFreeMap](https://openfreemap.org), which is free, needs no key, and has no uptime guarantee. If it is down, the outlines still appear on a plain background. The checker runs in the browser and sends nothing to a server. It pins the checked ZIP code or town on the map, listed or not, using Census points saved in `service-area-map.json`. An address is pinned at its ZIP code, or its city if it has no ZIP code, because finding the exact building would need an outside lookup service.

## Brand and imagery

The header and footer use optimized copies of the supplied Premier Finish logo files. Every service image has a responsive `-480.webp` derivative. Standard, Deep, and Recurring service cards and heroes use commercial photos. Preserve the original residential assets used by the homepage, About page, and gallery.

The homepage and service-page forms request estimates. The Contact form sends a message. Customers schedule and manage cleaning appointments through BookingKoala.

## Reviews

The reviews section, hero rating, and footer Reviews link are commented out until the review data is updated. The 10% coupon (`FirstCleanCoupon`) takes the reviews spot. To restore reviews, uncomment `GoogleReviews` and `HeroGoogleRating` in `Home.tsx`, `Service.tsx`, and `Industry.tsx`, and the link in `Layout.tsx`, then re-enable the skipped and commented-out review tests.

Edit the `reviews` object in `src/content/site.json`. Set `rating`, the combined `heroCount`, the separate `googleCount`, and the public `googleUrl` for the “Review us on Google” button. Add each Google review to `entries` with `author`, `date` in `YYYY-MM-DD` format, `rating` out of five, and `text`. The counts can stay `null` until available. Empty card placeholders appear in the local preview.

## Privacy wording for review

Add “optional organization name” to the fields listed for estimates, contact inquiries, and the first-clean offer. If supplied on an estimate or contact request, the organization name is included in the business notification to help identify the requester’s property or account. The first-clean coupon email continues to use the requester’s name and email address.
