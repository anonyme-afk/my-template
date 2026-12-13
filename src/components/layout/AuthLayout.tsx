import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ArrowRight, Check, Github, Mail } from 'lucide-react'
import { Logo, ThemeToggle } from '@/components/layout/MarketingLayout'
import { Button } from '@/components/ui/button'
import { site } from '@/config/site'

/** Split-screen authentication shell shared by sign-in and sign-up. */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  asideTitle,
  asideBody,
  asidePoints,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
  asideTitle: string
  asideBody: string
  asidePoints: string[]
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-4 py-6 sm:px-8 lg:px-14">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="Vela home" className="text-foreground">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-2 text-sm">{subtitle}</p>
          {children}
          <div className="text-muted-foreground mt-5 text-xs">{footer}</div>
        </div>

        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-xs">
          <span>{site.legalYear} {site.company}</span>
          <span className="flex gap-3">
            <Link to="/#privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/#terms" className="hover:text-foreground">Terms</Link>
          </span>
        </div>
      </div>

      <aside className="bg-muted/40 relative hidden flex-col justify-between gap-8 overflow-hidden border-l p-12 lg:flex">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative flex flex-col gap-4">
          <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase">
            <span className="bg-border h-px w-3.5" aria-hidden />
            {site.name} platform
          </span>
          <p className="max-w-[26ch] text-xl leading-snug font-medium tracking-tight text-balance">{asideTitle}</p>
          <p className="text-muted-foreground max-w-[42ch] text-sm leading-relaxed">{asideBody}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {asidePoints.map((point) => (
              <li key={point} className="text-muted-foreground flex items-start gap-2 text-xs">
                <Check className="text-brand mt-0.5 size-3.5 shrink-0" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-muted-foreground relative flex items-center gap-3 text-xs">
          <span className="bg-secondary grid size-6 place-items-center rounded-full border text-[9px] font-semibold">RN</span>
          <span>“The fastest path from prototype to production we have used.”</span>
        </div>
      </aside>
    </div>
  )
}

export function SocialButtons() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="outline" type="button">
        <Github /> GitHub
      </Button>
      <Button variant="outline" type="button">
        <Mail /> Email link
      </Button>
    </div>
  )
}

export function AuthArrow() {
  return <ArrowRight aria-hidden />
}
