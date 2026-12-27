// Builds the signed Android app people can install: `npm run build:apk`, into
// mobile/dist/. Needs Znamo's signing key: docs/android-release.md.
import { execFileSync, spawnSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const mobile = fileURLToPath(new URL("..", import.meta.url))
// A failed step has already printed why: stop there, without a Node stack trace.
const run = (command, args, cwd = mobile) => {
  const { status, error } = spawnSync(command, args, { cwd, stdio: "inherit" })
  if (error) console.error(error.message)
  if (status !== 0) process.exit(status ?? 1)
}

const sdk = process.env.ANDROID_HOME
if (!sdk || !existsSync(join(sdk, "build-tools"))) {
  console.error("ANDROID_HOME must point to the Android SDK (with build-tools installed).")
  process.exit(1)
}

run("npm", ["run", "bundle:worker"])
// --clean: a release never carries leftovers of an older generated project.
run("npx", ["expo", "prebuild", "--platform", "android", "--clean", "--no-install"])
// Phones and tablets only: the x86 builds are for emulators.
run("./gradlew", [":app:assembleRelease", "-PreactNativeArchitectures=armeabi-v7a,arm64-v8a"], join(mobile, "android"))

const built = join(mobile, "android/app/build/outputs/apk/release/app-release.apk")
const buildTools = readdirSync(join(sdk, "build-tools")).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1)
const certificate = execFileSync(join(sdk, "build-tools", buildTools, "apksigner"), ["verify", "--print-certs", built], {
  encoding: "utf8",
})
if (certificate.includes("CN=Android Debug")) {
  console.error("The app is signed with the public debug key. Don't share it.")
  process.exit(1)
}

const { expo } = JSON.parse(readFileSync(join(mobile, "app.json"), "utf8"))
const output = join(mobile, "dist", `Znamo-Android-${expo.version}-${expo.android.versionCode}.apk`)
mkdirSync(join(mobile, "dist"), { recursive: true })
copyFileSync(built, output)
console.log(`\n${certificate.trim()}\n\nReady to share: ${output}`)
