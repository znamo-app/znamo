# Releasing the Android app

How to build an Android app other people can install. For development builds, see
[mobile/AGENTS.md](../mobile/AGENTS.md:1).

Android accepts an update only if it is signed with the same key as the installed app. So
Znamo has one signing key, kept outside the repo. **If the key or its password is lost,
nobody who installed the APK can update it**: they would have to uninstall the app, which
deletes its courses and progress.

## Once: create the key

`keytool` comes with the JDK. It asks for a password: make a long one in a password manager.

```sh
mkdir -p ~/.znamo && chmod 700 ~/.znamo
"$JAVA_HOME/bin/keytool" -genkeypair -keystore ~/.znamo/android-release.jks \
  -alias znamo -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Znamo"
```

Then add these lines to `~/.gradle/gradle.properties` (create it if it's missing), with the
full path and your password, twice (the key and its file share it):

```properties
ZNAMO_ANDROID_STORE_FILE=/Users/<you>/.znamo/android-release.jks
ZNAMO_ANDROID_STORE_PASSWORD=<password>
ZNAMO_ANDROID_KEY_ALIAS=znamo
ZNAMO_ANDROID_KEY_PASSWORD=<password>
```

A `\` in the password must be written `\\`. The file holds the password as plain text, so
keep it to yourself: `chmod 600 ~/.gradle/gradle.properties`.

Back up `android-release.jks` and the password in two places, such as a password manager and
an offline drive. Never commit either.

## Versions

The phone app has the desktop app's version, from the root `package.json`, which releases
set. `mobile/app.config.js` also works out Android's `versionCode` from it (0.3.0 → 3000),
because Android refuses to install a lower number over a higher one. Don't set either by hand.

## Releases on GitHub

The `android` job in `.github/workflows/release.yml` builds the APK for every release and
attaches it to the draft release, beside the desktop installers. If it fails, the desktop
release still goes out without the APK; "Re-run failed jobs" adds it later.

It needs four repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
| -- | -- |
| `ANDROID_KEYSTORE_BASE64` | The key file as text: `base64 -i ~/.znamo/android-release.jks \| pbcopy` |
| `ANDROID_STORE_PASSWORD` | The password |
| `ANDROID_KEY_ALIAS` | `znamo` |
| `ANDROID_KEY_PASSWORD` | The same password |

Only a release from `main` gets the key. "Run workflow" on the Actions tab tests the job on
any branch, with a throwaway key, and keeps no APK.

Whoever can push to this repository could misuse the key, so keep write access to few people,
each with two-factor authentication on their GitHub account. On `main`, block force pushes and
deletion, but don't require pull requests: the release job pushes its version commit there.

## Building on your computer

1. `JAVA_HOME` (JDK 17) and `ANDROID_HOME` must be set. Then:

   ```sh
   npm ci                       # at the repo root: the worker's modules
   cd mobile && npm ci
   npm run build:apk
   ```

2. The app is `mobile/dist/Znamo-Android-<version>.apk`. Install it on a real
   phone and import a course before sharing it. A development build of Znamo on that phone
   must be uninstalled first, because it's signed with another key.

## How it works

`mobile/android` is generated, so signing is set up by a config plugin,
`mobile/plugins/with-release-signing.js`. Expo's template signs release builds with the debug
key, which is public. The plugin replaces it with our key, and a release build without the
key stops with an explanation. `build:apk` also checks the finished app's certificate. It
includes ARM phones and tablets only, not emulators.
