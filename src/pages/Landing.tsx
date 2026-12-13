import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  ChevronRight,
  CircleCheck,
  Code2,
  Cpu,
  Database,
  FileCheck2,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Quote,
  ScrollText,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Timer,
  Workflow,
  Zap,
} from 'lucide-react'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SectionHead } from '@/components/product'
import { models } from '@/data/models'
import { compact, perMillion } from '@/lib/utils'

const FEATURES = [
  { icon: Layers, title: 'One API, every model', body: 'OpenAI-compatible endpoints across first-party and partner models. Swap a model id, keep your code.' },
  { icon: Shield, title: 'Enterprise controls', body: 'SSO, role-based access, spend limits per key and audit logs. SOC 2 Type II and zero retention by default.' },
  { icon: Gauge, title: 'Predictable latency', body: 'Regional routing, automatic failover and cached prefixes. Median 210 ms first token on Flash.' },
  { icon: Database, title: 'Prompt caching', body: 'Cache long system prompts and documents. Cached input tokens cost up to 90% less.' },
  { icon: Workflow, title: 'Built for agents', body: 'Native tool calling, structured output and parallel function execution in a single request.' },
  { icon: ScrollText, title: 'Observability', body: 'Per-request logs, token accounting and cost attribution by key, model or environment.' },
]

const LOGOS = ['Northfield', 'Halcyon', 'Meridian Bank', 'Ostrom', 'Palewind', 'Kestrel Labs']

const QUOTES = [
  {
    body: 'We shipped our document assistant in a week. Moving between Flash and Pro is a single config change, and the cost dashboard finally matches finance’s numbers.',
    name: 'Rin Takahashi',
    role: 'Staff Engineer · Halcyon',
  },
  {
    body: 'The playground is where our PMs prototype now. They hand me a prompt that already works instead of a vague idea.',
    name: 'Malik Osei',
    role: 'Founding Engineer · Ostrom',
  },
  {
    body: 'Caching plus the spend limits per key got us through procurement in one meeting. That has never happened before.',
    name: 'Sofia Marchetti',
    role: 'Head of Platform · Meridian Bank',
  },
]

type Token = { t: string; c?: string }
const CODE: Token[][] = [
  [{ t: 'import' , c: 'tok-k' }, { t: ' { Vela } ' }, { t: 'from', c: 'tok-k' }, { t: ' "@vela/sdk"', c: 'tok-s' }, { t: ';' }],
  [],
  [{ t: 'const', c: 'tok-k' }, { t: ' vela = ' }, { t: 'new', c: 'tok-k' }, { t: ' Vela({ apiKey: process.env.' }, { t: 'VELA_API_KEY', c: 'tok-n' }, { t: ' });' }],
  [],
  [{ t: 'const', c: 'tok-k' }, { t: ' res = ' }, { t: 'await', c: 'tok-k' }, { t: ' vela.chat.completions.' }, { t: 'create', c: 'tok-f' }, { t: '({', }],
  [{ t: '  model: ' }, { t: '"vela-lumen-2-flash"', c: 'tok-s' }, { t: ',' }],
  [{ t: '  messages: [{ role: ' }, { t: '"user"', c: 'tok-s' }, { t: ', content: ' }, { t: '"Summarize."', c: 'tok-s' }, { t: ' }],' }],
  [{ t: '});' }],
]

const HERO_CODE: Token[][] = [
  [{ t: 'const', c: 'tok-k' }, { t: ' res = ' }, { t: 'await', c: 'tok-k' }, { t: ' vela.chat.' }, { t: 'create', c: 'tok-f' }, { t: '({', }],
  [{ t: '  model: ' }, { t: '"vela-lumen-2-pro"', c: 'tok-s' }, { t: ',' }],
  [{ t: '  stream: ' }, { t: 'true', c: 'tok-k' }, { t: ',' }],
  [{ t: '  messages: [{ role: ' }, { t: '"user"', c: 'tok-s' }, { t: ',' }],
  [{ t: '    content: ' }, { t: '"Analyze Q4 report"', c: 'tok-s' }, { t: ' }],' }],
  [{ t: '});' }],
]

const TOKEN_CLASS: Record<string, string> = {
  'tok-k': 'text-foreground font-medium',
  'tok-s': 'text-brand',
  'tok-f': 'text-chart-2',
  'tok-n': 'text-chart-3',
  'tok-c': 'text-muted-foreground',
}

function CodeLines({ lines }: { lines: Token[][] }) {
  return (
    <pre className="overflow-x-auto font-mono text-xs leading-[1.9]">
      <code>
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre">
            {line.length === 0 ? '\u00a0' : line.map((tok, j) => (
              <span key={j} className={tok.c ? TOKEN_CLASS[tok.c] : 'text-muted-foreground'}>{tok.t}</span>
            ))}
          </div>
        ))}
      </code>
    </pre>
  )
}

function HeroConsole() {
  return (
    <div className="bg-card mx-auto mt-12 w-full max-w-[940px] overflow-hidden rounded-xl border text-left shadow-md">
      <div className="bg-muted/60 text-muted-foreground flex h-10 items-center gap-2 border-b px-3 text-xs">
        <span className="flex gap-1.5" aria-hidden>
          <i className="bg-border size-2 rounded-full" />
          <i className="bg-border size-2 rounded-full" />
          <i className="bg-border size-2 rounded-full" />
        </span>
        <span className="ml-2 flex gap-1 overflow-hidden">
          <span className="bg-background text-foreground rounded-sm border px-2 py-0.5 whitespace-nowrap">completion.ts</span>
          <span className="rounded-sm px-2 py-0.5 whitespace-nowrap">usage.json</span>
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap">
          <CircleCheck className="text-brand size-3" aria-hidden /> 200 OK · 812 ms
        </span>
      </div>
      <div className="grid md:grid-cols-[1.15fr_1fr]">
        <div className="overflow-x-auto border-b p-4 md:border-r md:border-b-0">
          <CodeLines lines={HERO_CODE} />
        </div>
        <div className="flex min-w-0 flex-col gap-2 p-4 text-xs">
          <div className="text-muted-foreground flex items-center justify-between border-b border-dashed pb-2">
            <span>Response</span>
            <span className="font-mono">lumen-2-pro</span>
          </div>
          {[
            ['First token', '312 ms'],
            ['Output tokens', '1,284'],
            ['Cached input', '72%'],
            ['Cost', '$0.0124'],
          ].map(([k, v]) => (
            <div key={k} className="text-muted-foreground flex items-center justify-between gap-3">
              <span>{k}</span>
              <b className="text-foreground tnum font-medium">{v}</b>
            </div>
          ))}
          <div className="bg-muted/60 text-muted-foreground mt-2 rounded-sm border px-3 py-2.5 leading-normal">
            Q4 revenue grew 18.2% quarter over quarter, driven mainly by…
            <span className="animate-pulse">▍</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  const featured = models.filter((m) => m.featured)

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="relative overflow-hidden border-b pb-14 pt-14 sm:pt-20">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-wide relative">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
            <Link
              to="/models"
              className="bg-card text-muted-foreground inline-flex h-7 items-center gap-2 rounded-full border pr-1 pl-2.5 text-xs shadow-xs transition-colors hover:border-foreground/20"
            >
              <strong className="text-foreground font-medium">New</strong> Atlas 1 Max with extended thinking
              <span className="bg-muted text-muted-foreground inline-flex h-5 items-center gap-0.5 rounded-full px-2 text-[11px]">
                Read more <ChevronRight className="size-3" aria-hidden />
              </span>
            </Link>

            <h1 className="text-[clamp(2.4rem,5.6vw,4.1rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
              The model platform for <span className="text-muted-foreground">builders</span>.
            </h1>

            <p className="text-muted-foreground max-w-[54ch] text-[15px] leading-relaxed sm:text-base">
              Every frontier model behind one API, with the infrastructure, caching and controls you
              need to put AI in production.
            </p>

            <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
              <Button size="xl" asChild>
                <Link to="/signup">
                  Start building <ArrowRight />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link to="/docs">
                  <Terminal /> Read the docs
                </Link>
              </Button>
            </div>

            <p className="text-muted-foreground text-xs">No credit card required · $5 in free credits</p>
          </div>

          <HeroConsole />
        </div>
      </section>

      {/* Logo strip */}
      <section className="border-b py-6" aria-label="Customers">
        <div className="container-wide flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <span className="text-muted-foreground text-xs whitespace-nowrap">Trusted by engineering teams at</span>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10">
            {LOGOS.map((logo) => (
              <span
                key={logo}
                className="text-muted-foreground hover:text-foreground text-[15px] font-semibold tracking-[-0.03em] whitespace-nowrap opacity-80 transition-colors hover:opacity-100"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-wide py-14 sm:py-20" id="about">
        <SectionHead
          eyebrow="Platform"
          title="Everything around the model, handled."
          description="Inference is the easy part. Vela gives you the routing, caching, controls and accounting that a real product needs."
        />
        <div className="bg-border mt-10 grid gap-px overflow-hidden rounded-xl border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="bg-background flex min-h-[172px] flex-col gap-2 p-6">
              <span className="bg-card mb-1 grid size-7 place-items-center rounded-md border">
                <feature.icon className="size-3.5" aria-hidden />
              </span>
              <h3 className="text-sm font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-normal">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Model snapshot */}
      <section className="container-wide pb-14 sm:pb-20" id="models">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.12fr]">
          <div className="flex flex-col gap-4">
            <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase">
              <span className="bg-border h-px w-3.5" aria-hidden /> Model catalogue
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-[34px] sm:leading-[1.15]">
              Compare every model on the numbers that matter.
            </h2>
            <p className="text-muted-foreground max-w-[52ch] text-[15px] leading-relaxed">
              Context windows, per-million pricing, modalities and measured latency side by side.
              Filter the catalogue and open any model for full specs.
            </p>
            <ul className="flex flex-col gap-2.5">
              {[
                'Transparent per-token pricing, no platform fee',
                'Input, output and cached-input rates listed separately',
                'Latency and throughput measured on the same cluster',
              ].map((item) => (
                <li key={item} className="text-muted-foreground flex items-start gap-2.5 text-sm">
                  <Check className="text-brand mt-0.5 size-3.5 shrink-0" aria-hidden /> {item}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/models">
                  Browse models <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/pricing">Pricing</Link>
              </Button>
            </div>
          </div>

          <Card className="gap-0 overflow-hidden p-4 shadow-sm">
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b px-2 pb-2.5 text-[10px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
              <span>Model</span>
              <span className="text-right">Context</span>
              <span className="text-right">In / Out</span>
            </div>
            <div className="flex flex-col divide-y">
              {featured.map((model) => (
                <Link key={model.id} to={`/models/${model.slug}`} className="hover:bg-muted/60 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-sm px-2 py-2.5 text-xs transition-colors">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="bg-muted grid size-[22px] shrink-0 place-items-center rounded-md border text-[10px] font-semibold">
                      {model.name.split(' ')[1]?.[0] ?? 'V'}
                    </span>
                    <strong className="truncate font-medium">{model.name}</strong>
                  </span>
                  <span className="text-muted-foreground tnum text-right">{compact(model.context)}</span>
                  <span className="text-muted-foreground tnum text-right">
                    {perMillion(model.inputPrice)} / {perMillion(model.outputPrice)}
                  </span>
                </Link>
              ))}
            </div>
            <Link to="/models" className="text-brand mt-1 flex items-center justify-between border-t px-2 pt-3 text-xs hover:underline">
              View all {models.length} models <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </Card>
        </div>
      </section>

      {/* Metrics band */}
      <section className="grid grid-cols-2 border-y sm:grid-cols-4" aria-label="Platform metrics">
        {[
          ['99.98%', 'Rolling 90-day uptime'],
          ['210 ms', 'Median first token · Flash'],
          ['42B', 'Tokens served per month'],
          ['1M', 'Max context window'],
        ].map(([value, label], i) => (
          <div key={label} className={`flex flex-col gap-1 px-5 py-6 ${i % 2 === 0 ? 'border-r' : ''} ${i < 2 ? 'border-b sm:border-b-0' : ''} ${i === 2 ? 'sm:border-r' : ''} ${i < 3 ? 'sm:border-r' : ''}`}>
            <strong className="tnum text-2xl font-semibold tracking-tighter sm:text-[32px]">{value}</strong>
            <span className="text-muted-foreground text-xs">{label}</span>
          </div>
        ))}
      </section>

      {/* Developer split */}
      <section className="container-wide py-14 sm:py-20" id="developers">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.12fr]">
          <div className="order-2 flex flex-col gap-4 lg:order-1">
            <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase">
              <span className="bg-border h-px w-3.5" aria-hidden /> Developer experience
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-[34px] sm:leading-[1.15]">
              Familiar API. Nothing to relearn.
            </h2>
            <p className="text-muted-foreground max-w-[52ch] text-[15px] leading-relaxed">
              The REST surface mirrors what you already know, so existing SDKs and tooling work with
              a base URL change. Typed SDKs for TypeScript and Python ship with the reference docs.
            </p>
            <ul className="flex flex-col gap-2.5">
              {[
                'OpenAI-compatible request and response shapes',
                'Streaming, tool calling and JSON mode out of the box',
                'Per-key spend limits and usage attribution',
              ].map((item) => (
                <li key={item} className="text-muted-foreground flex items-start gap-2.5 text-sm">
                  <Check className="text-brand mt-0.5 size-3.5 shrink-0" aria-hidden /> {item}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/docs">
                  <Code2 /> API documentation
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/playground">
                  <Sparkles /> Try the playground
                </Link>
              </Button>
            </div>
          </div>

          <div className="order-1 flex flex-col gap-2 lg:order-2">
            <div className="bg-muted/40 overflow-hidden rounded-lg border">
              <div className="bg-card text-muted-foreground flex items-center justify-between border-b px-3 py-2 text-xs">
                <span className="font-mono">app/summarize.ts</span>
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch className="size-3" aria-hidden /> main
                </span>
              </div>
              <div className="p-4">
                <CodeLines lines={CODE} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Timer, label: 'p50 latency', value: '210 ms' },
                { icon: Zap, label: 'throughput', value: '312 tok/s' },
                { icon: Lock, label: 'retention', value: 'Zero' },
              ].map((item) => (
                <div key={item.label} className="bg-card flex flex-col gap-0.5 rounded-md border p-3">
                  <item.icon className="text-muted-foreground size-3.5" aria-hidden />
                  <strong className="mt-1 text-sm">{item.value}</strong>
                  <span className="text-muted-foreground text-[10px] tracking-[0.06em] uppercase">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quotes */}
      <section className="container-wide pb-14 sm:pb-20" id="customers">
        <SectionHead eyebrow="Customers" title="Teams ship faster on Vela." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUOTES.map((quote) => (
            <figure key={quote.name} className="bg-card flex flex-col justify-between gap-5 rounded-lg border p-5">
              <Quote className="text-muted-foreground/60 size-4" aria-hidden />
              <blockquote className="text-sm leading-relaxed">{quote.body}</blockquote>
              <figcaption className="text-muted-foreground flex items-center gap-2.5 text-xs">
                <span className="bg-muted grid size-7 place-items-center rounded-full border text-[10px] font-semibold">
                  {quote.name.split(' ').map((w) => w[0]).join('')}
                </span>
                <span>
                  <strong className="text-foreground block font-medium">{quote.name}</strong>
                  {quote.role}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="container-wide pb-14 sm:pb-20" id="security">
        <div className="bg-card flex flex-wrap items-center gap-6 rounded-xl border p-5">
          <div className="flex min-w-[220px] flex-1 items-center gap-3">
            <span className="bg-card grid size-7 place-items-center rounded-md border">
              <Shield className="size-3.5" aria-hidden />
            </span>
            <div>
              <h3 className="text-sm font-semibold">Security by default</h3>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Zero data retention, regional processing and audited access.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {['SOC 2 Type II', 'GDPR', 'HIPAA ready', 'Zero retention'].map((item) => (
              <Badge key={item} variant="outline" className="h-6 gap-1.5 px-2.5 text-xs">
                <FileCheck2 className="size-3" aria-hidden /> {item}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-wide pb-14 sm:pb-20">
        <div className="bg-card flex flex-wrap items-center justify-between gap-6 rounded-xl border p-6 sm:p-10">
          <div>
            <h2 className="max-w-[22ch] text-2xl font-semibold tracking-tight text-balance sm:text-[32px]">
              Start with $5 in credits.
            </h2>
            <p className="text-muted-foreground mt-2 max-w-[48ch] text-sm">
              Create a key, send your first request in under a minute, and scale when you are ready.
              No credit card required.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" asChild>
              <Link to="/signup">
                Create account <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/docs">Read docs</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Infrastructure strip */}
      <section className="container-wide pb-12">
        <div className="grid gap-4 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Globe, label: 'Global edge', value: '12 regions' },
            { icon: Server, label: 'Compute', value: 'Dedicated clusters' },
            { icon: Cpu, label: 'Hardware', value: 'Accelerated inference' },
            { icon: Boxes, label: 'Models', value: `${models.length} available` },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              <item.icon className="text-muted-foreground size-3.5" aria-hidden />
              <div className="flex flex-col leading-tight">
                <span className="text-muted-foreground text-[10px] tracking-[0.06em] uppercase">{item.label}</span>
                <span className="text-xs font-medium">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </MarketingLayout>
  )
}
