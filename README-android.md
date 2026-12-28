# Android build kit

1. Copy these files into the root of the dhivehi-weather repo (next to index.html):
   package.json, capacitor.config.json, .gitignore, scripts/, .github/
2. Commit and push to main. Open the Actions tab: "Build Android APK".
3. Download the artifact when it finishes (debug APK works right away for testing).
4. For a signed release APK/AAB, add four repository secrets
   (Settings > Secrets and variables > Actions):
   KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD

Create the keystore ONCE and back it up somewhere safe:
  keytool -genkeypair -v -keystore dhivehi-release.jks -alias dhivehi \
    -keyalg RSA -keysize 2048 -validity 10000
Base64 it:
  Linux/Mac:   base64 -w0 dhivehi-release.jks
  PowerShell:  [Convert]::ToBase64String([IO.File]::ReadAllBytes("dhivehi-release.jks")) | Set-Clipboard

Optional icon/splash: add assets/icon-only.png (1024x1024) and assets/splash.png (2732x2732).
