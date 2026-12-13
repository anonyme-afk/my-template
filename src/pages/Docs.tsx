import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Info, Search, Terminal } from 'lucide-react'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CodeBlock } from '@/components/product'
import { chatParams, chatResponse, codeSamples, docNav, languageTabs, type Language } from '@/data/docs'
import { cn } from '@/lib/utils'
import { site } from '@/config/site'

export default function Docs() {
  const [lang, setLang] = useState<Language>('cURL')
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState('chat-completions')

  const flat = useMemo(
    () => docNav.flatMap((section) => section.items.map((item) => ({ ...item, section: section.title }))),
    [],
  )

  const visibleNav = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return docNav
    return docNav
      .map((section) => ({ ...section, items: section.items.filter((i) => i.title.toLowerCase().includes(q)) }))
      .filter((section) => section.items.length > 0)
  }, [query])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const els = flat
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (els.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length > 0) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [flat])

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <MarketingLayout>
      <header className="border-b py-9 sm:py-12">
        <div className="container-page flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl">Documentation</h1>
            <p className="text-muted-foreground mt-2 text-[15px]">Everything you need to call Vela from your product.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/dashboard/keys">Get an API key</Link>
            </Button>
            <Button asChild>
              <Link to="/playground">
                <Terminal /> Playground
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container-page grid items-start gap-8 py-8 pb-16 lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_180px]">
        {/* Sidebar */}
        <aside className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] flex-col gap-5 overflow-y-auto pr-2 lg:flex" aria-label="Documentation navigation">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              placeholder="Search docs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search documentation"
              className="pl-9"
            />
          </div>
          {visibleNav.map((group) => (
            <div key={group.id}>
              <h4 className="text-muted-foreground/70 mb-2 text-[10px] font-medium tracking-[0.08em] uppercase">{group.title}</h4>
              <ul className="border-l">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={cn(
                        '-ml-px flex items-center gap-2 border-l px-3 py-1.5 text-sm transition-colors',
                        activeId === item.id
                          ? 'border-foreground text-foreground font-medium'
                          : 'text-muted-foreground hover:border-border-strong hover:text-foreground border-transparent',
                      )}
                      onClick={(e) => {
                        e.preventDefault()
                        jump(item.id)
                      }}
                    >
                      {item.title}
                      {item.method && (
                        <Badge variant="outline" className="ml-auto h-4 px-1 font-mono text-[9px] font-semibold">
                          {item.method}
                        </Badge>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        {/* Mobile doc nav */}
        <div className="flex flex-col gap-3 lg:hidden">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input placeholder="Search docs…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search documentation" className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {flat.filter((i) => !query || i.title.toLowerCase().includes(query.toLowerCase())).slice(0, 10).map((item) => (
              <Button key={item.id} variant="outline" size="sm" onClick={() => jump(item.id)} className="h-7 text-xs">
                {item.title}
              </Button>
            ))}
          </div>
        </div>

        {/* Body */}
        <main className="flex min-w-0 flex-col gap-8">
          <section id="introduction" className="flex scroll-mt-24 flex-col gap-3">
            <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase">
              <span className="bg-border h-px w-3.5" aria-hidden /> Get started
            </span>
            <h2 className="text-2xl font-semibold tracking-tight">Introduction</h2>
            <p className="text-muted-foreground max-w-[72ch] text-[15px] leading-relaxed">
              The Vela API gives you access to every model in the catalogue through one
              OpenAI-compatible interface. Send JSON, get JSON back.
            </p>
            <CodeBlock code={site.apiBase} language="base url" />
            <div className="bg-muted/50 flex gap-3 rounded-lg border p-4 text-sm leading-normal text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <div>
                <strong className="text-foreground font-medium">Authentication.</strong> Pass your key as a
                bearer token: <code className="bg-muted rounded border px-1.5 py-px font-mono text-xs">Authorization: Bearer $VELA_API_KEY</code>.
                Keys are created in the dashboard.
              </div>
            </div>
          </section>

          <section id="quickstart" className="flex scroll-mt-24 flex-col gap-3 border-t pt-8">
            <h2 className="text-xl font-semibold tracking-tight">Quickstart</h2>
            <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">Three steps to your first completion.</p>
            <div className="flex flex-col gap-3">
              {[
                { n: 1, title: 'Create an API key', body: 'Open the dashboard, go to API keys and create one. Copy it once — it is not shown again.' },
                { n: 2, title: 'Install the SDK', body: 'npm install @vela/sdk  ·  or pip install vela' },
                { n: 3, title: 'Send a request', body: 'Call chat.completions.create with any model id from the catalogue.' },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-3">
                  <span className="bg-muted grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-medium">{step.n}</span>
                  <div>
                    <strong className="text-sm">{step.title}</strong>
                    <p className="text-muted-foreground mt-0.5 text-sm">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Tabs value={lang} onValueChange={(v) => setLang(v as Language)} className="mt-1">
              <TabsList>
                {languageTabs.map((t) => (
                  <TabsTrigger key={t} value={t}>
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <CodeBlock code={codeSamples[lang]} language={lang.toLowerCase()} />
          </section>

          <section id="chat-completions" className="flex scroll-mt-24 flex-col gap-3 border-t pt-8">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">Chat completions</h2>
              <Badge variant="outline" className="font-mono text-[10px]">POST</Badge>
            </div>
            <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">
              <code className="bg-muted rounded border px-1.5 py-px font-mono text-xs">POST /v1/chat/completions</code> creates a
              model response for a conversation. Messages alternate between user, assistant and tool roles.
            </p>

            <h3 className="mt-2 text-sm font-semibold">Request body</h3>
            <div className="overflow-hidden rounded-md border text-xs">
              <div className="bg-muted/60 text-muted-foreground grid grid-cols-[148px_84px_minmax(0,1fr)] gap-3 border-b px-3 py-2 text-[10px] tracking-[0.06em] uppercase max-sm:hidden">
                <span>Field</span>
                <span>Type</span>
                <span>Description</span>
              </div>
              {chatParams.map((p) => (
                <div key={p.name} className="grid grid-cols-1 gap-1 border-b px-3 py-2.5 last:border-b-0 sm:grid-cols-[148px_84px_minmax(0,1fr)] sm:gap-3">
                  <span className="font-mono break-anywhere text-foreground">
                    {p.name}
                    {p.required && <sup className="text-destructive ml-1 text-[9px]">req</sup>}
                  </span>
                  <span className="text-muted-foreground font-mono text-[11px]">{p.type}</span>
                  <span className="text-muted-foreground leading-normal">
                    {p.description}
                    {p.default && (
                      <>
                        {' '}Default <code className="bg-muted rounded border px-1 font-mono text-[11px]">{p.default}</code>.
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>

            <h3 className="mt-2 text-sm font-semibold">Response</h3>
            <CodeBlock code={chatResponse} language="json" />
          </section>

          <section id="embeddings" className="flex scroll-mt-24 flex-col gap-3 border-t pt-8">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">Embeddings</h2>
              <Badge variant="outline" className="font-mono text-[10px]">POST</Badge>
            </div>
            <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">
              <code className="bg-muted rounded border px-1.5 py-px font-mono text-xs">POST /v1/embeddings</code> returns a
              vector for each input. Dimensions can be truncated with the dimensions parameter on
              models that support it.
            </p>
            <CodeBlock
              language="json"
              code={`{
  "model": "vela-embed-3",
  "input": ["The quick brown fox", "Le renard brun rapide"],
  "dimensions": 1024
}`}
            />
          </section>

          <section id="errors" className="flex scroll-mt-24 flex-col gap-3 border-t pt-8">
            <h2 className="text-xl font-semibold tracking-tight">Errors</h2>
            <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">
              The API uses conventional HTTP status codes with a JSON error body.
            </p>
            <div className="overflow-hidden rounded-md border text-xs">
              {[
                ['401', 'invalid_api_key', 'The key is missing, revoked or malformed.'],
                ['402', 'insufficient_credit', 'The organization has no remaining balance.'],
                ['429', 'rate_limit_exceeded', 'Too many requests; honour the Retry-After header.'],
                ['500', 'server_error', 'Retry with exponential backoff.'],
              ].map(([status, code, meaning]) => (
                <div key={code} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-b px-3 py-2.5 last:border-b-0 sm:grid-cols-[64px_180px_minmax(0,1fr)]">
                  <span className="font-mono text-foreground">{status}</span>
                  <span className="text-muted-foreground font-mono text-[11px]">{code}</span>
                  <span className="text-muted-foreground col-span-2 leading-normal sm:col-span-1">{meaning}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm leading-normal text-muted-foreground">
              <AlertTriangle className="text-warning mt-0.5 size-3.5 shrink-0" aria-hidden />
              <div>
                <strong className="text-foreground font-medium">Retries.</strong> The SDK retries 429 and
                5xx responses twice by default with exponential backoff.
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <Button variant="outline" size="sm" asChild>
              <Link to="/models">Model catalogue</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/playground">
                Open playground <ArrowRight />
              </Link>
            </Button>
          </div>
        </main>

        {/* On this page */}
        <aside className="sticky top-20 hidden flex-col gap-2 text-xs xl:flex" aria-label="On this page">
          <h4 className="text-muted-foreground/70 text-[10px] font-medium tracking-[0.08em] uppercase">On this page</h4>
          {flat.slice(0, 6).map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={cn(
                'border-l pl-3 leading-snug transition-colors',
                activeId === item.id ? 'border-foreground text-foreground' : 'text-muted-foreground hover:text-foreground border-border',
              )}
              onClick={(e) => {
                e.preventDefault()
                jump(item.id)
              }}
            >
              {item.title}
            </a>
          ))}
        </aside>
      </div>
    </MarketingLayout>
  )
}
