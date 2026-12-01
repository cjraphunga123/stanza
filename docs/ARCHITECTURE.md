# VoiceType Word — implementation architecture

## Product target
One VoiceType identity and consistent preferences across Android and Windows. The current repository contains the first browser/PWA prototype only. It is not yet a native Android keyboard, Windows desktop application, cloud account service, or Microsoft Word add-in.

## Milestone 1 — Web/PWA
- Vite-based responsive dictation editor.
- Browser-provided speech recognition when supported by the browser, device, locale, and network.
- Editable text, copy, and DOCX export.
- Build artifact published by GitHub Actions.
- Language choices are requests to the browser speech engine, not proof that a locale is supported. Test each South African language on target devices before advertising support.

## Milestone 2 — Android
Create a separate native Android application module (Kotlin) with:
- An Android InputMethodService keyboard that appears in any text field, including Microsoft Word.
- Explicit microphone permission and foreground microphone indicator for dictation.
- A visible language selector and clear listening/paused/error states.
- Keyboard actions for punctuation, new paragraph, undo/backspace and stop.
- Speech provider interface so Android SpeechRecognizer or a vetted cloud/offline provider can be swapped without changing the keyboard.
- IME privacy notice: text is sent only to the focused field; no keylogging, password-field capture, or background recording.
- Test on Android 11 and current Android versions, including Samsung devices.
The native keyboard must be installed and explicitly enabled by the user in Android Settings. An ordinary PWA cannot install or enable an IME.

## Milestone 3 — Windows
Build a signed Windows companion (initial candidate: .NET 8 WPF) with:
- A small floating microphone toolbar and global start/stop hotkey.
- Speech provider abstraction and locale selection.
- Text insertion only while the user has explicitly started dictation and a target text field is focused.
- Safe insertion using Unicode input APIs, with UI Automation where suitable; never read unrelated window contents.
- Optional Word add-in later for document-aware commands. The companion should still work with other permitted text editors.
- Installer signing, Windows Defender reputation testing, and uninstall support.

## Milestone 4 — Shared account and premium
A backend is required before claiming cross-device sync:
- HTTPS API, user authentication, device/session management and account recovery.
- Store preferences and subscription entitlements, not raw audio by default.
- Free-tier usage limits and premium entitlements enforced server-side.
- Payment provider integration and receipts before charging users.
- Rate limiting, abuse prevention, encryption in transit/at rest, audit events, deletion/export controls.

## Voice commands
Implement commands only after locale-specific recognition tests. Initial English command vocabulary: “new paragraph”, “full stop”, “comma”, “question mark”, “delete sentence”, and “save document”. Commands must be visibly enabled and should not silently consume ordinary dictated words. “Save document” should save/export only after user confirmation or an explicit configured action.

## Privacy and safety requirements
- Ask permission before microphone use; show a persistent listening state.
- No default audio retention. Disclose if a speech provider processes audio remotely.
- Do not capture passwords or sensitive fields in the Android IME.
- Provide account deletion, data export, retention and provider disclosures before public launch.
- Do not claim support for a language until tested on supported devices and providers.

## Release gates
1. Web build passes in CI and PWA is tested on Android Chrome and Windows Edge.
2. Native Android IME is implemented, signed, installed and tested in Word and other apps.
3. Windows companion is implemented, signed and tested in Word and at least two other editors.
4. Locale accuracy, punctuation and command handling are tested with South African speakers.
5. Backend, account security, privacy controls, subscription/payment and support processes are complete.
6. Accessibility, crash, security and store-policy reviews pass.

## Current status
The repository currently implements Milestone 1 prototype features. Milestones 2–4 are architecture and planned work, not completed software. No APK, Windows installer, shared account, payment integration, or production speech service has been produced yet.
