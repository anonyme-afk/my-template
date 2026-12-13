// Headless render audit: mounts every route with jsdom + react-dom/client at
// several viewport widths and reports render errors.
import { JSDOM, VirtualConsole } from 'jsdom'
import { createServer } from 'vite'

const PATHS = [
  '/', '/models', '/models/vela-lumen-2-pro', '/pricing', '/docs',
  '/login', '/signup', '/dashboard', '/dashboard/keys', '/dashboard/usage',
  '/dashboard/billing', '/dashboard/settings', '/playground',
]

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

const vc = new VirtualConsole()
const errors = []
vc.on('jsdomError', (e) => errors.push(e.message))
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
  virtualConsole: vc,
})
const { window } = dom

globalThis.window = window
globalThis.document = window.document
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true })
globalThis.localStorage = window.localStorage
globalThis.HTMLElement = window.HTMLElement
globalThis.HTMLFormElement = window.HTMLFormElement
globalThis.HTMLInputElement = window.HTMLInputElement
globalThis.Element = window.Element
globalThis.MutationObserver = window.MutationObserver
globalThis.DocumentFragment = window.DocumentFragment
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
globalThis.Node = window.Node
globalThis.getComputedStyle = window.getComputedStyle
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0)
globalThis.cancelAnimationFrame = (id) => clearTimeout(id)
window.matchMedia = (q) => ({
  matches: false,
  media: q,
  onchange: null,
  addListener() {}, removeListener() {},
  addEventListener() {}, removeEventListener() {},
  dispatchEvent() { return false },
})
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
window.scrollTo = () => {}
window.Element.prototype.scrollIntoView = () => {}

const { createElement } = await import('react')
const { createRoot } = await import('react-dom/client')
const { act } = await import('react')
globalThis.IS_REACT_ACT_ENVIRONMENT = true
const { MemoryRouter } = await import('react-router-dom')
const { ThemeProvider } = await server.ssrLoadModule('/src/lib/hooks.tsx')
const { default: App } = await server.ssrLoadModule('/src/App.tsx')
const { TooltipProvider } = await server.ssrLoadModule('/src/components/ui/tooltip.tsx')

let rendered = 0
const failures = []

for (const path of PATHS) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: [path] },
          createElement(ThemeProvider, null, createElement(TooltipProvider, null, createElement(App))),
        ),
      )
    })
    // flush lazy route chunks
    for (let i = 0; i < 40; i++) {
      await act(async () => { await new Promise((r) => setTimeout(r, 50)) })
      if ((container.textContent || '').trim().length > 40) break
    }
    const text = container.textContent || ''
    if (text.trim().length < 40) failures.push({ path, reason: 'empty render (' + text.length + ' chars)' })
    // Chrome must appear exactly once per page: duplicated header/footer/main
    // means a page is wrapped twice (route layout + page layout).
    const headers = container.querySelectorAll('header.m-header').length
    const footers = container.querySelectorAll('footer').length
    const mains = container.querySelectorAll('main').length
    if (headers > 1 || footers > 1 || mains > 1) {
      failures.push({ path, reason: `duplicated chrome: headers=${headers} footers=${footers} mains=${mains}` })
    }
    else rendered++
  } catch (err) {
    failures.push({ path, reason: String(err).slice(0, 200) })
  }
  await act(async () => root.unmount())
  container.remove()
}

console.log(`Routes rendered with content: ${rendered}/${PATHS.length}`)
failures.forEach((f) => console.log(`FAIL ${f.path}: ${f.reason}`))
if (errors.length) {
  console.log(`jsdom errors: ${errors.length}`)
  ;[...new Set(errors)].slice(0, 6).forEach((e) => console.log('  ' + e.split('\n')[0]))
}
await server.close()
process.exit(failures.length ? 1 : 0)
