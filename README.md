# KV Farewell 2k26-27

A Class 12 farewell pass booking app for 8 January 2027 at Yaishail Hotel, 3:00–9:00 PM India time. The Standard Student Entry Pass costs ₹2,000. The ballroom hero is generated event artwork. Express renders HTML and PostgreSQL stores the bookings, payment attempts, encrypted receipts, tickets, sessions, attendance and audit history.

## Run locally

Use Node.js 24 and npm. Start a visual preview with `npm ci` and `npm start`, then open `http://localhost:3000`. The public pages render without a database. Booking, payment and staff mutations require PostgreSQL. Registration and UPI collection start closed.

For a working development environment, use a dedicated PostgreSQL database and copy `.env.example` to `.env`. Set a database URL, separate 32-byte base64 keys for `DATA_KEYS` and `INDEX_KEY`, and `DATA_KEY_VERSION`. Set `DATA_KEYS` to a JSON object mapping key versions to keys, such as `{"v1":"BASE64_VALUE"}`. Generate each key independently with `openssl rand -base64 32`. Supply settings via a protected environment file or secret manager.

```sh
node --env-file=.env db/migrate.js
node --env-file=.env server/app.js
```

Provision one named account per staff member as described in [Operations](ops/OPERATIONS.md). Open Event Settings as the super admin. Use synthetic students and an isolated database during development. To exercise the flow, set a synthetic privacy contact and retention period, set `ORGANIZER_APPROVED=true`, configure a future booking deadline and use a synthetic UPI address in tests. This address must never be used for a real transfer.

## How the booking works

1. The form issues a private 192-bit recovery key before submission. Save it through a private method. The server authenticates keys issued by its form and stores only the recovery hash and an idempotency fingerprint.
2. One database transaction commits the student, pending booking, idempotency record and registration audit event. A new browser can recover the booking by presenting the private key. The public reference is an optional cross-check so a lost response does not strand a committed booking.
3. Once the approved organizer enables payment, the student pays using the displayed verified UPI ID and submits the screenshot and UTR. A private, size-limited, normalized WebP receipt is encrypted and committed in the same transaction as the payment attempt. There is no separate file object to orphan.
4. Staff verify the credit against the receiving account. Approval atomically records the decision and issues one ticket. The student can download a PDF or show the mobile ticket.
5. Entry staff use the camera or ticket ID to verify and explicitly confirm entry. A booking row lock and unique check-in constraints prevent double entry.

Production registration requires a private roster invitation linked to class section and roll. If guardian consent is required, the organizer verifies consent and records its status before issuing the invitation. The application does not collect guardian contact numbers. Booking and payment remain closed until the production readiness and organizer gates are set.

## Deployment and verification

- [Supabase, Vercel and Vite staging deployment](ops/SUPABASE-VERCEL.md)
- [Render staging deployment](ops/RENDER.md)
- [Operations and production launch checklist](ops/OPERATIONS.md)
- [Route and role reference](ops/API.md)
- [Observed test results and open checks](ops/VERIFICATION.md)

Run `npm test` for isolated PostgreSQL and workflow checks. Set `PG_CLIENT_DIR` to the directory containing compatible `pg_dump` and `pg_restore` to include the production logical backup script drill. Run `npm run test:ui` against a running development server, `npm run check:source` for source credential patterns and `npm audit --omit=dev` for production dependencies. The browser checks use Chromium at `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` as needed. The embedded database dependency is test-only and must never receive production data.
