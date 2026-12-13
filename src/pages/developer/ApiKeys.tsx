import { useMemo, useState } from 'react'
import {
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  MoreHorizontal,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { PageHeader } from '@/components/product'
import { useToast } from '@/lib/hooks'
import { apiKeys as seedKeys, demoNow, type ApiKey } from '@/data/dashboard'
import { formatDate, relativeTime, usd } from '@/lib/utils'

const ENVS = ['All', 'Production', 'Development'] as const

function randomHex(n: number) {
  const chars = 'abcdef0123456789'
  return Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function ApiKeys() {
  const [keys, setKeys] = useState<ApiKey[]>(seedKeys)
  const [env, setEnv] = useState<(typeof ENVS)[number]>('All')
  const [createOpen, setCreateOpen] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [revokeTarget, setRevokeTarget] = useState<ApiKey | null>(null)
  const [newName, setNewName] = useState('')
  const [newEnv, setNewEnv] = useState<'production' | 'development'>('production')
  const [newLimit, setNewLimit] = useState('100')
  const [createdSecret, setCreatedSecret] = useState<string | null>(null)
  const { toast } = useToast()

  const filtered = useMemo(
    () => keys.filter((k) => env === 'All' || k.env === env.toLowerCase()),
    [keys, env],
  )

  const create = () => {
    const name = newName.trim() || 'Untitled key'
    const suffix = randomHex(4)
    const prefix = newEnv === 'production' ? 'sk-vela-live' : 'sk-vela-test'
    const secret = `${prefix}-${randomHex(20)}`
    setKeys((prev) => [
      {
        id: `key_${Date.now().toString(36)}`,
        name,
        prefix,
        masked: `${prefix}-••••••••••••${suffix}`,
        created: new Date().toISOString(),
        lastUsed: null,
        limitUsd: Number(newLimit) || null,
        usageUsd: 0,
        status: 'active',
        env: newEnv,
      },
      ...prev,
    ])
    setCreatedSecret(secret)
    setNewName('')
    setNewLimit('100')
    toast('API key created', 'success')
  }

  const revoke = () => {
    if (!revokeTarget) return
    setKeys((prev) => prev.map((k) => (k.id === revokeTarget.id ? { ...k, status: 'revoked' } : k)))
    toast(`Revoked “${revokeTarget.name}”`)
    setRevokeTarget(null)
  }

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast('Copied to clipboard', 'success')
    } catch {
      toast('Clipboard unavailable', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="API keys"
        description="Keys authenticate requests to the Vela API. Keep them server-side and rotate regularly."
        actions={
          <>
            <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="Environment">
              {ENVS.map((e) => (
                <button
                  key={e}
                  aria-pressed={env === e}
                  onClick={() => setEnv(e)}
                  className={
                    env === e
                      ? 'bg-background text-foreground h-7 rounded-sm px-2.5 text-xs font-medium shadow-xs'
                      : 'text-muted-foreground hover:text-foreground h-7 rounded-sm px-2.5 text-xs font-medium'
                  }
                >
                  {e}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus /> Create key
            </Button>
          </>
        }
      />

      <div className="bg-muted/50 text-muted-foreground flex gap-3 rounded-lg border p-3.5 text-sm leading-normal">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div>
          <strong className="text-foreground font-medium">Never expose keys in client code.</strong> Use
          environment variables on your server, and set a spend limit per key to contain a leak.
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((key) => (
          <article
            key={key.id}
            className={`bg-card flex flex-col gap-3 rounded-xl border p-4 ${key.status === 'revoked' ? 'opacity-60' : ''}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">{key.name}</h3>
                <p className="text-muted-foreground mt-0.5 text-[11px]">
                  {key.env === 'production' ? 'Production' : 'Development'} · created{' '}
                  {formatDate(key.created, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant={key.status === 'active' ? 'success' : 'destructive'} className="h-5 gap-1.5">
                  <span className="size-1.5 rounded-full bg-current" aria-hidden />
                  {key.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${key.name}`}>
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[190px]">
                    <DropdownMenuItem disabled={key.status === 'revoked'} onSelect={() => copy(key.masked)}>
                      <Copy /> Copy key prefix
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={key.status === 'revoked'}
                      onSelect={() => toast('Rolling a key requires a new secret', 'error')}
                    >
                      <RotateCcw /> Roll key
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={key.status === 'revoked'}
                      onSelect={() => setRevokeTarget(key)}
                    >
                      <Trash2 /> Revoke key
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="bg-muted/50 flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-2 font-mono text-xs text-muted-foreground">
              <code className="min-w-0 flex-1 truncate">
                {revealed[key.id] ? `${key.prefix}-${randomHex(20)}` : key.masked}
              </code>
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-6"
                onClick={() => setRevealed((r) => ({ ...r, [key.id]: !r[key.id] }))}
                aria-label={revealed[key.id] ? 'Hide key' : 'Show key'}
              >
                {revealed[key.id] ? <EyeOff /> : <Eye />}
              </Button>
              <Button variant="ghost" size="icon-sm" className="size-6" onClick={() => copy(key.masked)} aria-label="Copy key">
                <Copy />
              </Button>
            </div>

            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-[11px]">
              <div className="flex flex-col gap-px">
                <span>Last used</span>
                <strong className="text-foreground text-xs font-medium">
                  {key.lastUsed ? relativeTime(key.lastUsed, demoNow) : 'Never'}
                </strong>
              </div>
              <div className="flex flex-col gap-px">
                <span>Spend limit</span>
                <strong className="text-foreground text-xs font-medium">
                  {key.limitUsd ? `${usd(key.limitUsd, 0)} / mo` : 'Unlimited'}
                </strong>
              </div>
              <div className="ml-auto w-full min-w-[96px] max-w-[150px] flex-1">
                <span>Used {usd(key.usageUsd, 2)}</span>
                <Progress value={key.limitUsd ? (key.usageUsd / key.limitUsd) * 100 : 0} className="mt-1 h-1.5" aria-label={`Usage for ${key.name}`} />
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-3 rounded-xl border py-16 text-center">
            <KeyRound className="text-muted-foreground/60 size-7" aria-hidden />
            <h4 className="text-sm font-medium">No keys in this environment</h4>
            <p className="text-muted-foreground text-sm">Create a key to start sending requests.</p>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus /> Create key
            </Button>
          </div>
        )}
      </div>

      {/* Create key */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) setCreatedSecret(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{createdSecret ? 'Your new API key' : 'Create API key'}</DialogTitle>
            <DialogDescription>
              {createdSecret
                ? 'Copy this key now. For security reasons it will not be shown again.'
                : 'Name the key after the service that will use it.'}
            </DialogDescription>
          </DialogHeader>

          {createdSecret ? (
            <div className="flex flex-col gap-3">
              <div className="bg-muted/50 flex items-center gap-2 rounded-md border px-2.5 py-2 font-mono text-xs">
                <code className="min-w-0 flex-1 truncate">{createdSecret}</code>
                <Button variant="ghost" size="icon-sm" className="size-6" onClick={() => copy(createdSecret)} aria-label="Copy new key">
                  <Copy />
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">Store it in your secret manager, then restart the service that uses it.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="key-name">Name</Label>
                <Input id="key-name" placeholder="e.g. Production · web" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="key-env">Environment</Label>
                  <Select value={newEnv} onValueChange={(v) => setNewEnv(v as 'production' | 'development')}>
                    <SelectTrigger id="key-env" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="production">Production</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="key-limit">Monthly limit (USD)</Label>
                  <Input id="key-limit" type="number" inputMode="decimal" min={0} value={newLimit} onChange={(e) => setNewLimit(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch id="key-cache" defaultChecked />
                <Label htmlFor="key-cache" className="text-muted-foreground text-sm font-normal">
                  Enable prompt caching for this key
                </Label>
              </div>
            </div>
          )}

          <DialogFooter>
            {createdSecret ? (
              <Button
                size="sm"
                onClick={() => {
                  setCreateOpen(false)
                  setCreatedSecret(null)
                }}
              >
                Done
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={create}>
                  Create key
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke key */}
      <Dialog open={Boolean(revokeTarget)} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke API key?</DialogTitle>
            <DialogDescription>
              “{revokeTarget?.name}” will stop working immediately. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Any service still using this key will start receiving{' '}
            <code className="bg-muted rounded border px-1.5 py-px font-mono text-xs">401 invalid_api_key</code> responses.
          </p>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRevokeTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={revoke}>
              <Trash2 /> Revoke key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
