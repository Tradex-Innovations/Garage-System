# DC Motors customer website

The customer website, built from the approved prototype. The admin demonstration remains in `../Prototype/`. There are two build targets: a Node server with DVSA/SMTP endpoints, and a static GitHub Pages site with official MOT and email-app contact actions.

## Netlify production

The existing project is [starlit-kitsune-3f18fd](https://starlit-kitsune-3f18fd.netlify.app/), connected to `Tradex-Innovations/Garage-System`. Its production branch is `main`. In Netlify's developer settings, use the **Next.js** runtime, base directory `Website`, build command `next build`, publish directory `.next` (relative to the base directory), and Node.js 24. The runtime deploys `/api/mot` as a server endpoint; do not use `build:pages` for this deployment.

Store the five `DVSA_*` settings described below in the Netlify project's production environment, with Functions access. The client secret and API key must be marked as secrets. They must never use the `NEXT_PUBLIC_` prefix or be committed to Git. Keep production credentials out of Deploy Previews and branch deployments. Deploy the project again after environment changes so the server receives them.

The OAuth scope `https://tapi.dvsa.gov.uk/.default` is a public DVSA constant, also present in the official documentation and this repository's examples. If it has already been marked as a secret in Netlify, use `SECRETS_SCAN_OMIT_KEYS=DVSA_SCOPE` for production to avoid that public value triggering a false positive. Keep secret scanning enabled for the client secret, API key and all other credentials.

Netlify uses the registration form and opens MOT results in a popup with vehicle details, test history and an MOT enquiry action. Closing the popup restores focus to the search button; requesting an MOT opens the enquiry form with the registration prefilled. The GitHub Pages copy described below remains a separate static preview and uses the official GOV.UK link. SMTP needs separate configuration before server-hosted enquiry emails can be delivered.

## GitHub Pages

The repository's `.github/workflows/deploy-pages.yml` publishes the customer website at **https://tradex-innovations.github.io/Garage-System/** and preserves the workshop demo at **https://tradex-innovations.github.io/Garage-System/admin/**. Pushes to `main` that change the website, prototype or workflow trigger a new deployment. The old `/website/` and service URLs redirect to the customer website's new URLs.

GitHub Pages cannot execute the DVSA and SMTP server routes. In the Pages build, MOT checccfdfcdcks open the official GOV.UK service. Enquiries prepare a full message addressed to `info@dcmotorsltd.co.uk`; customers must finish sending it in their email app, where they can attach photos. The page also offers a WhatsApp handoff and copying the enquiry details. It never claims an email has been delivered by the website. The Pages privacy notice describes this behaviour.

```sh
npm ci
npx playwright install chromium webkit
npm run build:pages
npm run test:pages
```

`build:pages` creates an isolated `.pages-build/` directory, copies the customer sources without server API routes or any `.env` files, and exports to `out/`. Images, navigation, canonical URLs, structured data and the sitemap include `/Garage-System`. The original API source stays available for Node hosting. The CI job separately builds `Prototype/` with the `/Garage-System/admin` base path and adds it to the Pages artifact.

Keep the DVSA and SMTP secrets out of GitHub Pages. A future Node hosting deployment can enable the existing integrations without the static contact fallback. The GitHub Pages copy stays `noindex` while the client's existing production domain remains in use.

## Run locally

Use Node.js 22 or newer:

```sh
cd Website
npm ci
cp .env.example .env.local # only if .env.local does not already exist
npm run dev
```

Open **http://127.0.0.1:3001**. The ignored local `.env.local` holds the supplied DVSA configuration and the enquiry-signing secret. SMTP credentials need separate configuration. The UI never fabricates MOT records or reports an email as sent when delivery fails.

## Implemented

- Responsive homepage with the supplied silent, 25-second workshop video, transparent navigation, autoplay from the initial HTML and a loading poster, without a video overlay, header dividers or playback controls, and fourteen current service pages. FAQs and mobile contact buttons remain available.
- The shared catalogue includes the client-supplied pre-MOT, brake-fluid, winter-check and brake-replacement prices, the £83/hour repair labour rate, and the £34.99 MOT offer with a full or major service. Brake replacement prices are shown as starting prices because the supplied BookMyGarage screenshots quote for a specific vehicle. Cards, service pages, enquiry forms and email messages share the same pricing information.
- Dedicated `/book/`, `/quote/` and `/contact/` enquiry pages, plus enquiry dialogs on service/home pages.
- Two-step enquiry form with vehicle/contact validation, optional preferred visit date/time, and up to three real email photo attachments (5 MB each, 10 MB total).
- Server-side SMTP delivery to `ENQUIRY_TO`, trusted `MAIL_FROM`, customer `Reply-To`, HTML/plain-text email, enquiry reference and success only after the SMTP server accepts the company recipient. No customer confirmation emails are sent automatically.
- Current DVSA MOT History API integration: server-only OAuth client credentials, cached tokens, registration lookup, vehicle details, recorded expiry, first-test due dates, chronological test history, mileage, defects and outstanding recall flags. A newer failed test stays visible even if an earlier certificate has not expired. No invented first-MOT date or roadworthiness claim.
- No customer records in browser storage, no public admin/demo link, no pretend SMS/WhatsApp updates, no fake bay availability. Preferred visit times are subject to workshop confirmation; bank holiday closures need direct confirmation.
- Same-origin form submissions, HMAC form tokens, honeypot, bounded body/file validation, escaped email content, TLS SMTP, in-process throttling and duplicate-send protection.
- Page metadata, canonical URLs, Open Graph metadata, business/service structured data, sitemap, robots, privacy/cookie notice, favicon, error pages, keyboard focus and reduced-motion support.

## Activate real MOT results

Register with the [DVSA MOT History API](https://documentation.history.mot.api.gov.uk/mot-history-api/register). DVSA supplies five credentials, all of which stay on the server:

```dotenv
DVSA_CLIENT_ID=...
DVSA_CLIENT_SECRET=...
DVSA_TOKEN_URL=https://login.microsoftonline.com/YOUR-TENANT/oauth2/v2.0/token
DVSA_SCOPE=https://tapi.dvsa.gov.uk/.default
DVSA_API_KEY=...
```

Use the exact token URL and scope supplied by DVSA. The integration calls `https://history.mot.api.gov.uk/v1/trade/vehicles/registration/{registration}`. It does not use the deprecated beta API or scrape GOV.UK. See [authentication](https://documentation.history.mot.api.gov.uk/mot-history-api/authentication/) and [API specification](https://documentation.history.mot.api.gov.uk/mot-history-api/api-specification/).

Until credentials are configured, searches return a clear temporary-unavailability message and an official GOV.UK checker link. After configuring them, restart the server and perform one authorised lookup to verify the real account. Missing/expired/revoked credentials and upstream downtime are handled without exposing provider responses to customers.

## Activate enquiry emails

Obtain SMTP credentials for the company's mailbox or a transactional mail provider. Set:

```dotenv
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
MAIL_FROM="DC Motors Website <verified-sender@dcmotorsltd.co.uk>"
ENQUIRY_TO=info@dcmotorsltd.co.uk
```

Port 465 uses implicit TLS. Port 587 upgrades with STARTTLS; encryption and certificate validation are required. Verify the sender with the email provider and configure its SPF/DKIM records before launch. The recipient above matches the existing client website. After configuration, restart and send one agreed test enquiry, then confirm it reaches the workshop mailbox, with Reply-To and any attachment intact. SMTP acceptance does not guarantee inbox placement.

`ENQUIRY_FORM_SECRET` must be at least 32 characters and remain stable across server restarts/instances. Generate it with:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep `.env.local` untracked. In `.env` files, escape dollar signs in credential values as `\$` because Next.js expands environment references. Do not prefix secrets with `NEXT_PUBLIC_`.

## Verification

```sh
npm test
npm run build
npm run test:e2e
```

Unit/integration coverage includes UK date rules, token tampering/expiry, form validation, upload limits/signatures, email HTML escaping, duplicate submissions, missing credentials, DVSA token caching/refresh, error mapping and newer failed MOT tests. A local TLS SMTP server receives the email/attachment integration test; no test sends email to DC Motors. Browser tests start their own production server on port 3011 with DVSA/SMTP credentials explicitly disabled, so they cannot use a configured live mailbox. They exercise desktop/mobile pages, the enquiry flow, MOT results using intercepted fixtures, and actual missing-credential API responses. OAuth authentication is a separate credential check; a real vehicle lookup and company email delivery require their own authorised end-to-end checks.

## Node server hosting

Set `SITE_URL` to the chosen HTTPS origin and rebuild. Keep `SITE_INDEXABLE=false` for previews; set it to `true` for the approved public domain. Use a Node.js-capable host or Docker, not GitHub Pages. `npm run build` prepares `.next/standalone` with public/static assets and removes copied `.env*` files so credentials stay out of the packaged server. `npm start` loads the project's local environment and starts the production build at http://127.0.0.1:3001. Supply runtime secrets through the future host's environment; a host can launch the packaged server directly with `node server.js`.

Set `TRUST_PROXY=true` only behind a trusted host that replaces `X-Forwarded-For`. Current throttling, submission deduplication and the five-minute MOT cache are per process. For multiple instances/serverless deployments, move throttling and deduplication to a shared Redis/database store before launch. A timeout or restart after SMTP acceptance can otherwise permit a repeated email. No payment integration, workshop calendar backend or WhatsApp bot is part of this website-first/email-enquiry phase.

Have the client confirm its privacy notice, mailbox retention, hosting/email processors, international-transfer arrangements and any company disclosure details before public launch. The privacy text describes this implementation and is not a completed audit of the client's existing systems. Review it when providers are selected, using the [ICO privacy-information checklist](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/).

Images remain illustrative stock photography, not DC Motors premises, completed projects or sales inventory. See `public/website/ASSETS.md`. Replace with client-approved work photographs when supplied. The finish comparison is a colour concept, not a material-accurate preview.
