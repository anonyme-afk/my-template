import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Grid2x2,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { CATEGORY_LABELS, creators, models } from '@/data/models'
import type { Model, ModelCategory } from '@/data/models'
import { cn, compact, perMillion } from '@/lib/utils'

type SortKey = 'popular' | 'context' | 'price' | 'latency' | 'newest'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'popular', label: 'Most popular' },
  { key: 'newest', label: 'Newest' },
  { key: 'context', label: 'Largest context' },
  { key: 'price', label: 'Lowest price' },
  { key: 'latency', label: 'Lowest latency' },
]

const CATEGORIES: ModelCategory[] = ['flagship', 'fast', 'reasoning', 'vision', 'open', 'embedding']

function sortModels(list: Model[], key: SortKey): Model[] {
  const copy = [...list]
  switch (key) {
    case 'context':
      return copy.sort((a, b) => b.context - a.context)
    case 'price':
      return copy.sort((a, b) => a.inputPrice - b.inputPrice)
    case 'latency':
      return copy.sort((a, b) => a.latencyP50 - b.latencyP50)
    case 'newest':
      return copy.sort((a, b) => +new Date(b.released) - +new Date(a.released))
    default:
      return copy.sort((a, b) => b.popularity - a.popularity)
  }
}

export default function Models() {
  const [query, setQuery] = useState('')
  const [creator, setCreator] = useState<string | null>(null)
  const [categories, setCategories] = useState<ModelCategory[]>([])
  const [sort, setSort] = useState<SortKey>('popular')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [maxPrice, setMaxPrice] = useState(50)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sortModels(
      models.filter((m) => {
        if (creator && m.creatorSlug !== creator) return false
        if (categories.length && !categories.some((c) => m.categories.includes(c))) return false
        if (m.inputPrice > maxPrice) return false
        if (!q) return true
        return (
          m.name.toLowerCase().includes(q) ||
          m.creator.toLowerCase().includes(q) ||
          m.tagline.toLowerCase().includes(q) ||
          m.capabilities.some((c) => c.toLowerCase().includes(q))
        )
      }),
      sort,
    )
  }, [query, creator, categories, sort, maxPrice])

  const activeFilters = (creator ? 1 : 0) + categories.length + (maxPrice < 50 ? 1 : 0)

  const reset = () => {
    setCreator(null)
    setCategories([])
    setMaxPrice(50)
    setQuery('')
  }

  const toggleCategory = (c: ModelCategory) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))

  const filterPanel = (
    <div className="flex flex-col gap-5">
      <div>
        <h4 className="text-muted-foreground/80 mb-2 text-[10px] font-medium tracking-[0.08em] uppercase">Creator</h4>
        <ul className="flex flex-col gap-px">
          <li>
            <button
              className={cn(
                'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                !creator ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
              )}
              onClick={() => setCreator(null)}
            >
              All creators <span className="text-muted-foreground/70 ml-auto text-[11px]">{models.length}</span>
            </button>
          </li>
          {creators.map((c) => (
            <li key={c.slug}>
              <button
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                  creator === c.slug ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}
                onClick={() => setCreator(creator === c.slug ? null : c.slug)}
              >
                {c.name} <span className="text-muted-foreground/70 ml-auto text-[11px]">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Separator />

      <div>
        <h4 className="text-muted-foreground/80 mb-2 text-[10px] font-medium tracking-[0.08em] uppercase">Category</h4>
        <ul className="flex flex-col gap-px">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <button
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                  categories.includes(c) ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}
                onClick={() => toggleCategory(c)}
                aria-pressed={categories.includes(c)}
              >
                {categories.includes(c) && <Check className="size-3" aria-hidden />}
                {CATEGORY_LABELS[c]}
                <span className="text-muted-foreground/70 ml-auto text-[11px]">
                  {models.filter((m) => m.categories.includes(c)).length}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Separator />

      <div>
        <div className="mb-2 flex items-center justify-between text-[10px] font-medium tracking-[0.08em] uppercase">
          <h4 className="text-muted-foreground/80">Max input price</h4>
          <output className="tnum text-muted-foreground tracking-normal normal-case">${maxPrice.toFixed(2)} / 1M</output>
        </div>
        <Slider
          value={[maxPrice]}
          onValueChange={([v]) => setMaxPrice(v)}
          min={0}
          max={50}
          step={1}
          aria-label="Maximum input price per million tokens"
        />
      </div>

      {activeFilters > 0 && (
        <Button variant="ghost" size="sm" onClick={reset} className="justify-start self-start">
          <X /> Clear filters
        </Button>
      )}
    </div>
  )

  return (
    <MarketingLayout>
      <header className="border-b py-9 sm:py-12">
        <div className="container-page flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl">Models</h1>
            <p className="text-muted-foreground mt-2 max-w-[62ch] text-[15px]">
              {models.length} models from {creators.length} creators, all behind one API. Compare
              context, pricing and latency.
            </p>
          </div>
          <Button asChild>
            <Link to="/playground">
              <Sparkles /> Open playground
            </Link>
          </Button>
        </div>
      </header>

      <div className="container-page grid items-start gap-8 py-6 pb-12 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Desktop filter rail */}
        <aside className="sticky top-20 hidden lg:block" aria-label="Filters">
          {filterPanel}
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
              <Input
                placeholder="Search models, creators, capabilities…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search models"
                className="pl-9"
              />
              {query && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-1/2 right-1 -translate-y-1/2"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X />
                </Button>
              )}
            </div>

            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden">
                  <SlidersHorizontal /> Filters
                  {activeFilters > 0 && <Badge variant="brand" className="ml-1 h-4 px-1.5">{activeFilters}</Badge>}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] overflow-y-auto">
                <SheetTitle className="text-sm">Filters</SheetTitle>
                <div className="mt-4">{filterPanel}</div>
              </SheetContent>
            </Sheet>

            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger size="sm" aria-label="Sort models" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.key} value={s.key}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="bg-muted inline-flex rounded-md border p-0.5" role="group" aria-label="View">
              <button
                aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
                aria-label="Grid view"
                className={cn('grid size-7 place-items-center rounded-sm transition-colors', view === 'grid' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
              >
                <Grid2x2 className="size-3.5" aria-hidden />
              </button>
              <button
                aria-pressed={view === 'list'}
                onClick={() => setView('list')}
                aria-label="List view"
                className={cn('grid size-7 place-items-center rounded-sm transition-colors', view === 'list' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
              >
                <List className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-xs whitespace-nowrap text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? 'model' : 'models'}
            </span>
            {creator && (
              <Badge variant="brand" className="gap-1">
                {creators.find((c) => c.slug === creator)?.name}
                <button aria-label="Remove creator filter" onClick={() => setCreator(null)}>
                  <X className="size-2.5" aria-hidden />
                </button>
              </Badge>
            )}
            {categories.map((c) => (
              <Badge key={c} variant="brand" className="gap-1">
                {CATEGORY_LABELS[c]}
                <button aria-label={`Remove ${CATEGORY_LABELS[c]}`} onClick={() => toggleCategory(c)}>
                  <X className="size-2.5" aria-hidden />
                </button>
              </Badge>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border py-16 text-center">
              <Search className="text-muted-foreground/60 size-7" aria-hidden />
              <h4 className="text-sm font-medium">No models match those filters</h4>
              <p className="text-muted-foreground max-w-[40ch] text-sm">Try a broader search or clear the active filters.</p>
              <Button variant="outline" size="sm" onClick={reset}>
                Clear filters
              </Button>
            </div>
          ) : view === 'grid' ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((model) => (
                <Link
                  key={model.id}
                  to={`/models/${model.slug}`}
                  className="bg-card group flex min-w-0 flex-col gap-3 rounded-xl border p-4 transition-all hover:-translate-y-px hover:border-foreground/20 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="bg-muted grid size-[30px] shrink-0 place-items-center rounded-md border text-xs font-semibold">
                      {model.name.split(' ').slice(1, 2)[0]?.[0] ?? 'V'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">{model.name}</h3>
                      <span className="text-muted-foreground text-[11px]">{model.creator}</span>
                    </div>
                    {model.status !== 'stable' && (
                      <Badge variant={model.status === 'beta' ? 'warning' : 'info'} className="h-5">
                        {model.status}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground line-clamp-2 text-xs leading-normal">{model.tagline}</p>
                  <div className="grid grid-cols-3 gap-2 border-t pt-3">
                    {[
                      ['Context', compact(model.context)],
                      ['Input', perMillion(model.inputPrice)],
                      ['Output', perMillion(model.outputPrice)],
                    ].map(([label, value]) => (
                      <div key={label} className="flex min-w-0 flex-col gap-px">
                        <span className="text-muted-foreground/70 text-[10px] tracking-[0.06em] uppercase">{label}</span>
                        <strong className="tnum truncate text-xs font-medium">{value}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {model.categories.slice(0, 2).map((c) => (
                      <Badge key={c} variant="secondary" className="h-5 font-normal">
                        {CATEGORY_LABELS[c]}
                      </Badge>
                    ))}
                    {model.modalities.input.includes('image') && !model.categories.includes('vision') && (
                      <Badge variant="secondary" className="h-5 font-normal">
                        Image input
                      </Badge>
                    )}
                    <ArrowRight className="text-muted-foreground/50 ml-auto size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-card overflow-hidden rounded-xl border">
              <div className="overflow-x-auto">
                <div className="min-w-[640px]">
                  <div className="bg-muted/60 text-muted-foreground grid grid-cols-[minmax(0,2.2fr)_repeat(3,minmax(0,1fr))_88px] gap-4 border-b px-4 py-2.5 text-[10px] font-medium tracking-[0.06em] uppercase">
                    <span>Model</span>
                    <span className="text-right">Context</span>
                    <span className="text-right">Input</span>
                    <span className="text-right">Output</span>
                    <span className="text-right">Latency</span>
                  </div>
                  {filtered.map((model) => (
                    <Link
                      key={model.id}
                      to={`/models/${model.slug}`}
                      className="hover:bg-muted/50 grid grid-cols-[minmax(0,2.2fr)_repeat(3,minmax(0,1fr))_88px] items-center gap-4 border-b px-4 py-2.5 text-xs transition-colors last:border-b-0"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="bg-muted grid size-6 shrink-0 place-items-center rounded-md border text-[10px] font-semibold">
                          {model.name.split(' ').slice(1, 2)[0]?.[0] ?? 'V'}
                        </span>
                        <span className="flex min-w-0 flex-col leading-tight">
                          <strong className="truncate text-xs font-medium">{model.name}</strong>
                          <span className="text-muted-foreground text-[10px]">{model.creator}</span>
                        </span>
                      </span>
                      <span className="tnum text-muted-foreground text-right">{compact(model.context)}</span>
                      <span className="tnum text-muted-foreground text-right">{perMillion(model.inputPrice)}</span>
                      <span className="tnum text-muted-foreground text-right">{perMillion(model.outputPrice)}</span>
                      <span className="tnum text-muted-foreground text-right">{model.latencyP50} ms</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MarketingLayout>
  )
}
