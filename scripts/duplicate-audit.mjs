// Detects duplicated adjacent text in the rendered DOM of every route:
// two sibling-ish text nodes showing the same string back to back.
import { JSDOM, VirtualConsole } from 'jsdom'
import { createServer } from 'vite'

const PATHS = [
  '/', '/models', '/models/vela-vision-1', '/models/vela-lumen-2-pro', '/pricing', '/docs',
  '/login', '/signup', '/dashboard', '/dashboard/keys', '/dashboard/usage',
  '/dashboard/billing', '/dashboard/settings', '/playground',
]

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const vc = new VirtualConsole()
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  url: 'http://localhost/', pretendToBeVisual: true, virtualConsole: vc,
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
window.matchMedia = (q) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false } })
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
const { TooltipProvider } = await server.ssrLoadModule('/src/components/ui/tooltip.tsx')
const { default: App } = await server.ssrLoadModule('/src/App.tsx')

let found = 0
for (const path of PATHS) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => {
    root.render(createElement(MemoryRouter, { initialEntries: [path] },
      createElement(ThemeProvider, null, createElement(TooltipProvider, null, createElement(App)))))
  })
  for (let i = 0; i < 20; i++) {
    await act(async () => { await new Promise((r) => setTimeout(r, 50)) })
    if ((container.textContent || '').trim().length > 40) break
  }

  // Walk text-bearing leaf elements in document order.
  const leaves = [...container.querySelectorAll('*')].filter(
    (el) => el.children.length === 0 && (el.textContent || '').trim(),
  )
  const dups = []
  for (let i = 1; i < leaves.length; i++) {
    const a = leaves[i - 1].textContent.trim()
    const b = leaves[i].textContent.trim()
    // Only a real duplicate when both leaves belong to the same parent block.
    const sameParent = leaves[i - 1].parentElement === leaves[i].parentElement
    if (sameParent && a && a === b && a.length > 1) {
      // Ignore intentional repeats inside sr-only or nested identical wrappers.
      if (leaves[i - 1].closest('.sr-only') || leaves[i].closest('.sr-only')) continue
      const where = (el) => {
        const bits = []
        let n = el
        for (let d = 0; n && d < 4; d++, n = n.parentElement) bits.push(n.tagName.toLowerCase() + (n.className ? '.' + n.className.toString().split(' ')[0] : ''))
        return bits.join('<')
      }
      dups.push(`"${a}"  ${where(leaves[i - 1])}  ||  ${where(leaves[i])}`)
    }
  }
  if (dups.length) {
    found += dups.length
    console.log(`\n${path}`)
    dups.forEach((d) => console.log('  ' + d))
  }
  await act(async () => root.unmount())
  container.remove()
}
console.log(`\nTotal adjacent duplicates: ${found}`)
await server.close()
