# VoiceType Word — Production Release Preparation

## Current build status

The CI run that produced the current candidate is:
- GitHub Actions run: https://github.com/cjraphunga123/stanza/actions/runs/46739943577
- Web build: passed
- Android debug APK: passed (not a production-signed release)
- Windows NSIS installer: passed

## Release blockers — complete before public distribution

1. **Android signing**
   - Create and securely back up a release keystore.
   - Add GitHub Actions secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`.
   - Never commit the keystore, passwords, Paystack secret key, or webhook secret.
   - Build and verify a signed release APK and Android App Bundle (AAB); retain the signing key for all future updates.

2. **Premium billing (R49.99/month)**
   - Configure the production PostgreSQL database and Paystack subscription plan.
   - Configure private server environment variables and a verified Paystack webhook.
   - Verify subscription status server-side; never trust a client-side premium flag.
   - Test successful payment, failed payment, cancellation, renewal, duplicate webhook delivery, and expired subscription.
   - Keep premium disabled until end-to-end verification succeeds.

3. **Free-tier rules**
   - Confirm the 300-word free dictation allowance is enforced consistently across web, Android, and Windows.
   - Confirm premium removes the word cap only after server-verified entitlement.
   - Clearly explain whether the 300-word allowance resets per session, day, or month in the product UI before launch.

4. **Platform and privacy testing**
   - Test install, launch, microphone permission, dictation stop/restart, document save/reopen, DOCX/TXT export, and uninstall/reinstall on supported Android versions.
   - Test Windows installation, upgrade, uninstall, microphone permission, and Windows Voice Typing shortcut.
   - Verify each advertised language against actual speech-service availability; do not promise offline recognition unless tested on the target device.
   - Explain that device/browser speech recognition may process audio through the device or browser provider.
   - Publish a privacy policy, terms, support contact, and clear subscription cancellation/refund information.

5. **Release distribution**
   - Use a signed AAB for Google Play and a signed APK for direct distribution.
   - Sign the Windows installer and publish checksums and version notes.
   - Test release files on clean devices before announcing availability.

## Recommended product improvements

Prioritised recommendations:
1. Add a visible live word counter and a clear 300-word free-tier warning before the limit is reached.
2. Add a language availability check and microphone/device troubleshooting guide.
3. Add automatic local draft recovery with an explicit opt-in, plus a clear-delete control.
4. Add document templates, keyboard shortcuts, and improved punctuation/formatting voice commands.
5. Add accessible controls: larger text, high contrast, and a simple dictation status indicator.
6. Add a privacy notice beside the microphone control and avoid uploading audio or documents unless the user explicitly opts in.
7. Add a subscription/account screen showing plan, renewal date, payment status, and cancellation instructions.

## Important current product limitations

- The current Android workflow builds a debug APK, not a signed production APK/AAB.
- Paystack checkout and server-side premium entitlement verification are not yet enabled.
- Windows currently relies on Windows Voice Typing (Win + H), rather than a dedicated in-app speech engine.
- The app exports DOCX/TXT; direct insertion into an already-open Microsoft Word document and a Microsoft Word add-in are not implemented.
- Language options do not guarantee that every device has a compatible speech model installed.

Do not describe VoiceType Word as production-ready until the release blockers above are completed and tested.
