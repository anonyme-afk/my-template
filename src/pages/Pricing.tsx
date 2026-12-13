import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, HelpCircle } from 'lucide-react'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { models } from '@/data/models'
import { cn, perMillion } from '@/lib/utils'

const PLANS = [
  {
    name: 'Free',
    tag: 'For prototypes',
    price: 0,
    period: 'forever',
    cta: 'Start free',
    features: ['$5 in starter credits', 'All models, rate limited', 'Community support', '3 API keys'],
  },
  {
    name: 'Scale',
    tag: 'For products',
    price: 49,
    period: '/ month + usage',
    cta: 'Choose Scale',
    featured: true,
    features: [
      'Volume pricing on all models',
      'Prompt caching enabled',
      'Spend limits per key',
      'Email support, 1 business day',
      'Unlimited API keys',
    ],
  },
  {
    name: 'Enterprise',
    tag: 'For platforms',
    price: -1,
    period: 'annual',
    cta: 'Talk to sales',
    features: [
      'Dedicated capacity',
      'SSO, SCIM and audit logs',
      'Committed-use discounts',
      'Private networking',
      'Named support engineer',
    ],
  },
]

const FAQ = [
  { q: 'How is usage billed?', a: 'Per token, per model, metered hourly and invoiced monthly. There is no per-request fee, and failed requests are not billed.' },
  { q: 'Do you charge for cached tokens?', a: 'Cached input tokens are billed at a discounted rate (typically 90% less than standard input) and output is billed as usual.' },
  { q: 'Can I cap spending?', a: 'Yes. Set a monthly limit per key or per organization in the dashboard. Requests are rejected once the limit is reached.' },
  { q: 'Which models are included?', a: 'Every model in the catalogue is available on every plan. Plans differ in rate limits, features and support, not in model access.' },
  { q: 'Is there a batch discount?', a: 'Batch requests processed within 24 hours are billed at 50% of the standard rate on all paid plans.' },
]

export default function Pricing() {
  const [tab, setTab] = useState('plans')
  const [annual, setAnnual] = useState(false)

  const formatPrice = (price: number, featured: boolean) => {
    if (price < 0) return 'Custom'
    if (price === 0) return '$0'
    const value = featured && annual ? 42 : price
    return `$${value}`
  }

  return (
    <MarketingLayout>
      <header className="border-b py-9 sm:py-12">
        <div className="container-page">
          <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl">Pricing</h1>
          <p className="text-muted-foreground mt-2 max-w-[62ch] text-[15px]">
            Transparent per-token pricing. No platform fee, no minimum commitment.
          </p>
        </div>
      </header>

      <div className="container-page py-8 sm:py-12">
        <div className="mb-6 flex justify-center">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="plans">Plans</TabsTrigger>
              <TabsTrigger value="models">Models</TabsTrigger>
              <TabsTrigger value="faq">FAQ</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {tab === 'plans' && (
          <>
            <div className="mb-6 flex items-center justify-center">
              <div className="bg-muted inline-flex rounded-lg border p-0.5" role="group" aria-label="Billing period">
                <button
                  aria-pressed={!annual}
                  onClick={() => setAnnual(false)}
                  className={cn('h-7 rounded-md px-3 text-xs font-medium transition-colors', !annual ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                >
                  Monthly
                </button>
                <button
                  aria-pressed={annual}
                  onClick={() => setAnnual(true)}
                  className={cn('h-7 rounded-md px-3 text-xs font-medium transition-colors', annual ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                >
                  Annual −15%
                </button>
              </div>
            </div>

            <div className="mx-auto grid max-w-[1000px] items-start gap-4 md:grid-cols-3">
              {PLANS.map((plan) => (
                <Card
                  key={plan.name}
                  className={cn('gap-4 p-5', plan.featured && 'border-foreground shadow-md')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{plan.name}</h3>
                      <p className="text-muted-foreground mt-0.5 text-xs">{plan.tag}</p>
                    </div>
                    {plan.featured && <Badge>Popular</Badge>}
                  </div>

                  <div className="flex items-baseline gap-1">
                    <strong className="tnum text-2xl font-semibold tracking-tighter">{formatPrice(plan.price, Boolean(plan.featured))}</strong>
                    <span className="text-muted-foreground text-xs">{plan.period}</span>
                  </div>

                  <Button variant={plan.featured ? 'default' : 'outline'} className="w-full" asChild>
                    <Link to={plan.name === 'Enterprise' ? '/login' : '/signup'}>
                      {plan.cta}
                      {plan.name !== 'Enterprise' && <ArrowRight />}
                    </Link>
                  </Button>

                  <ul className="flex flex-col gap-2 border-t pt-3 text-xs text-muted-foreground">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 leading-normal">
                        <Check className="text-brand mt-0.5 size-3 shrink-0" aria-hidden /> {f}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </>
        )}

        {tab === 'models' && (
          <Card className="mx-auto max-w-[1000px] gap-0 overflow-hidden py-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Model pricing</h3>
                <p className="text-muted-foreground mt-0.5 text-xs">Per million tokens. Cached input is billed separately.</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/models">Browse catalogue</Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                    <th className="px-4 py-2.5 font-medium">Model</th>
                    <th className="px-4 py-2.5 font-medium">Creator</th>
                    <th className="px-4 py-2.5 text-right font-medium">Input</th>
                    <th className="px-4 py-2.5 text-right font-medium">Cached</th>
                    <th className="px-4 py-2.5 text-right font-medium">Output</th>
                  </tr>
                </thead>
                <tbody>
                  {models.map((m) => (
                    <tr key={m.id} className="hover:bg-muted/40 border-b transition-colors last:border-b-0">
                      <td className="px-4 py-2.5">
                        <Link to={`/models/${m.slug}`} className="font-medium hover:underline">
                          {m.name}
                        </Link>
                      </td>
                      <td className="text-muted-foreground px-4 py-2.5">{m.creator}</td>
                      <td className="tnum px-4 py-2.5 text-right">{perMillion(m.inputPrice)}</td>
                      <td className="tnum px-4 py-2.5 text-right">{m.cachedInputPrice ? perMillion(m.cachedInputPrice) : '—'}</td>
                      <td className="tnum px-4 py-2.5 text-right">{m.outputPrice ? perMillion(m.outputPrice) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === 'faq' && (
          <div className="mx-auto max-w-[720px]">
            <Accordion>
              {FAQ.map((item) => (
                <AccordionItem key={item.q}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent className="max-w-[68ch] leading-relaxed">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="text-muted-foreground mt-6 flex items-center gap-2 text-xs">
              <HelpCircle className="size-3.5" aria-hidden />
              Something else?{' '}
              <Link to="/docs" className="text-brand hover:underline">
                Read the docs
              </Link>{' '}
              or contact support.
            </div>
          </div>
        )}
      </div>
    </MarketingLayout>
  )
}
