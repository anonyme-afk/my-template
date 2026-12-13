import { useState } from 'react'
import {
  ArrowDownToLine,
  Check,
  CreditCard,
  Download,
  ExternalLink,
  Receipt,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/product'
import { useToast } from '@/lib/hooks'
import { invoices, usageDays } from '@/data/dashboard'
import { formatDate, usd } from '@/lib/utils'

const PLANS = [
  { name: 'Free', price: 0, blurb: '$5 starter credits · rate limited' },
  { name: 'Scale', price: 49, blurb: 'Volume pricing · caching · support' },
  { name: 'Enterprise', price: -1, blurb: 'Dedicated capacity · SSO · SLA' },
]

export default function Billing() {
  const [plan, setPlan] = useState('Scale')
  const [changeOpen, setChangeOpen] = useState(false)
  const [pendingPlan, setPendingPlan] = useState('Scale')
  const { toast } = useToast()

  const monthSpend = usageDays.slice(-28).reduce((s, d) => s + d.cost, 0)
  const limit = 500

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Billing"
        description="Plan, payment method and invoices for Northfield Studio."
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <a href="#invoices">
                <Receipt /> Invoices
              </a>
            </Button>
            <Button size="sm" onClick={() => setChangeOpen(true)}>
              <Sparkles /> Change plan
            </Button>
          </>
        }
      />

      <Tabs defaultValue="overview">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="payment">Payment method</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 flex flex-col gap-3">
          <Card className="gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                  {plan} plan <Badge variant="brand">Active</Badge>
                </h2>
                <p className="text-muted-foreground mt-0.5 text-xs">Renews on March 1, 2026 · billed monthly + usage</p>
              </div>
              <div className="text-right">
                <div className="tnum text-2xl font-semibold tracking-tighter">
                  {usd(monthSpend, 2)} <span className="text-muted-foreground text-xs font-normal tracking-normal">this cycle</span>
                </div>
                <div className="text-muted-foreground/80 text-[11px]">Projected {usd(monthSpend * 1.12, 2)}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-muted-foreground flex items-baseline justify-between gap-3 text-xs">
                <span>Monthly spend limit</span>
                <strong className="tnum text-foreground font-medium">
                  {usd(monthSpend, 2)} / {usd(limit, 0)}
                </strong>
              </div>
              <Progress value={(monthSpend / limit) * 100} aria-label="Monthly spend" />
              <div className="text-muted-foreground flex items-baseline justify-between gap-3 text-xs">
                <span>Resets in 11 days</span>
                <span>{usd(limit - monthSpend, 2)} remaining</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setChangeOpen(true)}>
                Adjust limit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => toast('Auto-recharge enabled')}>
                Auto-recharge: off
              </Button>
            </div>
          </Card>

          <div className="grid gap-3 md:grid-cols-2">
            <Card className="gap-3 p-5">
              <h3 className="text-sm font-semibold">Current payment method</h3>
              <div className="bg-muted/50 flex items-center gap-3 rounded-md border p-3">
                <span className="bg-foreground text-background grid h-[26px] w-[38px] shrink-0 place-items-center rounded-sm text-[9px] font-bold tracking-wide">
                  VISA
                </span>
                <div className="flex min-w-0 flex-col leading-tight">
                  <strong className="text-xs">Visa ending 4242</strong>
                  <span className="text-muted-foreground text-[11px]">Expires 08 / 2028</span>
                </div>
                <Badge variant="success" className="ml-auto h-5 gap-1.5">
                  <span className="size-1.5 rounded-full bg-current" aria-hidden /> default
                </Badge>
              </div>
            </Card>

            <Card className="gap-3 p-5">
              <h3 className="text-sm font-semibold">Billing details</h3>
              <dl className="flex flex-col text-xs">
                {[
                  ['Company', 'Northfield Studio, Inc.'],
                  ['Tax ID', 'US-84-2931004'],
                  ['Address', 'San Francisco, CA'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-3 border-b py-2 last:border-b-0">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="tnum text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>

          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="flex-row items-center justify-between border-b py-3.5">
              <div>
                <CardTitle className="text-sm">Recent invoices</CardTitle>
                <p className="text-muted-foreground mt-0.5 text-[11px]">Paid automatically at the start of each cycle</p>
              </div>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                    <th className="px-4 py-2.5 font-medium">Invoice</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 3).map((inv) => (
                    <tr key={inv.id} className="border-b last:border-b-0">
                      <td className="px-4 py-2.5 font-mono text-[11px]">{inv.id}</td>
                      <td className="px-4 py-2.5">{formatDate(inv.date)}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'open' ? 'warning' : 'secondary'} className="h-5 gap-1.5">
                          <span className="size-1.5 rounded-full bg-current" aria-hidden />
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="tnum px-4 py-2.5 text-right">{usd(inv.amount, 2)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <Button variant="ghost" size="icon-sm" aria-label={`Download ${inv.id}`} onClick={() => toast(`Invoice ${inv.id} downloaded`)}>
                          <Download />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" id="invoices" className="mt-4">
          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b py-3.5">
              <div>
                <CardTitle className="text-sm">All invoices</CardTitle>
                <p className="text-muted-foreground mt-0.5 text-[11px]">PDF copies are kept for seven years</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => toast('CSV export queued')}>
                <ArrowDownToLine /> Export CSV
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                    <th className="px-4 py-2.5 font-medium">Invoice</th>
                    <th className="px-4 py-2.5 font-medium">Description</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-muted/40 border-b transition-colors last:border-b-0">
                      <td className="px-4 py-2.5 font-mono text-[11px]">{inv.id}</td>
                      <td className="px-4 py-2.5">{inv.description}</td>
                      <td className="px-4 py-2.5">{formatDate(inv.date)}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'open' ? 'warning' : 'secondary'} className="h-5 gap-1.5">
                          <span className="size-1.5 rounded-full bg-current" aria-hidden />
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="tnum px-4 py-2.5 text-right">{usd(inv.amount, 2)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <Button variant="ghost" size="icon-sm" aria-label={`Download ${inv.id}`} onClick={() => toast(`Invoice ${inv.id} downloaded`)}>
                          <Download />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="payment" className="mt-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <Card className="gap-4 p-5">
              <div>
                <h3 className="text-sm font-semibold">Card on file</h3>
                <p className="text-muted-foreground mt-0.5 text-xs">Charged on the first of each month.</p>
              </div>
              <div className="bg-muted/50 flex items-center gap-3 rounded-md border p-3">
                <span className="bg-foreground text-background grid h-[26px] w-[38px] shrink-0 place-items-center rounded-sm text-[9px] font-bold tracking-wide">
                  VISA
                </span>
                <div className="flex flex-col leading-tight">
                  <strong className="text-xs">Visa ending 4242</strong>
                  <span className="text-muted-foreground text-[11px]">Expires 08 / 2028</span>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <Label htmlFor="card-number">Card number</Label>
                  <Input id="card-number" placeholder="4242 4242 4242 4242" inputMode="numeric" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-name">Name on card</Label>
                  <Input id="card-name" placeholder="Ada Northfield" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-exp">Expiry</Label>
                  <Input id="card-exp" placeholder="MM / YY" inputMode="numeric" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-cvc">CVC</Label>
                  <Input id="card-cvc" placeholder="123" inputMode="numeric" />
                </div>
              </div>
              <Button size="sm" className="self-start" onClick={() => toast('Payment method updated', 'success')}>
                <CreditCard /> Update card
              </Button>
            </Card>

            <Card className="gap-3 p-5">
              <h3 className="text-sm font-semibold">Billing address</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-company">Company</Label>
                  <Input id="b-company" defaultValue="Northfield Studio, Inc." />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-country">Country</Label>
                  <Select defaultValue="US">
                    <SelectTrigger id="b-country" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">United States</SelectItem>
                      <SelectItem value="FR">France</SelectItem>
                      <SelectItem value="JP">Japan</SelectItem>
                      <SelectItem value="DE">Germany</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-city">City</Label>
                  <Input id="b-city" defaultValue="San Francisco" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-zip">Postal code</Label>
                  <Input id="b-zip" defaultValue="94107" />
                </div>
              </div>
              <div className="bg-muted/50 text-muted-foreground mt-1 flex gap-3 rounded-lg border p-3.5 text-sm leading-normal">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                <div>Card details are tokenized. Vela never stores raw card numbers.</div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={changeOpen} onOpenChange={setChangeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change plan</DialogTitle>
            <DialogDescription>Upgrades apply immediately; downgrades at the end of the cycle.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {PLANS.map((p) => (
              <button
                key={p.name}
                onClick={() => setPendingPlan(p.name)}
                aria-pressed={pendingPlan === p.name}
                className={`flex items-center gap-3 rounded-md border p-3 text-left transition-colors ${pendingPlan === p.name ? 'border-foreground' : 'hover:border-foreground/20'}`}
              >
                <span className={`grid size-4 shrink-0 place-items-center rounded-full border ${pendingPlan === p.name ? 'border-foreground' : 'border-input'}`}>
                  {pendingPlan === p.name && <Check className="size-2.5" aria-hidden />}
                </span>
                <span className="flex flex-1 flex-col leading-tight">
                  <strong className="text-sm">{p.name}</strong>
                  <span className="text-muted-foreground text-[11px]">{p.blurb}</span>
                </span>
                <span className="text-sm font-medium">
                  {p.price < 0 ? 'Custom' : p.price === 0 ? 'Free' : `$${p.price}/mo`}
                </span>
              </button>
            ))}
          </div>
          <p className="text-muted-foreground/80 flex items-center gap-1 text-[11px]">
            <ExternalLink className="size-3" aria-hidden /> Usage is billed separately on every plan.
          </p>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setChangeOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPlan(pendingPlan)
                setChangeOpen(false)
                toast(`Switched to the ${pendingPlan} plan`, 'success')
              }}
            >
              Confirm change
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <span hidden>
        <CardContent />
      </span>
    </div>
  )
}
