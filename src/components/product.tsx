/** Product-shaped wrappers built on the shadcn primitives. */
import * as React from 'react'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ Page head */
export function PageHeader({
  title,
  description,
  actions,
  className,
  eyebrow,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  eyebrow?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-muted-foreground mb-1.5 text-[11px] font-medium tracking-[0.08em] uppercase">
            {eyebrow}
          </div>
        )}
        <h1 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1 max-w-[62ch] text-sm text-pretty">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------- Stat card */
export function StatCard({
  label,
  value,
  delta,
  icon,
  hint,
  className,
}: {
  label: string
  value: React.ReactNode
  delta?: React.ReactNode
  icon?: React.ReactNode
  hint?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('bg-card flex min-w-0 flex-col gap-2 rounded-xl border p-4', className)}>
      <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
        <span className="truncate">{label}</span>
        {icon ?? delta}
      </div>
      <div className="tnum text-xl leading-none font-semibold tracking-tight">{value}</div>
      {hint && <div className="text-muted-foreground text-[11px]">{hint}</div>}
    </div>
  )
}

/* -------------------------------------------------------------- Section head */
export function SectionHead({
  eyebrow,
  title,
  description,
  className,
  align = 'left',
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  className?: string
  align?: 'left' | 'center'
}) {
  return (
    <div
      className={cn(
        'flex max-w-[640px] flex-col gap-3',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      {eyebrow && (
        <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase">
          <span className="bg-border h-px w-3.5" aria-hidden />
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
      {description && <p className="text-muted-foreground text-[15px] text-pretty">{description}</p>}
    </div>
  )
}

/* -------------------------------------------------------------------- Code */
export function CodeBlock({
  code,
  language,
  className,
  copy,
}: {
  code: string
  language?: string
  className?: string
  copy?: React.ReactNode
}) {
  return (
    <div className={cn('bg-muted/50 group relative overflow-hidden rounded-lg border', className)}>
      {language && (
        <div className="text-muted-foreground flex items-center justify-between border-b px-3 py-1.5 text-[11px]">
          <span className="font-mono">{language}</span>
        </div>
      )}
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed tab-2">
        <code>{code}</code>
      </pre>
      {copy && <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">{copy}</div>}
    </div>
  )
}
