# VoiceType Word

A cross-platform voice dictation workspace for Android and Windows. The first milestone is an installable web app/PWA with editable live transcription and Word export.

## Run locally
```bash
npm install
npm run dev
```

## Current prototype
- Responsive Android/Windows browser interface
- Browser SpeechRecognition where supported
- Language choices: English (South Africa/UK/US), Sepedi, isiZulu, isiXhosa, Afrikaans, Setswana and Sesotho
- Editable text area, copy, clear and DOCX export
- PWA manifest and service worker

## Important limitations
Speech recognition is supplied by the browser and device. The presence of a language in the selector does not guarantee that the browser has a speech model for it. For languages not supported by the browser, use keyboard input/paste until a dedicated speech provider or offline model is integrated. This prototype does not yet type into another app's Word window directly; users can copy text or export a DOCX. Native Android keyboard integration and a Windows companion/Office add-in are later milestones.

## Roadmap
1. Reliable dictation sessions, punctuation and voice commands
2. Language-specific recognition/provider evaluation, especially South African languages
3. Android share/keyboard integration
4. Windows desktop companion and Microsoft Word add-in
5. Accounts, cloud sync, free quotas and premium plans
6. Privacy, consent, retention controls and security testing

No microphone audio is intentionally uploaded by this app code; browser speech recognition may use the browser/device vendor's recognition service. Review that provider's privacy terms before production use.
