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

/**
 * Reads the rendered page and reports any adjacent duplicated text plus the
 * heading seen twice in the same view (the bug we fixed earlier). Captures are
 * only trusted when this comes back clean.
 */
async function inspect(page) {
  return page.evaluate(() => {
    const leaves = [...document.querySelectorAll('#root *')].filter(
      (el) => el.children.length === 0 && (el.textContent || '').trim(),
    )
    const dups = []
    for (let i = 1; i < leaves.length; i++) {
      const a = leaves[i - 1].textContent.trim()
      const b = leaves[i].textContent.trim()
      if (a && a === b && a.length > 1 && leaves[i - 1].parentElement === leaves[i].parentElement) {
        dups.push(a)
      }
    }
    const headings = [...document.querySelectorAll('h1, h2')].map((h) => h.textContent.trim())
    const repeatedHeading = headings.find((h, i) => h && headings.indexOf(h) !== i) ?? null
    return { dups: [...new Set(dups)], repeatedHeading, chars: document.getElementById('root').textContent.trim().length }
  })
}

const problems = []

for (const [name, path] of PAGES) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const report = await inspect(page)
  if (report.dups.length || report.repeatedHeading || report.chars < 60) {
    problems.push({ name, path, ...report })
  }
  console.log(
    'checked ' + name.padEnd(14) + ' chars=' + String(report.chars).padEnd(6) +
      ' dups=' + report.dups.length + ' repeatedHeading=' + (report.repeatedHeading ?? 'none'),
  )
  // Capture the viewport, not the full scroll height, so each shot stays readable.
  const file = `${outDir}/${name}${mobile ? '-mobile' : ''}.png`
  await page.screenshot({ path: file })
  console.log('saved', file)
}

await browser.close()
if (problems.length) {
  console.error('PROBLEMS FOUND:')
  for (const p of problems) console.error(JSON.stringify(p))
  process.exit(1)
}
console.log('All pages clean: no duplicates, no repeated headings.')
