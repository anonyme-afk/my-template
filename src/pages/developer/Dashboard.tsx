import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CircleDollarSign,
  Clock,
  CreditCard,
  Gauge,
  KeyRound,
  Plus,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Chart, Legend } from '@/components/Chart'
import { activity, apiKeys, demoNow, requestLogs, usageByModel, usageDays } from '@/data/dashboard'
import { compact, relativeTime, usd } from '@/lib/utils'
import { PageHeader } from '@/components/product'

const RANGES = ['7d', '14d', '30d'] as const

export default function Dashboard() {
  const [range, setRange] = useState<(typeof RANGES)[number]>('30d')
  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30
  const slice = usageDays.slice(-days)
  const requests = slice.reduce((s, d) => s + d.requests, 0)
  const cost = slice.reduce((s, d) => s + d.cost, 0)
  const tokens = slice.reduce((s, d) => s + d.inputTokens + d.outputTokens, 0)

  const stats = [
    { label: 'Requests', value: compact(requests), badge: '12.4%', tone: 'success' as const },
    { label: 'Tokens', value: compact(tokens), badge: compact(tokens), tone: 'secondary' as const },
    { label: 'Spend', value: usd(cost, 0), badge: '8.1%', tone: 'warning' as const },
    { label: 'Error rate', value: '0.42%', badge: 'healthy', tone: 'success' as const },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Overview"
        description="Traffic, spend and recent activity for the Northfield Studio workspace."
        actions={
          <>
            <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="Date range">
              {RANGES.map((r) => (
                <button
                  key={r}
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                  className={
                    range === r
                      ? 'bg-background text-foreground h-7 rounded-sm px-2.5 text-xs font-medium shadow-xs'
                      : 'text-muted-foreground hover:text-foreground h-7 rounded-sm px-2.5 text-xs font-medium'
                  }
                >
                  {r}
                </button>
              ))}
            </div>
            <Button size="sm" asChild>
              <Link to="/playground">
                <Sparkles /> New request
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card flex min-w-0 flex-col gap-2 rounded-xl border p-4">
            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
              <span className="truncate">{s.label}</span>
              <Badge variant={s.tone} className="h-4 px-1.5 text-[10px]">
                {s.tone === 'success' && s.badge !== 'healthy' && <TrendingUp className="size-2.5" aria-hidden />}
                {s.tone === 'secondary' && <Zap className="size-2.5" aria-hidden />}
                {s.badge}
              </Badge>
            </div>
            <div className="tnum text-xl leading-none font-semibold tracking-tight">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.7fr_1fr]">
        <Card className="gap-0 p-4">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Requests &amp; spend</h3>
              <p className="text-muted-foreground mt-0.5 text-[11px]">Daily volume over the last {days} days</p>
            </div>
            <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="Metric">
              <button className="bg-background text-foreground h-6 rounded-sm px-2 text-[11px] font-medium shadow-xs">Traffic</button>
              <button className="text-muted-foreground h-6 rounded-sm px-2 text-[11px] font-medium">Cost</button>
            </div>
          </div>
          <Chart
            kind="area"
            ariaLabel="Daily requests"
            labels={slice.map((d) => d.date.slice(5))}
            series={[{ name: 'Requests', values: slice.map((d) => d.requests) }]}
            formatValue={(v) => `${compact(v)} req`}
            height={200}
          />
          <div className="mt-3 flex flex-wrap gap-4 border-t pt-3">
            <Legend items={[{ label: 'Requests', color: 'var(--chart-1)', value: compact(requests) }]} />
            <Legend items={[{ label: 'Spend', color: 'var(--chart-3)', value: usd(cost, 0) }]} />
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex-row items-center justify-between border-b py-3.5">
            <div>
              <CardTitle className="text-sm">Recent activity</CardTitle>
              <p className="text-muted-foreground mt-0.5 text-[11px]">Workspace events</p>
            </div>
            <Button variant="ghost" size="icon-sm" asChild aria-label="Settings">
              <Link to="/dashboard/settings">
                <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col px-4 py-1">
            {activity.map((item) => (
              <div key={item.id} className="flex items-center gap-3 border-b py-2.5 text-xs last:border-b-0">
                <span className="bg-muted text-muted-foreground grid size-[26px] shrink-0 place-items-center rounded-md border">
                  {item.kind === 'key' ? <KeyRound className="size-3" aria-hidden /> : item.kind === 'invoice' ? <CreditCard className="size-3" aria-hidden /> : item.kind === 'limit' ? <Gauge className="size-3" aria-hidden /> : item.kind === 'member' ? <CircleDollarSign className="size-3" aria-hidden /> : <Zap className="size-3" aria-hidden />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <strong className="truncate font-medium">{item.title}</strong>
                  <span className="text-muted-foreground truncate text-[11px]">{item.detail}</span>
                </span>
                <span className="text-muted-foreground/70 shrink-0 text-[11px] whitespace-nowrap">{relativeTime(item.at, demoNow)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex-row items-center justify-between border-b py-3.5">
            <div>
              <CardTitle className="text-sm">Usage by model</CardTitle>
              <p className="text-muted-foreground mt-0.5 text-[11px]">Share of requests this period</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard/usage">
                Analytics <ArrowUpRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 py-4">
            {usageByModel.map((m, i) => (
              <div key={m.model}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{m.model}</span>
                  <span className="text-muted-foreground tnum">
                    {compact(m.requests)} · {usd(m.cost, 0)}
                  </span>
                </div>
                <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                  <span className="block h-full rounded-full" style={{ width: `${m.share}%`, background: `var(--chart-${(i % 4) + 1})` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex-row items-center justify-between border-b py-3.5">
            <div>
              <CardTitle className="text-sm">API keys</CardTitle>
              <p className="text-muted-foreground mt-0.5 text-[11px]">{apiKeys.filter((k) => k.status === 'active').length} active</p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/keys">
                <Plus /> Manage
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 py-4">
            {apiKeys.slice(0, 3).map((key) => (
              <div key={key.id} className="flex items-center gap-2.5 text-xs">
                <span className="bg-muted text-muted-foreground grid size-[26px] shrink-0 place-items-center rounded-md border">
                  <KeyRound className="size-3" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <strong className="truncate font-medium">{key.name}</strong>
                  <span className="text-muted-foreground truncate font-mono text-[10px]">{key.masked.slice(0, 22)}…</span>
                </span>
                <span className="text-muted-foreground/70 shrink-0 text-[11px]">{key.lastUsed ? relativeTime(key.lastUsed, demoNow) : 'never'}</span>
              </div>
            ))}
          </CardContent>
          <div className="bg-muted/50 flex items-center justify-between gap-3 border-t px-4 py-2.5">
            <span className="text-muted-foreground text-[11px]">Keys are scoped to this workspace</span>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard/keys">All keys</Link>
            </Button>
          </div>
        </Card>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b py-3.5">
          <div>
            <CardTitle className="text-sm">Recent requests</CardTitle>
            <p className="text-muted-foreground mt-0.5 text-[11px]">Last hour of traffic</p>
          </div>
          <div className="flex gap-3 text-[11px]">
            {(['ok', 'cached', 'error'] as const).map((s) => (
              <span key={s} className="text-muted-foreground inline-flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${s === 'ok' ? 'bg-brand' : s === 'cached' ? 'bg-chart-2' : 'bg-destructive'}`} aria-hidden />
                {s}
              </span>
            ))}
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                <th className="px-4 py-2.5 font-medium">Request</th>
                <th className="px-4 py-2.5 font-medium">Model</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 text-right font-medium">Latency</th>
                <th className="px-4 py-2.5 text-right font-medium">Tokens</th>
                <th className="px-4 py-2.5 text-right font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              {requestLogs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/40 border-b transition-colors last:border-b-0">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{log.id}</td>
                  <td className="px-4 py-2.5">{log.model}</td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
                      <span className={`size-1.5 rounded-full ${log.status === 'ok' ? 'bg-brand' : log.status === 'cached' ? 'bg-chart-2' : 'bg-destructive'}`} aria-hidden />
                      {log.status}
                    </span>
                  </td>
                  <td className="tnum px-4 py-2.5 text-right">{log.latency} ms</td>
                  <td className="tnum px-4 py-2.5 text-right">{log.tokens.toLocaleString()}</td>
                  <td className="tnum px-4 py-2.5 text-right">{usd(log.cost, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5">
          <span className="text-muted-foreground inline-flex items-center gap-1.5 text-[11px]">
            <Clock className="size-3" aria-hidden /> Updated 12 seconds ago
          </span>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard/usage">Full analytics</Link>
          </Button>
        </div>
      </Card>
    </div>
  )
}
