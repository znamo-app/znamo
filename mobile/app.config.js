// The phone app's version is the desktop app's: the root package.json, which
// releases set (semantic-release). Everything else is in app.json, which Expo
// passes in here.
const { version } = require("../package.json")

// Android installs an update only if this number isn't lower than the installed
// app's, so it's worked out from the version: 0.3.0 → 3000, 1.2.3 → 1002003.
function versionCode(version) {
  const parts = /^(\d+)\.(\d{1,3})\.(\d{1,3})$/.exec(version)
  if (!parts) throw new Error(`Can't make an Android version code from "${version}": expected x.y.z.`)
  const [major, minor, patch] = parts.slice(1).map(Number)
  return major * 1_000_000 + minor * 1_000 + patch
}

module.exports = ({ config }) => ({
  ...config,
  version,
  android: { ...config.android, versionCode: versionCode(version) },
})
