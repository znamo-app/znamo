// Signs Android release builds with Znamo's own key.
//
// The Android project is generated (`expo prebuild`), and Expo's template signs
// release builds with the debug key, which is public: anyone could sign an
// "update" that installs over ours. This changes the generated
// android/app/build.gradle to use the key named in ~/.gradle/gradle.properties
// (outside the repo, see docs/android-release.md). Without a key, a release
// build stops with an explanation instead of using the debug key. Development
// builds are untouched.
const { withAppBuildGradle } = require("expo/config-plugins")

const PROPERTIES = [
  "ZNAMO_ANDROID_STORE_FILE",
  "ZNAMO_ANDROID_STORE_PASSWORD",
  "ZNAMO_ANDROID_KEY_ALIAS",
  "ZNAMO_ANDROID_KEY_PASSWORD",
]

const SIGNING_CONFIG = `    signingConfigs {
        release {
            if (project.hasProperty('ZNAMO_ANDROID_STORE_FILE')) {
                storeFile file(ZNAMO_ANDROID_STORE_FILE)
                storePassword findProperty('ZNAMO_ANDROID_STORE_PASSWORD')
                keyAlias findProperty('ZNAMO_ANDROID_KEY_ALIAS')
                keyPassword findProperty('ZNAMO_ANDROID_KEY_PASSWORD')
            }
        }
`

const REQUIRE_KEY = `
// Added by plugins/with-release-signing.js: no release build without our key.
gradle.taskGraph.whenReady { graph ->
    def releasing = graph.allTasks.any { it.project == project && it.name in ['packageRelease', 'bundleRelease'] }
    def missing = [${PROPERTIES.map((name) => `'${name}'`).join(", ")}].findAll { !project.hasProperty(it) }
    if (releasing && missing) {
        throw new GradleException("Release builds need Znamo's signing key. Missing in ~/.gradle/gradle.properties: \${missing.join(', ')}. See docs/android-release.md.")
    }
}
`

// Replaces exactly one match, or fails: if a new Expo template looks different,
// the build must stop rather than go out signed with the debug key.
function replaceOnce(source, pattern, replacement) {
  const matches = source.match(new RegExp(pattern.source, `${pattern.flags}g`)) ?? []
  if (matches.length !== 1) {
    throw new Error(
      `with-release-signing: expected one match for ${pattern} in android/app/build.gradle, found ${matches.length}. ` +
        "Expo's template probably changed; update mobile/plugins/with-release-signing.js.",
    )
  }
  return source.replace(pattern, replacement)
}

function signRelease(source) {
  // `prebuild` without --clean runs this again on its own output.
  if (source.includes("ZNAMO_ANDROID_STORE_FILE")) return source
  const withConfig = replaceOnce(source, /^ {4}signingConfigs \{\n/m, () => SIGNING_CONFIG)
  const withRelease = replaceOnce(
    withConfig,
    /(buildTypes \{[\s\S]*?\n {8}release \{[\s\S]*?signingConfig signingConfigs\.)debug/,
    (_match, before) => `${before}release`,
  )
  return withRelease + REQUIRE_KEY
}

module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("with-release-signing: android/app/build.gradle is no longer Groovy.")
    }
    mod.modResults.contents = signRelease(mod.modResults.contents)
    return mod
  })
