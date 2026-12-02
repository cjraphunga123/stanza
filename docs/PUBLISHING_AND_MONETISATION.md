# VoiceType Word publishing and monetisation plan

## Product offer

- App downloads: free.
- Free tier: up to 300 dictated/typed words in each open document. The current app enforces this per document, not as a monthly allowance.
- Premium: R49.99 per month for unlimited words while the subscription is active.
- Android distribution: Uptodown first.
- Windows distribution: Microsoft Store.
- Payment processor: Paystack, with the secret key kept only on the billing API.

## What is already in the repository

- The app UI contains the free 300-word limit, Premium upgrade button, and a Paystack checkout call.
- The app checks Premium status with the billing API and expects a bearer access token.
- The Express billing API has checkout, status, webhook signature validation, transaction verification, and a dedicated PostgreSQL schema named `voicetype`.
- The production GitHub Actions workflow builds a signed Android APK/AAB and a Windows installer. Android signing secrets are required.
- The production workflow now explicitly installs Android platform-tools, Android 35 and build-tools 35.0.0.

## Important gaps before public paid launch

1. **No shared user account yet.** The current app stores the billing bearer token in local device/browser storage. This does not create a customer login or reliably share Premium entitlement between Android and Windows. Add account registration/login and secure account recovery before advertising cross-device Premium.
2. **Backend deployment and production database.** Deploy `server/` as a persistent HTTPS Node service and connect it to a dedicated production PostgreSQL database. Do not use the temporary/shared development database for live customer billing.
3. **Paystack plan and keys.** Create a Paystack monthly plan for ZAR 49.99. Set `PAYSTACK_PLAN_CODE` to the plan code. Set the live secret key only in the backend service's secret environment. Never put a Paystack secret key in the Android or Windows app.
4. **Webhook.** Set the Paystack webhook URL to `https://YOUR-API-HOST/api/billing/webhook`. Confirm successful charge, subscription creation, failed renewal, cancellation and refund behaviour using test mode before live mode.
5. **Recurring payment method.** Paystack's Subscriptions feature in South Africa is card-based. Instant EFT can be offered as a one-time payment channel, but it is not the recurring subscription method. Make this clear at checkout.
6. **Subscription lifecycle.** Test that Premium only unlocks after server-side Paystack verification, remains available only while the entitlement is active, and is revoked/updated on failed renewal or cancellation. Add periodic reconciliation and support/refund handling.
7. **Legal and support details.** Complete the privacy policy and terms drafts with the actual operator name, contact details, data flows, cancellation/refund terms, and effective date. Obtain appropriate legal review before publication.

## Backend environment variables

Configure these only on the billing API service:

- `DATABASE_URL` — dedicated production PostgreSQL connection string.
- `PAYSTACK_SECRET_KEY` — Paystack test key during testing, live key only after approval.
- `PAYSTACK_PLAN_CODE` — the monthly R49.99 ZAR plan code.
- `APP_BASE_URL` — public VoiceType Word app URL.
- `ALLOWED_ORIGINS` — comma-separated trusted app/web origins.

The backend health check is `GET /health`. The webhook path is `POST /api/billing/webhook`.

## Android release signing

Add these GitHub Actions repository secrets after creating and backing up the release keystore:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Instructions: [ANDROID_RELEASE_SIGNING.md](ANDROID_RELEASE_SIGNING.md).

Do not start a production release workflow until the secrets exist. Never send passwords or keystore files in chat or commit them to Git.

## Uptodown Android publication

1. Register in the [Uptodown Developers Console](https://www.uptodown.com/developers).
2. Create the developer organization and app listing.
3. Upload the signed production APK and provide app name, description, icon, screenshots, category, supported Android version, contact and privacy-policy URL.
4. State clearly that installation is free and that Premium is an optional R49.99/month subscription.
5. Complete Uptodown's review and test the published download and in-app checkout from a clean installation.

Uptodown states that developer publishing is free, supports Android and Windows, and permits third-party in-app purchase integrations. Confirm the latest submission requirements in its developer console.

## Microsoft Store Windows publication

1. Register through [Microsoft Store Developer onboarding](https://storedeveloper.microsoft.com/).
2. Choose Individual if publishing under your own name, or Company if publishing as a registered business. Microsoft requires verification; company accounts may need official business details and a work email.
3. Create the VoiceType Word app listing and reserve its identity.
4. Submit the Windows installer in a supported package format and complete Store certification requirements.
5. Provide screenshots, description, support contact, privacy policy and terms.

The current workflow creates an unsigned NSIS `.exe` installer. Confirm the current Microsoft Store packaging requirements and package/sign the app in the required format before submission. A trusted Windows code-signing certificate is also recommended for direct downloads outside the Store.

## Release verification checklist

- [ ] Android keystore created and backed up in two secure locations.
- [ ] Four Android signing secrets added to GitHub.
- [ ] Production workflow completes and signed APK/AAB artifacts are verified.
- [ ] Windows installer builds and is tested on a clean Windows machine.
- [ ] Windows Store package format and signing requirements are satisfied.
- [ ] Billing API deployed over HTTPS with a dedicated production database.
- [ ] Paystack test plan and webhook pass initial, renewal, failure and cancellation tests.
- [ ] Shared accounts and cross-device entitlement are implemented and tested.
- [ ] Privacy policy, terms, support email and store listing are complete.
- [ ] Uptodown and Microsoft Store submissions are reviewed and approved.

**Do not describe VoiceType Word as production-ready or start charging customers until the blocking items above have been completed and tested.**
