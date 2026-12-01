# Android production signing setup

The production workflow expects four GitHub Actions repository secrets:
- `ANDROID_KEYSTORE_BASE64`: Base64-encoded release keystore file.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: key alias.
- `ANDROID_KEY_PASSWORD`: key password.

## Create the key on a trusted computer

Install a current JDK, then run (replace the alias and path as appropriate):

```bash
keytool -genkeypair -v -keystore voicetype-release.jks -keyalg RSA -keysize 4096 -validity 10000 -alias voicetype
base64 -w 0 voicetype-release.jks > voicetype-release.jks.base64
```

On macOS, use `base64 < voicetype-release.jks | tr -d '\\n'`; on Windows PowerShell, use `[Convert]::ToBase64String([IO.File]::ReadAllBytes('voicetype-release.jks'))`.

## Add secrets to GitHub

Repository → Settings → Secrets and variables → Actions → New repository secret. Add the four values above. Never paste passwords or the keystore into chat, commit them, or place them in source files.

Store two encrypted backups of the keystore and passwords in separate secure locations. Losing the signing key can prevent publishing updates under the same Android app identity. Do not regenerate it after publishing.

## Build

Run Actions → VoiceType Word Production Release → Run workflow and enter a release tag such as `v0.2.1`, or push a matching `v*` tag. The workflow will stop if signing secrets are missing. Download the Android production artifact and verify both APK and AAB before distribution.

## Important

This workflow produces a signed APK/AAB only after the secrets are configured. The Windows installer is currently unsigned; a trusted code-signing certificate and secure signing setup are still required for a signed Windows release.
