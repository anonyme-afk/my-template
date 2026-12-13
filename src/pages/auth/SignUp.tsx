import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Loader2, Lock, Mail, User } from 'lucide-react'
import { AuthLayout, SocialButtons } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const RULES = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'One number or symbol', test: (v: string) => /[0-9\W]/.test(v) },
]

export default function SignUp() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@') || RULES.some((r) => !r.test(password))) {
      setError('Check your email and make sure the password meets both rules.')
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => navigate('/dashboard'), 650)
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start with $5 in credits. No credit card required."
      asideTitle="Build on a platform that scales with you."
      asideBody="From your first request to production traffic, the same API, the same console and the same controls."
      asidePoints={['All models on every plan', 'Spend limits per key', 'Logs and cost attribution']}
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/login" className="text-brand hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Full name</Label>
          <div className="relative">
            <User className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Northfield" className="h-10 pl-9" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Work email</Label>
          <div className="relative">
            <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="h-10 pl-9" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 pl-9"
            />
          </div>
          <ul className="flex flex-wrap gap-3">
            {RULES.map((rule) => {
              const ok = rule.test(password)
              return (
                <li key={rule.label} className={ok ? 'text-brand flex items-center gap-1 text-[11px]' : 'text-muted-foreground/70 flex items-center gap-1 text-[11px]'}>
                  <Check className="size-3" aria-hidden />
                  {rule.label}
                </li>
              )
            })}
          </ul>
        </div>

        {error && (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        )}

        <div className="flex items-start gap-2">
          <Checkbox id="terms" defaultChecked className="mt-0.5" />
          <Label htmlFor="terms" className="text-muted-foreground text-xs leading-snug font-normal">
            I agree to the{' '}
            <Link to="/#terms" className="text-brand hover:underline">
              Terms
            </Link>{' '}
            and{' '}
            <Link to="/#privacy" className="text-brand hover:underline">
              Privacy Policy
            </Link>
            .
          </Label>
        </div>

        <Button size="lg" type="submit" disabled={loading} className="w-full">
          {loading && <Loader2 className="animate-spin" />}
          {loading ? 'Creating account…' : 'Create account'}
          {!loading && <ArrowRight />}
        </Button>

        <div className="text-muted-foreground/70 flex items-center gap-3 text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
          or
        </div>
        <SocialButtons />
      </form>
    </AuthLayout>
  )
}
