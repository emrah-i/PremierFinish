# Premier Finish Cleaning

Residential cleaning website for Premier Finish Cleaning, operated by EGS Cleaning LLC and serving Montgomery County, Maryland.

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
3. Confirm `EMAIL_FROM` and `LEAD_EMAIL` in `wrangler.json`.
4. Optionally set `PREMIER_FINISH_ANALYTICS_TOKEN` in the build environment for cookie-free Cloudflare Web Analytics.

The public business phone is intentionally hidden until a real number is available. To restore it, set `phone` in `src/content/site.json`, then restore the commented `CompanyPhone` and `call-fab` elements in `src/components/Layout.tsx`.

The in-page estimate forms still submit to `POST /api/booking-requests`. It sends a business lead and a separate customer acknowledgment using a stable idempotency key. No database is used.

## BookingKoala

In `src/content/site.json`, set `bookingKoala.embedUrl` to the HTTPS URL from the BookingKoala booking iframe, `bookingKoala.bookingUrl` to the public hosted booking link if it differs, and `bookingKoala.customerLoginUrl` to the public customer sign-in URL. BookingKoala lists these under **Settings → Design Forms & Website → Embed Forms**. Rebuild after adding the URLs so the generated frame policy allows the embed origin. Check both booking and sign-in with the store before publishing.

For the footer offers, create the new-client 10% coupon in BookingKoala and set `FIRST_CLEAN_COUPON_CODE` as a production Worker secret. The first-clean form uses the configured Resend sender and email link. Enable BookingKoala referrals with $25 in cleaning credit for each participant. The referral offer uses `bookingKoala.customerLoginUrl` to send customers to their own referral link.

## Brand and imagery

The header and footer use optimized copies of the supplied Premier Finish logo files. Every service image has a responsive `-480.webp` derivative.

The homepage and service-page forms request estimates. The Contact form sends a message. Customers schedule and manage cleaning appointments through BookingKoala.

## Reviews

Edit the `reviews` object in `src/content/site.json`. Set `rating`, the combined `heroCount`, the separate `googleCount`, and the public `googleUrl` for the “Review us on Google” button. Add each Google review to `entries` with `author`, `date` in `YYYY-MM-DD` format, `rating` out of five, and `text`. The counts can stay `null` until available. Empty card placeholders appear in the local preview.
