// Captures every route with Playwright (Chromium) from the production build.
// Usage: node scripts/screenshots.mjs [--mobile]
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4174'
const outDir = 'docs/screenshots'
const mobile = process.argv.includes('--mobile')

const PAGES = [
  ['landing', '/'],
  ['models', '/models'],
  ['model-detail', '/models/vela-lumen-2-pro'],
  ['playground', '/playground'],
  ['docs', '/docs'],
  ['pricing', '/pricing'],
  ['dashboard', '/dashboard'],
  ['api-keys', '/dashboard/keys'],
  ['usage', '/dashboard/usage'],
  ['billing', '/dashboard/billing'],
  ['settings', '/dashboard/settings'],
  ['sign-in', '/login'],
  ['sign-up', '/signup'],
]

await mkdir(outDir, { recursive: true })
// Prefer an installed Chrome when the bundled browser is not downloaded.
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || undefined,
  executablePath: process.env.CHROME_PATH || undefined,
})
const context = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: 'light',
})
const page = await context.newPage()

for (const [name, path] of PAGES) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  // Capture the viewport, not the full scroll height, so each shot stays readable.
  const file = `${outDir}/${name}${mobile ? '-mobile' : ''}.png`
  await page.screenshot({ path: file })
  console.log('saved', file)
}

await browser.close()
