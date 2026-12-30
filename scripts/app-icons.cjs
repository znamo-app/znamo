// Makes every app icon from build/logo.svg, the logo (the same file as the
// website's): run `npx electron scripts/app-icons.cjs` after changing it, and
// commit the PNGs. Electron draws them, so nothing else needs installing.
// electron-builder makes the .icns and .ico itself from the ones in build/.

const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..')
const logo = fs.readFileSync(path.join(ROOT, 'build/logo.svg'), 'utf8')
const [tile] = logo.match(/<rect width="100" height="100"[^>]*\/>/)
const FOREST = tile.match(/fill="([^"]+)"/)[1]
const shapes = logo.replace(tile, '')
const white = shapes.replace(/fill="#[^"]+"/g, 'fill="#FFFFFF"')

// `scale`: the drawing's size within the image, centred.
const ICONS = [
  // macOS leaves a margin around an icon: 824 of 1024.
  { file: 'build/icon-mac.png', scale: 824 / 1024, size: 1024, svg: logo },
  // Windows and Linux.
  { file: 'build/icon.png', scale: 1, size: 1024, svg: logo },
  // The window's own (Windows, Linux) and the page's.
  { file: 'public/icon.png', scale: 1, size: 512, svg: logo },
  { file: 'public/favicon.png', scale: 1, size: 64, svg: logo },
  // The phone rounds the corners itself: a full square, not transparent.
  { background: FOREST, file: 'mobile/assets/icon.png', scale: 1, size: 1024, svg: shapes },
  { file: 'mobile/assets/favicon.png', scale: 1, size: 48, svg: logo },
  { file: 'mobile/assets/splash-icon.png', scale: 0.6, size: 1024, svg: logo },
  // Android crops an adaptive icon to any shape; only the middle circle, 66
  // of 108, always shows, and the four shapes just fit in it at 0.68.
  { background: FOREST, file: 'mobile/assets/android-icon-background.png', scale: 1, size: 512, svg: null },
  { file: 'mobile/assets/android-icon-foreground.png', scale: 0.68, size: 512, svg: shapes },
  { file: 'mobile/assets/android-icon-monochrome.png', scale: 0.68, size: 432, svg: white },
]

// Runs in the page.
async function draw({ background, scale, size, svg }) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d', { alpha: !background })
  if (background) {
    context.fillStyle = background
    context.fillRect(0, 0, size, size)
  }
  if (svg) {
    const drawn = size * scale
    const image = new Image()
    image.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', `<svg width="${drawn}" height="${drawn}" `))}`
    await image.decode()
    context.drawImage(image, (size - drawn) / 2, (size - drawn) / 2, drawn, drawn)
  }
  return canvas.toDataURL('image/png')
}

app.whenReady().then(async () => {
  try {
    const window = new BrowserWindow({ show: false })
    await window.loadURL('data:text/html,')
    for (const { file, ...icon } of ICONS) {
      const url = await window.webContents.executeJavaScript(`(${draw})(${JSON.stringify(icon)})`)
      fs.writeFileSync(path.join(ROOT, file), Buffer.from(url.split(',')[1], 'base64'))
      console.log(`✔ ${file} (${icon.size} px)`)
    }
    app.exit(0)
  } catch (error) {
    console.error(error)
    app.exit(1)
  }
})
