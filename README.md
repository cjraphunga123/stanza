# VoiceType Word

Cross-platform dictation workspace for Android and Windows with a web/PWA edition.

## Features
- Responsive web interface for phone and desktop
- Browser speech recognition with interim preview and session restart
- Language choices: English South Africa/UK/US, Sepedi, isiZulu, isiXhosa, Afrikaans, Setswana, Sesotho, siSwati, Tshivenda, Xitsonga, isiNdebele, French, Portuguese, Spanish, German, Hindi and Arabic
- Editable document, word count, copy, clear, TXT download and editable DOCX export
- Optional local draft recovery, enabled only when the user checks the remember-draft option; clearing the document removes its saved draft
- Basic English spoken commands: new paragraph, new line, comma, full stop, question mark, exclamation mark, colon, semicolon, delete last word, stop dictation
- Native Android speech recognition through the Capacitor speech-recognition plugin, with live partial results and a browser speech-recognition fallback on web
- Local document library: create, name, save, reopen and delete documents (up to 5 saved documents in the free edition)
- Windows desktop packaging through Electron; on Windows, users can focus the editor and press Win + H to use built-in Windows Voice Typing

## Limitations and roadmap
Speech recognition is supplied by the browser/device and may require internet. Language availability varies by browser and device; a selector entry does not guarantee a supported speech model. Android WebView and Electron may not expose speech recognition consistently. Android uses the device's installed speech-recognition service; language availability and offline operation depend on the device and installed services. Windows uses the system's Win + H voice typing shortcut rather than a dedicated in-app native recognition engine. Direct insertion into an already-open Word window and a Microsoft Word add-in are not implemented. DOCX export is supported, but the app does not yet type into an already-open Word window. Native keyboard integration, Word add-in, accounts, cloud sync, and production security/privacy review remain future work. Premium is planned at R49.99/month through Paystack; the billing API foundation is in `server/`, but checkout is not enabled until its PostgreSQL database, Paystack plan, webhook and private server environment are configured and tested. The free local document library is limited to 5 documents; premium checkout and entitlement verification are not yet connected, so the limit cannot yet be upgraded inside the app.

## Privacy
No app-owned audio upload or cloud document sync is implemented. Browser speech recognition may send audio to the browser/device vendor's service. Review that provider's privacy terms before dictating sensitive content. By default, documents remain in the page until exported or copied. Saved documents and opted-in draft recovery use local browser/device storage and do not sync to other devices. Avoid saving sensitive documents on shared devices.


## Publishing and monetisation
See [docs/PUBLISHING_AND_MONETISATION.md](docs/PUBLISHING_AND_MONETISATION.md) for Android/Windows distribution, the R49.99/month Paystack plan, deployment configuration, release signing, and launch blockers.
