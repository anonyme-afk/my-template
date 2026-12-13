import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Database,
  FileText,
  Gauge,
  Image,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  Play,
  Sparkles,
  Video,
  Zap,
} from 'lucide-react'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CodeBlock } from '@/components/product'
import { useToast } from '@/lib/hooks'
import { CATEGORY_LABELS, getModel, relatedModels } from '@/data/models'
import type { Modality } from '@/data/models'
import { compact, num, perMillion } from '@/lib/utils'

const MODALITY_ICON: Record<Modality, typeof FileText> = {
  text: MessageSquare,
  image: Image,
  audio: Mic,
  video: Video,
  pdf: FileText,
}

const EXAMPLE = (slug: string) => `import { Vela } from "@vela/sdk";

const vela = new Vela();

const res = await vela.chat.completions.create({
  model: "${slug}",
  messages: [
    { role: "system", content: "You are a precise analyst." },
    { role: "user", content: "Compare the two contracts." },
  ],
});`

export default function ModelDetail() {
  const { slug = '' } = useParams()
  const model = getModel(slug)
  const [tab, setTab] = useState('overview')
  const { toast } = useToast()

  if (!model) {
    return (
      <MarketingLayout>
        <div className="container-page py-24">
          <div className="flex flex-col items-center gap-3 text-center">
            <Layers className="text-muted-foreground/60 size-7" aria-hidden />
            <h2 className="text-base font-medium">Model not found</h2>
            <p className="text-muted-foreground text-sm">The model you are looking for may have been renamed or removed.</p>
            <Button variant="outline" size="sm" asChild>
              <Link to="/models">Back to catalogue</Link>
            </Button>
          </div>
        </div>
      </MarketingLayout>
    )
  }

  const related = relatedModels(model)

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(model.id)
      toast(`Copied ${model.id}`, 'success')
    } catch {
      toast('Clipboard unavailable', 'error')
    }
  }

  return (
    <MarketingLayout>
      <div className="container-page pt-4">
        <Link to="/models" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors">
          <ArrowLeft className="size-3.5" aria-hidden /> All models
        </Link>
      </div>

      <header className="border-b py-7">
        <div className="container-page">
          <div className="flex flex-wrap items-start gap-4">
            <span className="bg-muted grid size-11 shrink-0 place-items-center rounded-lg border text-base font-semibold">
              {model.name.split(' ').slice(1, 2)[0]?.[0] ?? 'V'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tighter sm:text-[32px]">{model.name}</h1>
                <Badge variant={model.status === 'stable' ? 'success' : model.status === 'beta' ? 'warning' : 'info'} className="gap-1.5">
                  <span className="size-1.5 rounded-full bg-current" aria-hidden />
                  {model.status}
                </Badge>
                {model.categories.map((c) => (
                  <Badge key={c} variant="secondary" className="font-normal">
                    {CATEGORY_LABELS[c]}
                  </Badge>
                ))}
              </div>
              <p className="text-muted-foreground mt-1.5 max-w-[62ch] text-[15px]">{model.tagline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-muted-foreground text-xs">
                  by <strong className="text-foreground/80 font-medium">{model.creator}</strong> · released{' '}
                  {new Date(model.released).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors" onClick={copyId}>
                  {model.id}
                  <Copy className="size-3" aria-hidden />
                </button>
              </div>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <Button asChild>
                <Link to="/playground">
                  <Play /> Try in playground
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/docs">API reference</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid items-start gap-8 py-6 pb-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="capabilities">Capabilities</TabsTrigger>
              <TabsTrigger value="examples">Examples</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-5 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h2 className="text-[15px] font-semibold">About this model</h2>
                <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">{model.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { icon: Layers, label: 'Context', value: compact(model.context) },
                  { icon: Zap, label: 'Throughput', value: `${model.throughput} tok/s` },
                  { icon: Gauge, label: 'Latency p50', value: `${model.latencyP50} ms` },
                  { icon: Database, label: 'Max output', value: compact(model.maxOutput) },
                ].map((item) => (
                  <div key={item.label} className="bg-card flex flex-col gap-1.5 rounded-xl border p-4">
                    <span className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
                      {item.label}
                      <item.icon className="size-3.5" aria-hidden />
                    </span>
                    <span className="tnum text-base font-semibold tracking-tight">{item.value}</span>
                  </div>
                ))}
              </div>

              <div>
                <h2 className="mb-3 text-[15px] font-semibold">Benchmarks</h2>
                <Card className="gap-1 py-4">
                  <CardContent className="flex flex-col gap-1">
                    {model.benchmarks.map((b) => (
                      <div key={b.name} className="grid grid-cols-[92px_minmax(0,1fr)_44px] items-center gap-3 py-1.5 text-xs">
                        <span className="text-muted-foreground">{b.name}</span>
                        <div className="bg-muted h-1.5 overflow-hidden rounded-full" role="progressbar" aria-valuenow={b.score} aria-valuemin={0} aria-valuemax={100} aria-label={b.name}>
                          <span className="bg-brand block h-full rounded-full" style={{ width: `${b.score}%` }} />
                        </div>
                        <span className="tnum text-right font-medium">{b.score.toFixed(1)}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <p className="text-muted-foreground/80 mt-2 text-[11px]">
                  Scores are illustrative fixture data for this template, normalized 0–100.
                </p>
              </div>

              <div>
                <h2 className="mb-3 text-[15px] font-semibold">Modalities</h2>
                <div className="flex flex-wrap gap-6">
                  {(['input', 'output'] as const).map((dir) => (
                    <div key={dir} className="flex flex-col gap-2">
                      <span className="text-muted-foreground/70 text-[10px] tracking-[0.08em] uppercase">{dir}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {model.modalities[dir].map((m) => {
                          const Icon = MODALITY_ICON[m]
                          return (
                            <Badge key={m} variant="outline" className="h-6 gap-1.5 px-2.5 capitalize">
                              <Icon className="size-3" aria-hidden /> {m}
                            </Badge>
                          )
                        })}
                        {model.modalities[dir].length === 0 && <span className="text-muted-foreground/70 text-xs">—</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="mt-5 flex flex-col gap-5">
              <Card className="gap-0 overflow-hidden py-0">
                <CardHeader className="flex-row items-start justify-between gap-4 border-b py-4">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-sm">Token pricing</CardTitle>
                    <span className="text-muted-foreground text-xs">Per million tokens, billed monthly.</span>
                  </div>
                  <Badge variant="brand">Pay as you go</Badge>
                </CardHeader>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead>
                      <tr className="text-muted-foreground border-b text-left text-xs">
                        <th className="px-4 py-2.5 font-medium">Type</th>
                        <th className="px-4 py-2.5 text-right font-medium">Price / 1M</th>
                        <th className="px-4 py-2.5 text-right font-medium">1K requests*</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Input', perMillion(model.inputPrice), perMillion(model.inputPrice * 0.9)],
                        ['Cached input', model.cachedInputPrice ? perMillion(model.cachedInputPrice) : '—', model.cachedInputPrice ? perMillion(model.cachedInputPrice * 0.9) : '—'],
                        ['Output', model.outputPrice ? perMillion(model.outputPrice) : '—', model.outputPrice ? perMillion(model.outputPrice * 0.35) : '—'],
                      ].map(([label, price, per1k]) => (
                        <tr key={label} className="border-b last:border-b-0">
                          <td className="px-4 py-2.5">{label}</td>
                          <td className="tnum px-4 py-2.5 text-right">{price}</td>
                          <td className="tnum px-4 py-2.5 text-right">{per1k}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5">
                  <span className="text-muted-foreground text-[11px]">* Assuming 900 input and 350 output tokens per request.</span>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/pricing">
                      Volume discounts <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </Card>

              <div className="flex flex-col gap-2">
                <h2 className="text-[15px] font-semibold">How billing works</h2>
                <p className="text-muted-foreground max-w-[72ch] text-sm leading-relaxed">
                  Usage is metered per request and aggregated hourly. Batch requests are billed at
                  50% of the standard rate; cached input tokens are billed at the cached rate shown
                  above.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="capabilities" className="mt-5 flex flex-col gap-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {model.capabilities.map((c) => (
                  <div key={c} className="bg-card flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm">
                    <Check className="text-brand size-3.5" aria-hidden />
                    {c}
                  </div>
                ))}
              </div>
              <div className="bg-muted/50 flex gap-3 rounded-lg border p-4 text-sm leading-normal text-muted-foreground">
                <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <div>
                  <strong className="text-foreground font-medium">Zero retention.</strong> Prompts and
                  completions are not stored by default, and never used for training. Retention
                  windows can be configured per organization.
                </div>
              </div>
            </TabsContent>

            <TabsContent value="examples" className="mt-5 flex flex-col gap-4">
              <CodeBlock code={EXAMPLE(model.id)} language="typescript" />
              <div className="bg-muted/50 flex gap-3 rounded-lg border p-4 text-sm leading-normal text-muted-foreground">
                <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <div>
                  Want to iterate on a prompt? Open the{' '}
                  <Link to="/playground" className="text-brand hover:underline">
                    playground
                  </Link>{' '}
                  with this model pre-selected.
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-20">
          <Card className="gap-0 py-0">
            <CardHeader className="border-b py-3.5">
              <CardTitle className="text-xs font-medium tracking-[0.08em] uppercase text-muted-foreground">
                Pricing
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col py-2">
              {[
                ['Input', `${perMillion(model.inputPrice)} / 1M`],
                ['Cached input', model.cachedInputPrice ? `${perMillion(model.cachedInputPrice)} / 1M` : '—'],
                ['Output', model.outputPrice ? `${perMillion(model.outputPrice)} / 1M` : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 border-b py-2 text-xs last:border-b-0">
                  <span className="text-muted-foreground">{label}</span>
                  <strong className="tnum font-medium">{value}</strong>
                </div>
              ))}
              <Button variant="outline" size="sm" className="mt-3 w-full" asChild>
                <Link to="/dashboard/billing">Manage billing</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b py-3.5">
              <CardTitle className="text-xs font-medium tracking-[0.08em] uppercase text-muted-foreground">
                Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col py-2">
              {[
                ['Context window', num(model.context)],
                ['Max output', num(model.maxOutput)],
                ['Latency p50', `${model.latencyP50} ms`],
                ['Throughput', `${model.throughput} tok/s`],
                ['License', model.license],
                ['Model ID', model.id],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 border-b py-2 text-xs last:border-b-0">
                  <span className="text-muted-foreground">{label}</span>
                  <strong className={label === 'Model ID' ? 'truncate font-mono text-[10px] font-medium' : 'tnum text-right font-medium'}>{value}</strong>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b py-3.5">
              <CardTitle className="text-xs font-medium tracking-[0.08em] uppercase text-muted-foreground">
                Related models
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col px-4 py-1">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/models/${r.slug}`}
                  className="hover:text-foreground flex items-center gap-2.5 border-b py-2.5 text-xs transition-colors last:border-b-0"
                >
                  <span className="bg-muted grid size-[22px] shrink-0 place-items-center rounded-md border text-[10px] font-semibold">
                    {r.name.split(' ').slice(1, 2)[0]?.[0] ?? 'V'}
                  </span>
                  <span className="flex min-w-0 flex-col leading-tight">
                    <strong className="truncate font-medium">{r.name}</strong>
                    <span className="text-muted-foreground text-[10px]">{perMillion(r.inputPrice)} in</span>
                  </span>
                  <ArrowRight className="text-muted-foreground/50 ml-auto size-3 shrink-0" aria-hidden />
                </Link>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </MarketingLayout>
  )
}
