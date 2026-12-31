// Metro, Expo's defaults plus the shared packages (SLJ-187). The phone uses
// them by path, not as npm workspace members (decided 2026-12-16): mobile/
// keeps its own install, and tsconfig `paths` map @znamo/brand, @znamo/course,
// @znamo/locales, @znamo/p2p and @znamo/profile to ../packages/*/src. Metro only sees files
// in folders it watches, so it watches those. The packages it imports have no
// dependencies but each other (and lint keeps their imports extension-free), so
// nothing else is needed.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders = ["brand", "course", "locales", "p2p", "profile"].map((name) => path.resolve(__dirname, "../packages", name, "src"));

module.exports = config;
