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

Open <http://127.0.0.1:8787>. Local preview accepts synthetic booking requests without storing data or sending email.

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

The repository is prepared for `premierfinishcleaning.com`, but this implementation was requested as a local-only build. Do not deploy until the launch placeholders are replaced and approved.

Before production:

1. Replace the reserved placeholder phone number in `src/content/site.json` and clear `phonePlaceholder`.
2. Confirm the Montgomery County coverage copy and clear `coverageProvisional` when the site is ready to be indexed.
3. Add a managed Turnstile public key to `src/content/site.json` and set the `TURNSTILE_SECRET_KEY` Worker secret.
4. Verify `premierfinishcleaning.com` with Resend and set the `RESEND_API_KEY` Worker secret.
5. Confirm `EMAIL_FROM` and `LEAD_EMAIL` in `wrangler.json`.
6. Optionally set `PREMIER_FINISH_ANALYTICS_TOKEN` in the build environment for cookie-free Cloudflare Web Analytics.

The booking endpoint is `POST /api/booking-requests`. It sends a business lead and a separate customer acknowledgment using a stable idempotency key. No database is used.

## Brand and imagery

The header and footer use optimized copies of the supplied Premier Finish logo files. The cleaning photography is original AI-generated illustrative imagery created for this website. Every service image has a responsive `-480.webp` derivative.

The site intentionally contains no customer reviews, public prices, founding-year claims, or appointment-confirmation language. A submitted form is a booking request; the team confirms scope, pricing, and availability afterward.
