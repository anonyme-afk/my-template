/** Dashboard fixtures: API keys, usage series, invoices, activity. */

export interface ApiKey {
  id: string
  name: string
  prefix: string
  masked: string
  created: string
  lastUsed: string | null
  limitUsd: number | null
  usageUsd: number
  status: 'active' | 'revoked'
  env: 'production' | 'development'
}

export const apiKeys: ApiKey[] = [
  {
    id: 'key_01',
    name: 'Production · web',
    prefix: 'sk-vela-live',
    masked: 'sk-vela-live-••••••••••••4f2a',
    created: '2025-11-04T10:12:00Z',
    lastUsed: '2026-02-18T09:41:00Z',
    limitUsd: 500,
    usageUsd: 318.42,
    status: 'active',
    env: 'production',
  },
  {
    id: 'key_02',
    name: 'Production · worker',
    prefix: 'sk-vela-live',
    masked: 'sk-vela-live-••••••••••••9b17',
    created: '2025-12-01T16:30:00Z',
    lastUsed: '2026-02-18T08:02:00Z',
    limitUsd: 200,
    usageUsd: 96.11,
    status: 'active',
    env: 'production',
  },
  {
    id: 'key_03',
    name: 'Staging',
    prefix: 'sk-vela-test',
    masked: 'sk-vela-test-••••••••••••1c8e',
    created: '2026-01-12T09:00:00Z',
    lastUsed: '2026-02-17T21:14:00Z',
    limitUsd: 50,
    usageUsd: 7.28,
    status: 'active',
    env: 'development',
  },
  {
    id: 'key_04',
    name: 'Local notebook',
    prefix: 'sk-vela-test',
    masked: 'sk-vela-test-••••••••••••7d03',
    created: '2025-08-22T13:45:00Z',
    lastUsed: null,
    limitUsd: null,
    usageUsd: 0,
    status: 'revoked',
    env: 'development',
  },
]

export interface UsageDay {
  date: string
  requests: number
  inputTokens: number
  outputTokens: number
  cost: number
}

/** 30 days of deterministic usage, ending on a fixed date. */
export const usageDays: UsageDay[] = (() => {
  const out: UsageDay[] = []
  const end = new Date('2026-02-18T00:00:00Z')
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 29; i >= 0; i--) {
    const d = new Date(end)
    d.setUTCDate(d.getUTCDate() - i)
    const weekday = d.getUTCDay()
    const weekend = weekday === 0 || weekday === 6 ? 0.45 : 1
    const growth = 1 + (29 - i) * 0.018
    const base = 18_000 + rand() * 9_000
    const requests = Math.round(base * weekend * growth)
    const inputTokens = Math.round(requests * (820 + rand() * 260))
    const outputTokens = Math.round(requests * (190 + rand() * 90))
    const cost = (inputTokens / 1e6) * 1.42 + (outputTokens / 1e6) * 5.1
    out.push({
      date: d.toISOString().slice(0, 10),
      requests,
      inputTokens,
      outputTokens,
      cost: Math.round(cost * 100) / 100,
    })
  }
  return out
})()

export interface Invoice {
  id: string
  date: string
  amount: number
  status: 'paid' | 'open' | 'void'
  description: string
}

export const invoices: Invoice[] = [
  { id: 'INV-2026-02', date: '2026-02-01', amount: 412.86, status: 'paid', description: 'February 2026 · usage' },
  { id: 'INV-2026-01', date: '2026-01-01', amount: 388.4, status: 'paid', description: 'January 2026 · usage' },
  { id: 'INV-2025-12', date: '2025-12-01', amount: 341.12, status: 'paid', description: 'December 2025 · usage' },
  { id: 'INV-2025-11', date: '2025-11-01', amount: 296.75, status: 'paid', description: 'November 2025 · usage' },
  { id: 'INV-2026-03', date: '2026-03-01', amount: 186.2, status: 'open', description: 'March 2026 · usage (current)' },
]

export interface ActivityItem {
  id: string
  kind: 'key' | 'deploy' | 'limit' | 'member' | 'invoice'
  title: string
  detail: string
  at: string
}

export const activity: ActivityItem[] = [
  { id: 'a1', kind: 'key', title: 'API key created', detail: 'Production · worker', at: '2026-02-17T14:20:00Z' },
  { id: 'a2', kind: 'limit', title: 'Spend limit updated', detail: 'Production · web → $500 / month', at: '2026-02-15T11:02:00Z' },
  { id: 'a3', kind: 'deploy', title: 'Model upgraded', detail: 'Lumen 2 Flash 2025-11 → 2026-01', at: '2026-02-12T09:30:00Z' },
  { id: 'a4', kind: 'invoice', title: 'Invoice paid', detail: 'INV-2026-02 · $412.86', at: '2026-02-02T07:15:00Z' },
  { id: 'a5', kind: 'member', title: 'Member invited', detail: 'ada@northfield.io · Developer', at: '2026-01-28T16:44:00Z' },
]

export interface TeamMember {
  id: string
  name: string
  email: string
  role: 'Owner' | 'Admin' | 'Developer' | 'Billing'
  status: 'active' | 'invited'
  joined: string
}

export const team: TeamMember[] = [
  { id: 'm1', name: 'Ada Northfield', email: 'ada@northfield.io', role: 'Owner', status: 'active', joined: '2025-06-02' },
  { id: 'm2', name: 'Rin Takahashi', email: 'rin@northfield.io', role: 'Admin', status: 'active', joined: '2025-07-19' },
  { id: 'm3', name: 'Malik Osei', email: 'malik@northfield.io', role: 'Developer', status: 'active', joined: '2025-09-01' },
  { id: 'm4', name: 'Sofia Marchetti', email: 'sofia@northfield.io', role: 'Billing', status: 'active', joined: '2025-11-23' },
  { id: 'm5', name: 'Jonah Feld', email: 'jonah@northfield.io', role: 'Developer', status: 'invited', joined: '2026-02-10' },
]

export const currentUser = {
  name: 'Ada Northfield',
  email: 'ada@northfield.io',
  org: 'Northfield Studio',
  plan: 'Scale',
}

export interface RequestLog {
  id: string
  at: string
  model: string
  status: 'ok' | 'error' | 'cached'
  latency: number
  tokens: number
  cost: number
  endpoint: string
}

export const requestLogs: RequestLog[] = [
  { id: 'req_9f21', at: '2026-02-18T09:41:22Z', model: 'Lumen 2 Pro', status: 'ok', latency: 812, tokens: 4180, cost: 0.0742, endpoint: '/v1/chat/completions' },
  { id: 'req_9f20', at: '2026-02-18T09:41:03Z', model: 'Lumen 2 Flash', status: 'cached', latency: 141, tokens: 2044, cost: 0.0031, endpoint: '/v1/chat/completions' },
  { id: 'req_9f19', at: '2026-02-18T09:40:48Z', model: 'Lumen 2 Flash', status: 'ok', latency: 233, tokens: 1820, cost: 0.0048, endpoint: '/v1/chat/completions' },
  { id: 'req_9f18', at: '2026-02-18T09:39:12Z', model: 'Embed 3', status: 'ok', latency: 58, tokens: 512, cost: 0.0001, endpoint: '/v1/embeddings' },
  { id: 'req_9f17', at: '2026-02-18T09:38:55Z', model: 'Atlas 1 Max', status: 'ok', latency: 2410, tokens: 9840, cost: 0.5912, endpoint: '/v1/chat/completions' },
  { id: 'req_9f16', at: '2026-02-18T09:37:40Z', model: 'Lumen 2 Pro', status: 'error', latency: 1204, tokens: 0, cost: 0, endpoint: '/v1/chat/completions' },
  { id: 'req_9f15', at: '2026-02-18T09:36:02Z', model: 'Vision 1', status: 'ok', latency: 498, tokens: 3210, cost: 0.0193, endpoint: '/v1/chat/completions' },
  { id: 'req_9f14', at: '2026-02-18T09:35:11Z', model: 'Lumen 2 Flash', status: 'ok', latency: 198, tokens: 960, cost: 0.0017, endpoint: '/v1/chat/completions' },
]

export const usageByModel = [
  { model: 'Lumen 2 Flash', requests: 412_880, cost: 148.32, share: 42 },
  { model: 'Lumen 2 Pro', requests: 208_430, cost: 186.7, share: 27 },
  { model: 'Atlas 1 Max', requests: 18_220, cost: 92.15, share: 9 },
  { model: 'Vision 1', requests: 64_910, cost: 38.44, share: 13 },
  { model: 'Embed 3', requests: 301_540, cost: 6.02, share: 9 },
]

/**
 * Reference "now" for the demo data. Relative timestamps are computed against
 * this fixed instant so the template reads consistently regardless of when it
 * is opened.
 */
export const demoNow = new Date('2026-02-18T10:00:00Z').getTime()
