import { useMemo, useState } from 'react'
import { Download, Search, TrendingDown, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Chart, Donut, Legend } from '@/components/Chart'
import { PageHeader } from '@/components/product'
import { requestLogs, usageByModel, usageDays } from '@/data/dashboard'
import { compact, usd } from '@/lib/utils'

const RANGES = ['7d', '14d', '30d'] as const
type Range = (typeof RANGES)[number]
const METRICS = ['Requests', 'Tokens', 'Cost'] as const
type Metric = (typeof METRICS)[number]
const STATUS_FILTERS = ['All', 'ok', 'cached', 'error'] as const

export default function Usage() {
  const [range, setRange] = useState<Range>('30d')
  const [metric, setMetric] = useState<Metric>('Requests')
  const [status, setStatus] = useState<(typeof STATUS_FILTERS)[number]>('All')
  const [query, setQuery] = useState('')

  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30
  const slice = usageDays.slice(-days)

  const total = (key: Metric) =>
    slice.reduce((sum, d) => {
      if (key === 'Requests') return sum + d.requests
      if (key === 'Tokens') return sum + d.inputTokens + d.outputTokens
      return sum + d.cost
    }, 0)

  const current = total(metric)
  const previous = usageDays.slice(-days * 2, -days).reduce((sum, d) => {
    if (metric === 'Requests') return sum + d.requests
    if (metric === 'Tokens') return sum + d.inputTokens + d.outputTokens
    return sum + d.cost
  }, 0)
  const change = previous > 0 ? ((current - previous) / previous) * 100 : 0

  const logs = useMemo(
    () =>
      requestLogs.filter((log) => {
        if (status !== 'All' && log.status !== status) return false
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return log.model.toLowerCase().includes(q) || log.id.toLowerCase().includes(q) || log.endpoint.includes(q)
      }),
    [status, query],
  )

  const series =
    metric === 'Requests'
      ? [{ name: 'Requests', values: slice.map((d) => d.requests) }]
      : metric === 'Tokens'
        ? [
            { name: 'Input', values: slice.map((d) => d.inputTokens) },
            { name: 'Output', values: slice.map((d) => d.outputTokens), color: 'var(--chart-2)' },
          ]
        : [{ name: 'Cost', values: slice.map((d) => d.cost), color: 'var(--chart-3)' }]

  const format = (v: number) => (metric === 'Cost' ? usd(v, 2) : compact(v))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Usage & analytics"
        description="Token consumption, spend attribution and request-level logs."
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
            <Button variant="outline" size="sm">
              <Download /> Export CSV
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {METRICS.map((m) => {
          const value = total(m)
          const delta = m === metric ? change : 3.4
          return (
            <button
              key={m}
              onClick={() => setMetric(m)}
              aria-pressed={metric === m}
              className={`bg-card flex min-w-0 flex-col gap-2 rounded-xl border p-4 text-left transition-colors ${metric === m ? 'border-foreground' : 'hover:border-foreground/20'}`}
            >
              <span className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
                {m}
                <Badge variant={delta >= 0 ? 'success' : 'destructive'} className="h-4 px-1.5 text-[10px]">
                  {delta >= 0 ? <TrendingUp className="size-2.5" aria-hidden /> : <TrendingDown className="size-2.5" aria-hidden />}
                  {Math.abs(delta).toFixed(1)}%
                </Badge>
              </span>
              <span className="tnum text-xl leading-none font-semibold tracking-tight">
                {m === 'Cost' ? usd(value, 0) : compact(value)}
              </span>
            </button>
          )
        })}
        <div className="bg-card flex min-w-0 flex-col gap-2 rounded-xl border p-4">
          <span className="text-muted-foreground text-xs">Avg. cost / 1K req</span>
          <span className="tnum text-xl leading-none font-semibold tracking-tight">
            {usd((total('Cost') / Math.max(1, total('Requests'))) * 1000, 2)}
          </span>
        </div>
      </div>

      <Card className="gap-0 p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">{metric} over time</h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              Last {days} days · compared with the previous {days} days
            </p>
          </div>
          <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="Metric">
            {METRICS.map((m) => (
              <button
                key={m}
                aria-pressed={metric === m}
                onClick={() => setMetric(m)}
                className={
                  metric === m
                    ? 'bg-background text-foreground h-6 rounded-sm px-2 text-[11px] font-medium shadow-xs'
                    : 'text-muted-foreground h-6 rounded-sm px-2 text-[11px] font-medium'
                }
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <Chart
          kind="area"
          ariaLabel={`${metric} over time`}
          labels={slice.map((d) => d.date.slice(5))}
          series={series}
          formatValue={format}
          height={230}
        />
        <div className="mt-3 border-t pt-3">
          <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? `var(--chart-${i + 1})` }))} />
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="gap-0 p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">Spend by model</h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">Attribution this period</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Donut
              segments={usageByModel.map((m, i) => ({ value: m.cost, color: `var(--chart-${(i % 4) + 1})`, label: m.model }))}
              centerLabel={usd(usageByModel.reduce((s, m) => s + m.cost, 0), 0)}
            />
            <div className="flex min-w-[160px] flex-1 flex-col gap-2">
              {usageByModel.map((m, i) => (
                <div key={m.model} className="flex items-center gap-2 text-xs">
                  <span className="size-2 shrink-0 rounded-[2px]" style={{ background: `var(--chart-${(i % 4) + 1})` }} />
                  <span className="truncate flex-1">{m.model}</span>
                  <span className="tnum text-muted-foreground">{usd(m.cost, 2)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="gap-0 p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">Requests by status</h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">Health over the selected window</p>
          </div>
          <Chart
            kind="bar"
            stacked
            ariaLabel="Requests by status"
            labels={slice.slice(-10).map((d) => d.date.slice(5))}
            series={[
              { name: 'ok', values: slice.slice(-10).map((d) => Math.round(d.requests * 0.94)) },
              { name: 'cached', values: slice.slice(-10).map((d) => Math.round(d.requests * 0.05)), color: 'var(--chart-2)' },
              { name: 'error', values: slice.slice(-10).map((d) => Math.round(d.requests * 0.005)), color: 'var(--chart-3)' },
            ]}
            formatValue={(v) => compact(v)}
            height={180}
          />
          <div className="mt-3 border-t pt-3">
            <Legend
              items={[
                { label: 'ok', color: 'var(--chart-1)' },
                { label: 'cached', color: 'var(--chart-2)' },
                { label: 'error', color: 'var(--chart-3)' },
              ]}
            />
          </div>
        </Card>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b py-3.5">
          <CardTitle className="text-sm">Request log</CardTitle>
          <p className="text-muted-foreground mt-0.5 text-[11px]">
            {logs.length} of {requestLogs.length} recent requests
          </p>
        </CardHeader>
        <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          <div className="relative min-w-[160px] max-w-[280px] flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              className="h-8 pl-9 text-xs"
              placeholder="Filter by model, id or endpoint…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter requests"
            />
          </div>
          <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="Status filter">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={
                  status === s
                    ? 'bg-background text-foreground h-6 rounded-sm px-2 text-[11px] font-medium shadow-xs'
                    : 'text-muted-foreground h-6 rounded-sm px-2 text-[11px] font-medium'
                }
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                <th className="px-4 py-2.5 font-medium">Request</th>
                <th className="px-4 py-2.5 font-medium">Endpoint</th>
                <th className="px-4 py-2.5 font-medium">Model</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 text-right font-medium">Latency</th>
                <th className="px-4 py-2.5 text-right font-medium">Tokens</th>
                <th className="px-4 py-2.5 text-right font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/40 border-b transition-colors last:border-b-0">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{log.id}</td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{log.endpoint}</td>
                  <td className="px-4 py-2.5">{log.model}</td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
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
          {logs.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <Search className="text-muted-foreground/60 size-6" aria-hidden />
              <h4 className="text-sm font-medium">No requests match</h4>
              <p className="text-muted-foreground text-sm">Adjust the filters or clear the search.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
