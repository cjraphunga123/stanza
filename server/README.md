# VoiceType Word billing API

Node/Express API for Paystack monthly subscriptions. The API charges **ZAR 4,999 cents (R49.99) monthly** through a Paystack plan.

## Database isolation

VoiceType uses the dedicated PostgreSQL schema `voicetype`; all billing tables are schema-qualified and do not share the default `public` namespace used by other apps. On API startup, `server/index.js` runs `CREATE SCHEMA IF NOT EXISTS voicetype` and creates the required tables and indexes inside that schema. The repeatable SQL migration is `migrations/001_create_voicetype_schema.sql` (run from the `server` directory). This is a namespace boundary, not separate database credentials or separate storage: the test database is still shared with AridCyanState and expires on 17 December 2026. Use only test data; do not enable live payments or store sensitive production customer data there.

## Required environment variables
- `DATABASE_URL`: PostgreSQL connection string
- `PAYSTACK_SECRET_KEY`: Paystack secret key (server only; never put it in the app)
- `PAYSTACK_PLAN_CODE`: Paystack monthly plan code configured for ZAR 49.99
- `APP_BASE_URL`: public VoiceType Word web URL used for checkout return
- `ALLOWED_ORIGINS`: optional comma-separated allowed origins

## Endpoints
- `GET /health`: service health
- `GET /api/billing/config`: public product price and interval
- `POST /api/billing/checkout`: body `{"email":"customer@example.com"}`; creates a random bearer access token and starts Paystack checkout
- `GET /api/billing/status`: requires the returned access token as a Bearer token
- `POST /api/billing/webhook`: validates Paystack's HMAC-SHA512 signature; verifies successful charge with Paystack before activating

The app must store the access token securely and must not grant premium based on a browser redirect. Only the verified webhook updates subscription status. Never expose the secret key in a client build.

## Paystack dashboard setup
Create a monthly plan for R49.99 in ZAR, copy its plan code to `PAYSTACK_PLAN_CODE`, and configure the webhook URL as `https://YOUR-API-HOST/api/billing/webhook`. Configure the live or test secret key only in the API service environment. Test with Paystack test keys and test cards before switching to live mode.

## Production hardening still required
Add authenticated customer accounts and a secure account recovery process before treating the bearer token as a permanent identity credential. Review Paystack subscription cancellation/update flows, reconciliation and refund handling; add monitoring and backups. Do not launch live billing until all tests pass.
