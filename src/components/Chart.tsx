import { useId, useMemo, useState } from 'react'

export type ChartKind = 'area' | 'bar' | 'line'

export interface Series {
  name: string
  values: number[]
  color?: string
}

interface ChartProps {
  kind?: ChartKind
  labels: string[]
  series: Series[]
  height?: number
  formatValue?: (v: number) => string
  formatLabel?: (l: string) => string
  showGrid?: boolean
  ariaLabel: string
  stacked?: boolean
}

const PALETTE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']

/**
 * Lightweight, dependency-free SVG chart.
 * Responsive by design: the SVG scales with its container and text stays legible.
 */
export function Chart({
  kind = 'area',
  labels,
  series,
  height = 180,
  formatValue = (v) => String(Math.round(v)),
  formatLabel = (l) => l,
  showGrid = true,
  ariaLabel,
  stacked = false,
}: ChartProps) {
  const uid = useId().replace(/[:]/g, '')
  const [hover, setHover] = useState<number | null>(null)

  const W = 720
  const H = height
  const pad = { top: 12, right: 4, bottom: 22, left: 4 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom

  const max = useMemo(() => {
    const totals = labels.map((_, i) =>
      stacked
        ? series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)
        : Math.max(...series.map((s) => s.values[i] ?? 0)),
    )
    return Math.max(1, ...totals)
  }, [labels, series, stacked])

  const x = (i: number) => pad.left + (labels.length <= 1 ? innerW / 2 : (i / (labels.length - 1)) * innerW)
  const y = (v: number) => pad.top + innerH - (v / max) * innerH

  const bandW = innerW / Math.max(1, labels.length)
  const barW = stacked ? Math.min(28, bandW * 0.56) : Math.min(18, (bandW * 0.64) / Math.max(1, series.length))

  const linePath = (values: number[]) =>
    values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')

  const areaPath = (values: number[]) =>
    `${linePath(values)} L${x(values.length - 1).toFixed(1)},${pad.top + innerH} L${x(0).toFixed(1)},${pad.top + innerH} Z`

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHover(null)}
        className="overflow-visible"
      >
        <defs>
          {series.map((s, si) => (
            <linearGradient key={s.name} id={`g-${uid}-${si}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? PALETTE[si % PALETTE.length]} stopOpacity="0.18" />
              <stop offset="100%" stopColor={s.color ?? PALETTE[si % PALETTE.length]} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {showGrid &&
          [0, 0.5, 1].map((g) => (
            <line
              key={g}
              x1={pad.left}
              x2={W - pad.right}
              y1={pad.top + innerH * g}
              y2={pad.top + innerH * g}
              stroke="var(--border)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

        {kind === 'area' &&
          !stacked &&
          series.map((s, si) => (
            <g key={s.name}>
              <path d={areaPath(s.values)} fill={`url(#g-${uid}-${si})`} />
              <path
                d={linePath(s.values)}
                fill="none"
                stroke={s.color ?? PALETTE[si % PALETTE.length]}
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}

        {kind === 'line' &&
          series.map((s, si) => (
            <path
              key={s.name}
              d={linePath(s.values)}
              fill="none"
              stroke={s.color ?? PALETTE[si % PALETTE.length]}
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}

        {(kind === 'bar' || stacked) &&
          labels.map((_, i) => {
            let acc = 0
            return (
              <g key={i}>
                {series.map((s, si) => {
                  const v = s.values[i] ?? 0
                  const h = (v / max) * innerH
                  const yy = stacked ? pad.top + innerH - acc - h : y(v)
                  acc += h
                  const bx = stacked
                    ? pad.left + bandW * i + (bandW - barW) / 2
                    : pad.left + bandW * i + bandW / 2 - (series.length * barW) / 2 + si * barW
                  return (
                    <rect
                      key={s.name}
                      x={bx}
                      y={yy}
                      width={stacked ? barW : Math.max(2, barW - 2)}
                      height={Math.max(0, h)}
                      rx="2"
                      fill={s.color ?? PALETTE[si % PALETTE.length]}
                      opacity={hover === null || hover === i ? 1 : 0.45}
                      className="transition-opacity duration-100"
                    />
                  )
                })}
              </g>
            )
          })}

        {labels.map((_, i) => (
          <rect
            key={`hit-${i}`}
            x={pad.left + bandW * i}
            y={pad.top}
            width={bandW}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}

        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={pad.top}
            y2={pad.top + innerH}
            stroke="var(--border)"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {labels.map((label, i) => {
          const keep = i === 0 || i === labels.length - 1 || i === Math.floor((labels.length - 1) / 2)
          if (!keep) return null
          return (
            <text
              key={label}
              x={x(i)}
              y={H - 6}
              textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}
              fontSize="6"
              fill="var(--muted-foreground)"
              fontFamily="var(--font-sans)"
            >
              {formatLabel(label)}
            </text>
          )
        })}
      </svg>

      {hover !== null && (
        <div className="bg-foreground text-background pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-sm px-2 py-1 text-[11px] whitespace-nowrap shadow-md" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <strong className="font-semibold">{formatLabel(labels[hover])}</strong>
          {series.map((s) => (
            <span key={s.name} className="ml-2">
              {formatValue(s.values[hover] ?? 0)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function Sparkline({
  values,
  color = 'var(--chart-1)',
  height = 32,
}: {
  values: number[]
  color?: string
  height?: number
}) {
  const W = 100
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const pts = values
    .map((v, i) => {
      const px = (i / Math.max(1, values.length - 1)) * W
      const py = height - ((v - min) / Math.max(1, max - min)) * (height - 4) - 2
      return `${px.toFixed(2)},${py.toFixed(2)}`
    })
    .join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" width="100%" height={height} aria-hidden>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function Donut({
  segments,
  size = 96,
  thickness = 10,
  centerLabel,
}: {
  segments: { value: number; color: string; label: string }[]
  size?: number
  thickness?: number
  centerLabel?: string
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Distribution">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={thickness} />
        {segments.map((s) => {
          const len = (s.value / total) * c
          const el = (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )
          offset += len
          return el
        })}
      </svg>
      {centerLabel && (
        <div className="absolute inset-0 grid place-items-center text-xs font-semibold">{centerLabel}</div>
      )}
    </div>
  )
}

export function Legend({ items }: { items: { label: string; color: string; value?: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map((item) => (
        <li key={item.label} className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ background: item.color }} />
          {item.label}
          {item.value && <span className="text-foreground tnum font-medium">{item.value}</span>}
        </li>
      ))}
    </ul>
  )
}
