import { createContext, useContext } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  ChevronsUpDown,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
} from 'lucide-react'
import { useTheme } from '@/lib/hooks'
import { cn, initials } from '@/lib/utils'
import { currentUser } from '@/data/dashboard'
import { footerNav, marketingNav, site } from '@/config/site'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'

/* ---------------------------------------------------------------- Brand mark */
export function Logo({ className, markOnly = false }: { className?: string; markOnly?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
        <path d="M4 5h4.2l3.8 10.4L15.8 5H20l-6.1 14h-3.8L4 5Z" fill="currentColor" />
      </svg>
      {!markOnly && <span className="text-[15px] font-semibold tracking-[-0.02em]">{site.wordmark}</span>}
    </span>
  )
}

/* -------------------------------------------------------------- Theme toggle */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      className={className}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}

/* ------------------------------------------------------------ Command palette */
interface PaletteCtx {
  openPalette: () => void
}
const PaletteContext = createContext<PaletteCtx>({ openPalette: () => {} })
export const usePalette = () => useContext(PaletteContext)

/* ============================================================= Marketing shell */
export function MarketingHeader() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-background/80 sticky top-0 z-50 border-b border-transparent backdrop-blur-md transition-colors supports-[backdrop-filter]:bg-background/70">
      <div className="container-wide flex h-14 items-center gap-6">
        <Link to="/" aria-label="Vela home" className="text-foreground shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
          {marketingNav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'hover:bg-accent/60 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
                pathname.startsWith(item.to) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button size="sm" asChild className="hidden sm:inline-flex">
            <Link to="/signup">Get started</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-0 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="flex h-14 items-center border-b px-4">
                <Logo />
              </div>
              <nav className="flex flex-col px-2 py-3" aria-label="Mobile">
                {[...marketingNav, { to: '/dashboard', label: 'Dashboard' }, { to: '/login', label: 'Sign in' }].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'hover:bg-accent rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors',
                      pathname === item.to ? 'bg-accent' : 'text-muted-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto border-t p-4">
                <Button className="w-full" size="lg" asChild>
                  <Link to="/signup" onClick={() => setOpen(false)}>
                    Get started <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export function MarketingFooter() {
  return (
    <footer className="mt-auto border-t py-12">
      <div className="container-wide">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="text-muted-foreground mt-3 max-w-[32ch] text-sm leading-relaxed">
              {site.tagline}
            </p>
          </div>
          {footerNav.map((group) => (
            <div key={group.title}>
              <h3 className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">{group.title}</h3>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Separator className="my-8" />
        <div className="text-muted-foreground flex flex-col items-start justify-between gap-3 text-xs sm:flex-row sm:items-center">
          <span>{site.legalYear} {site.company}</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/#privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/#terms" className="hover:text-foreground">Terms</Link>
            <span className="inline-flex items-center gap-1.5">
              <span className="bg-brand size-1.5 rounded-full" aria-hidden /> All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

/** Accepts children for direct use, or renders the routed child via Outlet. */
export function MarketingLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <MarketingHeader />
      <main className="flex-1">{children ?? <Outlet />}</main>
      <MarketingFooter />
    </div>
  )
}

/* ============================================================= Dashboard shell */
const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/playground', label: 'Playground', icon: Sparkles },
  { to: '/dashboard/usage', label: 'Usage & analytics', icon: BarChart3 },
]
const DEV_NAV = [
  { to: '/dashboard/keys', label: 'API keys', icon: KeyRound },
  { to: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
]
const RES_NAV = [{ to: '/docs', label: 'Documentation', icon: BookOpen }]

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const groups = [
    { label: 'Workspace', items: PRIMARY_NAV },
    { label: 'Developer', items: DEV_NAV },
    { label: 'Resources', items: RES_NAV },
  ]
  return (
    <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-2" aria-label="Dashboard">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-0.5">
          <div className="text-muted-foreground/80 px-2 pt-1 pb-1.5 text-[10px] font-medium tracking-[0.08em] uppercase">
            {group.label}
          </div>
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? (item.end as boolean) : false}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex h-[30px] items-center gap-2.5 rounded-md px-2 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
                )
              }
            >
              <item.icon className="size-[15px] shrink-0" aria-hidden />
              {item.label}
              {item.to === '/docs' && <ArrowUpRight className="ml-auto size-3 opacity-60" aria-hidden />}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}

function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="hover:bg-sidebar-accent flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors">
          <Avatar className="size-7">
            <AvatarFallback>{initials(currentUser.name)}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col leading-tight">
            <strong className="truncate text-xs font-medium">{currentUser.name}</strong>
            <span className="text-muted-foreground truncate text-[11px]">{currentUser.plan} plan</span>
          </span>
          <ChevronsUpDown className="text-muted-foreground ml-auto size-3.5 shrink-0" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-[212px]">
        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">{currentUser.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/dashboard/settings">
            <User /> Account settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/dashboard/billing">
            <CreditCard /> Billing
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" asChild>
          <Link to="/login">
            <LogOut /> Sign out
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-14 shrink-0 items-center px-4">
        <Link to="/" aria-label="Vela home" className="text-foreground">
          <Logo />
        </Link>
      </div>
      <SidebarNav onNavigate={onNavigate} />
      <div className="border-sidebar-border shrink-0 border-t p-3">
        <AccountMenu />
      </div>
    </>
  )
}

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="bg-background flex min-h-dvh">
      <aside className="bg-sidebar border-sidebar-border hidden w-[244px] shrink-0 flex-col border-r md:sticky md:top-0 md:flex md:h-dvh">
        <SidebarContent />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/85 sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur-md sm:px-5">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open navigation">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-sidebar w-[272px] gap-0 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="relative">
              <Bell />
              <span className="bg-brand absolute top-1.5 right-1.5 size-1.5 rounded-full" aria-hidden />
            </Button>
            <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
            <Button size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/playground">
                <Plus /> New request
              </Link>
            </Button>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 pb-12 sm:px-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

/* Compact mobile search affordance reused by pages that need it. */
export function SearchHint({ onOpen }: { onOpen: () => void }) {
  return (
    <Button variant="outline" size="sm" className="text-muted-foreground w-full justify-start gap-2 font-normal sm:w-64" onClick={onOpen}>
      <Search className="size-3.5" /> Search…
      <kbd className="bg-muted text-muted-foreground ml-auto hidden rounded border px-1.5 font-mono text-[10px] sm:inline-block">
        ⌘K
      </kbd>
    </Button>
  )
}
