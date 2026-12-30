# Fonts

The desktop's two fonts, for the phone app (`src/theme/fonts.ts` loads them):
Inter for text and Manrope for headings and the name in the logo. Each is one
variable font file with every weight, in Latin and Cyrillic. The desktop's own
files are woff2, which React Native can't read.

- Source: [google/fonts](https://github.com/google/fonts), `ofl/inter/Inter[opsz,wght].ttf`
  and `ofl/manrope/Manrope[wght].ttf`, downloaded 2026-12-27, renamed, otherwise unchanged.
- SHA-256:
  - `inter/Inter.ttf`: `29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031`
  - `manrope/Manrope.ttf`: `3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6`
- License: SIL Open Font License 1.1 (`OFL.txt` beside each file).
