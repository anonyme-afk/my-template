import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Eraser,
  Loader2,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { Logo, ThemeToggle } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/lib/hooks'
import { models } from '@/data/models'
import { estimateTokens, perMillion, usd } from '@/lib/utils'

interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  tokens?: number
  latency?: number
  model?: string
  cost?: number
}

const SUGGESTIONS = [
  'Explain prompt caching to a product manager.',
  'Summarize this contract and flag risky clauses.',
  'Write a SQL query to find churned accounts.',
  'Compare Lumen 2 Pro and Flash for a chat product.',
]

const REPLIES = [
  'Prompt caching stores the processed prefix of a request so it can be reused.\n\nWhen the same long system prompt or document is sent again, the model skips re-reading it: you pay the cached-input rate (typically ~90% less) and see a lower first-token latency. The cache is keyed on the exact prefix, so edits early in the prompt invalidate it, while appending to the end keeps it warm.',
  'Here is a short summary.\n\nKey terms: a 12-month auto-renewing term, 30-day notice for termination, and a liability cap set at fees paid in the prior 12 months. Risky clauses: the indemnity section is one-sided, and the SLA credits are capped at 5% of monthly fees.\n\nI would renegotiate the indemnity carve-out and raise the SLA credit cap before signing.',
  "SELECT a.id, a.name, MAX(e.created_at) AS last_event\nFROM accounts a\nLEFT JOIN events e ON e.account_id = a.id\nGROUP BY a.id, a.name\nHAVING MAX(e.created_at) < NOW() - INTERVAL '60 days'\n   OR MAX(e.created_at) IS NULL\nORDER BY last_event ASC NULLS FIRST;",
  'For a chat product I would route by intent.\n\n• Flash for short turns, classification and streaming UI feedback (≈0.35 in / 1.4 out per 1M).\n• Pro for long documents, tool planning and anything that needs multi-step reasoning (≈3 in / 15 out per 1M).\n\nStart on Flash, escalate to Pro when the user attaches a document or the conversation exceeds ~20 turns. That keeps cost predictable while quality stays high where it matters.',
]

export default function Playground() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [modelId, setModelId] = useState('vela-lumen-2-flash')
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(1024)
  const [streaming, setStreaming] = useState(true)
  const [paramsOpen, setParamsOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<Record<number, 'up' | 'down'>>({})
  const threadRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const { toast } = useToast()

  const model = models.find((m) => m.id === modelId) ?? models[0]

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [messages])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const send = (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || busy) return
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', content }])
    setInput('')
    setBusy(true)

    const replyIndex = messages.filter((m) => m.role === 'user').length % REPLIES.length
    const full = REPLIES[replyIndex]
    const id = Date.now() + 1
    const latency = Math.round(180 + full.length * 0.35)

    if (!streaming) {
      const t = window.setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id,
            role: 'assistant',
            content: full,
            tokens: estimateTokens(full),
            latency,
            model: model.name,
            cost: (estimateTokens(content) / 1e6) * model.inputPrice + (estimateTokens(full) / 1e6) * model.outputPrice,
          },
        ])
        setBusy(false)
      }, 700)
      timers.current.push(t)
      return
    }

    setMessages((prev) => [...prev, { id, role: 'assistant', content: '', model: model.name }])
    const words = full.split(/(\s+)/)
    let i = 0
    const step = () => {
      if (i >= words.length) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === id
              ? {
                  ...m,
                  tokens: estimateTokens(full),
                  latency,
                  cost:
                    (estimateTokens(content) / 1e6) * model.inputPrice +
                    (estimateTokens(full) / 1e6) * model.outputPrice,
                }
              : m,
          ),
        )
        setBusy(false)
        return
      }
      const chunk = words.slice(i, i + 3).join('')
      i += 3
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: m.content + chunk } : m)))
      timers.current.push(window.setTimeout(step, 18))
    }
    step()
  }

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    setBusy(false)
  }

  const clear = () => {
    stop()
    setMessages([])
    setFeedback({})
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('Copied response', 'success')
    } catch {
      toast('Clipboard unavailable', 'error')
    }
  }

  const tokens = useMemo(
    () => messages.reduce((s, m) => s + estimateTokens(m.content), 0) + estimateTokens(input),
    [messages, input],
  )
  const cost = useMemo(() => messages.reduce((s, m) => s + (m.cost ?? 0), 0), [messages])

  const parameters = (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground text-xs">Model</Label>
        <Select value={modelId} onValueChange={setModelId}>
          <SelectTrigger className="w-full" aria-label="Model">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-1">
          <Badge variant="secondary" className="font-normal">{perMillion(model.inputPrice)} in</Badge>
          <Badge variant="secondary" className="font-normal">{perMillion(model.outputPrice)} out</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <Label htmlFor="temp" className="text-xs font-medium">Temperature</Label>
          <output htmlFor="temp" className="tnum">{temperature.toFixed(1)}</output>
        </div>
        <Slider id="temp" value={[temperature]} onValueChange={([v]) => setTemperature(v)} min={0} max={2} step={0.1} aria-label="Temperature" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <Label htmlFor="max-tokens" className="text-xs font-medium">Max tokens</Label>
          <output htmlFor="max-tokens" className="tnum">{maxTokens}</output>
        </div>
        <Slider id="max-tokens" value={[maxTokens]} onValueChange={([v]) => setMaxTokens(v)} min={128} max={4096} step={128} aria-label="Max tokens" />
      </div>

      <div className="flex items-center gap-2.5">
        <Switch id="streaming" checked={streaming} onCheckedChange={setStreaming} />
        <Label htmlFor="streaming" className="text-muted-foreground text-sm font-normal">Stream tokens</Label>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="system" className="text-muted-foreground text-xs">System prompt</Label>
        <Textarea id="system" placeholder="You are a helpful assistant…" rows={3} className="text-xs" />
      </div>
    </div>
  )

  return (
    <div className="flex h-dvh flex-col">
      <header className="bg-background/85 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur-md">
        <Link to="/" aria-label="Vela home" className="text-foreground">
          <Logo />
        </Link>
        <Badge variant="secondary" className="ml-1 hidden sm:inline-flex">Playground</Badge>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <Link to="/docs">Docs</Link>
          </Button>
          <Button size="sm" asChild className="hidden sm:inline-flex">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open parameters">
                <SlidersHorizontal />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] gap-0 overflow-y-auto p-0">
              <SheetTitle className="border-b px-4 py-3.5 text-sm">Parameters</SheetTitle>
              {parameters}
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="bg-background hidden min-h-0 flex-col border-r md:flex" aria-label="Parameters">
          <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Parameters</h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{parameters}</div>
          <div className="text-muted-foreground flex shrink-0 flex-col gap-1 border-t px-4 py-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <span>Tokens</span>
              <span className="tnum">{tokens.toLocaleString()}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Est. cost</span>
              <span className="tnum">{usd(cost, 4)}</span>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="flex min-h-11 flex-wrap items-center gap-2 border-b px-4 py-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <span className="bg-muted grid size-5 place-items-center rounded border text-[9px] font-semibold">
                    {model.name.split(' ').slice(1, 2)[0]?.[0] ?? 'V'}
                  </span>
                  {model.name}
                  <ChevronDown className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[240px]">
                {models.map((m) => (
                  <DropdownMenuItem key={m.id} onSelect={() => setModelId(m.id)}>
                    {m.name}
                    {m.id === modelId && <Check className="ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="ml-auto" />
            <span className="text-muted-foreground tnum hidden text-[11px] whitespace-nowrap sm:inline">
              temp {temperature.toFixed(1)} · max {maxTokens}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setParamsOpen(true)} aria-label="View request parameters">
              <Settings2 />
            </Button>
            <Button variant="ghost" size="sm" onClick={clear} disabled={messages.length === 0}>
              <Eraser /> Clear
            </Button>
          </div>

          <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
            <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <span className="bg-card grid size-7 place-items-center rounded-md border">
                    <Sparkles className="size-3.5" aria-hidden />
                  </span>
                  <h3 className="text-lg font-medium tracking-tight">Try a prompt</h3>
                  <p className="text-muted-foreground max-w-[44ch] text-sm">
                    Responses are simulated in this template. Pick a model, adjust the parameters and
                    send a message to see the streaming UI.
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        className="bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground rounded-full border px-3 py-1.5 text-xs transition-colors"
                        onClick={() => send(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className="flex flex-col gap-1.5">
                  <div className="text-muted-foreground flex items-center gap-2 text-[11px]">
                    <strong className="text-foreground/70 font-medium tracking-[0.08em] uppercase">
                      {m.role === 'user' ? 'You' : m.model ?? 'Assistant'}
                    </strong>
                    {m.latency && <span className="tnum">· {m.latency} ms</span>}
                    {m.tokens && <span className="tnum">· {m.tokens} tokens</span>}
                    {m.cost !== undefined && m.cost > 0 && <span className="tnum">· {usd(m.cost, 4)}</span>}
                  </div>

                  {m.role === 'user' ? (
                    <div className="bg-muted/60 w-fit max-w-full rounded-lg border px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap">
                      {m.content}
                    </div>
                  ) : (
                    <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                      {m.content}
                      {busy && m.id === messages[messages.length - 1]?.id && <span className="animate-pulse">▍</span>}
                    </div>
                  )}

                  {m.role === 'assistant' && m.content && !busy && (
                    <div className="mt-0.5 flex items-center gap-0.5">
                      <Button variant="ghost" size="icon-sm" onClick={() => copy(m.content)} aria-label="Copy response">
                        <Copy />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Good response"
                        aria-pressed={feedback[m.id] === 'up'}
                        className={feedback[m.id] === 'up' ? 'text-brand' : undefined}
                        onClick={() => setFeedback((f) => ({ ...f, [m.id]: 'up' }))}
                      >
                        <ThumbsUp />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Bad response"
                        aria-pressed={feedback[m.id] === 'down'}
                        className={feedback[m.id] === 'down' ? 'text-destructive' : undefined}
                        onClick={() => setFeedback((f) => ({ ...f, [m.id]: 'down' }))}
                      >
                        <ThumbsDown />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setInput(m.content)} aria-label="Reuse prompt">
                        <RotateCcw />
                      </Button>
                    </div>
                  )}

                  {m.role === 'user' && (
                    <div className="text-muted-foreground/70 tnum flex gap-3 text-[11px]">
                      <span>{estimateTokens(m.content)} tokens</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="shrink-0 border-t px-3 py-3 sm:px-4 sm:py-4">
            <div className="focus-within:border-ring focus-within:ring-ring/30 mx-auto flex max-w-[760px] flex-col gap-2 rounded-lg border bg-card p-2 pl-3 transition-[border-color,box-shadow] focus-within:ring-[3px]">
              <Textarea
                className="max-h-40 min-h-10 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
                placeholder="Send a message… (Enter to send, Shift+Enter for a new line)"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
                aria-label="Message"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground text-[11px]">{model.name}</span>
                <span className="ml-auto" />
                {busy ? (
                  <Button variant="secondary" size="sm" onClick={stop}>
                    <Square /> Stop
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => send()} disabled={!input.trim()} aria-label="Send message">
                    {input.trim() ? <ArrowUp /> : <Loader2 />}
                    Send
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request preview */}
      <Dialog open={paramsOpen} onOpenChange={setParamsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Request preview</DialogTitle>
            <DialogDescription>What the SDK sends for this conversation.</DialogDescription>
          </DialogHeader>
          <div className="bg-muted/50 max-h-[50vh] overflow-auto rounded-md border p-3">
            <pre className="font-mono text-xs leading-relaxed">
              {JSON.stringify(
                {
                  model: model.id,
                  temperature,
                  max_tokens: maxTokens,
                  stream: streaming,
                  messages: messages.map((m) => ({ role: m.role, content: m.content })),
                },
                null,
                2,
              )}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
