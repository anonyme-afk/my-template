import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { AuthLayout, SocialButtons } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SignIn() {
  const [email, setEmail] = useState('ada@northfield.io')
  const [password, setPassword] = useState('vela-demo-2026')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.')
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => navigate('/dashboard'), 600)
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to the Vela console."
      asideTitle="One API for every model you ship with."
      asideBody="Manage keys, watch spend and experiment in the playground from a single console built for teams."
      asidePoints={['SOC 2 Type II · zero retention', 'Usage analytics by key and model', 'Prompt caching built in']}
      footer={
        <span>
          New to Vela?{' '}
          <Link to="/signup" className="text-brand hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="h-10 pl-9"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/login" className="text-brand text-xs hover:underline">
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 pr-10 pl-9"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-1/2 right-1 -translate-y-1/2"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        )}

        <div className="flex items-center gap-2">
          <Checkbox id="remember" defaultChecked />
          <Label htmlFor="remember" className="text-muted-foreground text-sm font-normal">
            Keep me signed in on this device
          </Label>
        </div>

        <Button size="lg" type="submit" disabled={loading} className="w-full">
          {loading && <Loader2 className="animate-spin" />}
          {loading ? 'Signing in…' : 'Sign in'}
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
