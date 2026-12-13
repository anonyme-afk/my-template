/**
 * Model catalogue fixtures.
 * All creators are fictional so the template ships without third-party marks.
 */

export type Modality = 'text' | 'image' | 'audio' | 'video' | 'pdf'

export type ModelCategory = 'flagship' | 'fast' | 'reasoning' | 'vision' | 'open' | 'embedding'

export type ModelStatus = 'stable' | 'beta' | 'preview'

export interface Model {
  id: string
  slug: string
  name: string
  creator: string
  creatorSlug: string
  tagline: string
  description: string
  context: number
  maxOutput: number
  inputPrice: number
  outputPrice: number
  cachedInputPrice?: number
  released: string
  modalities: { input: Modality[]; output: Modality[] }
  capabilities: string[]
  categories: ModelCategory[]
  benchmarks: { name: string; score: number }[]
  latencyP50: number
  throughput: number
  popularity: number
  status: ModelStatus
  license: string
  featured?: boolean
}

export const CATEGORY_LABELS: Record<ModelCategory, string> = {
  flagship: 'Flagship',
  fast: 'Fast',
  reasoning: 'Reasoning',
  vision: 'Vision',
  open: 'Open weights',
  embedding: 'Embedding',
}

export const models: Model[] = [
  {
    id: 'vela-lumen-2-pro',
    slug: 'vela-lumen-2-pro',
    name: 'Vela Lumen 2 Pro',
    creator: 'Vela',
    creatorSlug: 'vela',
    tagline: 'Frontier reasoning and long-context understanding.',
    description:
      'Lumen 2 Pro is our general-purpose flagship. It handles deep multi-step reasoning, long documents and precise structured output, with a 1M-token context window and native tool use. Best for agents, analysis and complex generation where quality matters more than latency.',
    context: 1_000_000,
    maxOutput: 32_768,
    inputPrice: 3,
    outputPrice: 15,
    cachedInputPrice: 0.3,
    released: '2025-11-18',
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    capabilities: ['Tool use', 'JSON mode', 'Structured output', 'Streaming', 'Prompt caching', 'Batch'],
    categories: ['flagship', 'reasoning', 'vision'],
    benchmarks: [
      { name: 'Reasoning', score: 92.4 },
      { name: 'Coding', score: 88.1 },
      { name: 'Math', score: 90.7 },
      { name: 'Long context', score: 94.2 },
    ],
    latencyP50: 620,
    throughput: 78,
    popularity: 98,
    status: 'stable',
    license: 'Proprietary',
    featured: true,
  },
  {
    id: 'vela-lumen-2-flash',
    slug: 'vela-lumen-2-flash',
    name: 'Vela Lumen 2 Flash',
    creator: 'Vela',
    creatorSlug: 'vela',
    tagline: 'Near-flagship quality at a fraction of the latency.',
    description:
      'A distilled take on Lumen 2 tuned for interactive products. Sub-second first token, strong instruction following and a 256K context window. The default choice for chat interfaces, classification and extraction at scale.',
    context: 256_000,
    maxOutput: 16_384,
    inputPrice: 0.35,
    outputPrice: 1.4,
    cachedInputPrice: 0.035,
    released: '2025-11-18',
    modalities: { input: ['text', 'image'], output: ['text'] },
    capabilities: ['Tool use', 'JSON mode', 'Streaming', 'Prompt caching', 'Batch'],
    categories: ['fast', 'vision'],
    benchmarks: [
      { name: 'Reasoning', score: 84.6 },
      { name: 'Coding', score: 81.3 },
      { name: 'Math', score: 79.8 },
      { name: 'Long context', score: 86.5 },
    ],
    latencyP50: 210,
    throughput: 312,
    popularity: 94,
    status: 'stable',
    license: 'Proprietary',
    featured: true,
  },
  {
    id: 'vela-atlas-1-max',
    slug: 'vela-atlas-1-max',
    name: 'Vela Atlas 1 Max',
    creator: 'Vela',
    creatorSlug: 'vela',
    tagline: 'Extended thinking for research-grade problems.',
    description:
      'Atlas spends more compute before it answers. It is built for theorem proving, codebase-scale refactors and scientific analysis where a wrong answer costs more than a slow one. Exposes a reasoning budget you control per request.',
    context: 512_000,
    maxOutput: 64_000,
    inputPrice: 12,
    outputPrice: 48,
    released: '2026-01-09',
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    capabilities: ['Tool use', 'Structured output', 'Streaming', 'Reasoning budget', 'Batch'],
    categories: ['flagship', 'reasoning'],
    benchmarks: [
      { name: 'Reasoning', score: 96.1 },
      { name: 'Coding', score: 93.4 },
      { name: 'Math', score: 97.2 },
      { name: 'Long context', score: 91.8 },
    ],
    latencyP50: 2400,
    throughput: 34,
    popularity: 89,
    status: 'stable',
    license: 'Proprietary',
    featured: true,
  },
  {
    id: 'vela-vision-1',
    slug: 'vela-vision-1',
    name: 'Vela Vision 1',
    creator: 'Vela',
    creatorSlug: 'vela',
    tagline: 'Document, chart and screen understanding.',
    description:
      'Vision 1 is optimized for reading dense documents: scanned PDFs, financial tables, dashboards and UI screenshots. It returns grounded bounding boxes alongside text so interfaces can highlight what it read.',
    context: 128_000,
    maxOutput: 8_192,
    inputPrice: 1.2,
    outputPrice: 4.8,
    released: '2025-09-30',
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    capabilities: ['JSON mode', 'Streaming', 'Grounded boxes', 'Batch'],
    categories: ['vision', 'fast'],
    benchmarks: [
      { name: 'Reasoning', score: 78.2 },
      { name: 'Coding', score: 64.5 },
      { name: 'Math', score: 70.1 },
      { name: 'Long context', score: 74.9 },
    ],
    latencyP50: 480,
    throughput: 140,
    popularity: 76,
    status: 'stable',
    license: 'Proprietary',
  },
  {
    id: 'vela-embed-3',
    slug: 'vela-embed-3',
    name: 'Vela Embed 3',
    creator: 'Vela',
    creatorSlug: 'vela',
    tagline: 'Multilingual embeddings for retrieval.',
    description:
      'A 3072-dimension embedding model trained for retrieval and clustering across 96 languages. Matryoshka truncation lets you shrink vectors to 512 dimensions with minimal quality loss.',
    context: 8_192,
    maxOutput: 0,
    inputPrice: 0.02,
    outputPrice: 0,
    released: '2025-07-14',
    modalities: { input: ['text'], output: ['text'] },
    capabilities: ['Matryoshka', 'Batch', '96 languages'],
    categories: ['embedding', 'fast'],
    benchmarks: [
      { name: 'Retrieval', score: 71.3 },
      { name: 'Clustering', score: 63.8 },
      { name: 'Classification', score: 74.6 },
      { name: 'Multilingual', score: 69.2 },
    ],
    latencyP50: 60,
    throughput: 1200,
    popularity: 68,
    status: 'stable',
    license: 'Proprietary',
  },
  {
    id: 'northwind-n1-instruct',
    slug: 'northwind-n1-instruct',
    name: 'Northwind N1 Instruct',
    creator: 'Northwind Labs',
    creatorSlug: 'northwind-labs',
    tagline: 'Open weights, strong instruction following.',
    description:
      'An Apache-2.0 model from Northwind Labs with excellent instruction adherence and a compact footprint. Deployable on-premise through Vela Dedicated.',
    context: 128_000,
    maxOutput: 8_192,
    inputPrice: 0.18,
    outputPrice: 0.6,
    released: '2025-10-02',
    modalities: { input: ['text'], output: ['text'] },
    capabilities: ['JSON mode', 'Streaming', 'Fine-tuning', 'Open weights'],
    categories: ['open', 'fast'],
    benchmarks: [
      { name: 'Reasoning', score: 72.5 },
      { name: 'Coding', score: 69.1 },
      { name: 'Math', score: 64.4 },
      { name: 'Long context', score: 70.8 },
    ],
    latencyP50: 260,
    throughput: 240,
    popularity: 72,
    status: 'stable',
    license: 'Apache 2.0',
  },
  {
    id: 'meridian-m2-preview',
    slug: 'meridian-m2-preview',
    name: 'Meridian M2',
    creator: 'Meridian',
    creatorSlug: 'meridian',
    tagline: 'Creative long-form writing and editing.',
    description:
      'Meridian M2 is tuned for tone-sensitive writing: marketing copy, narrative rewriting and multi-turn editing. It keeps a style guide in mind across very long sessions.',
    context: 200_000,
    maxOutput: 12_000,
    inputPrice: 1.5,
    outputPrice: 6,
    released: '2026-01-22',
    modalities: { input: ['text', 'pdf'], output: ['text'] },
    capabilities: ['Streaming', 'Prompt caching', 'Style memory'],
    categories: ['flagship'],
    benchmarks: [
      { name: 'Reasoning', score: 76.4 },
      { name: 'Coding', score: 61.2 },
      { name: 'Math', score: 58.7 },
      { name: 'Long context', score: 82.3 },
    ],
    latencyP50: 540,
    throughput: 96,
    popularity: 64,
    status: 'preview',
    license: 'Proprietary',
  },
  {
    id: 'kinetic-k1-reason',
    slug: 'kinetic-k1-reason',
    name: 'Kinetic K1 Reason',
    creator: 'Kinetic',
    creatorSlug: 'kinetic',
    tagline: 'Compact reasoning model for agents.',
    description:
      'Kinetic K1 is a small reasoning model that plans tool calls well for its size. Good default for agent loops where cost per step matters.',
    context: 131_072,
    maxOutput: 16_384,
    inputPrice: 0.8,
    outputPrice: 3.2,
    released: '2025-12-11',
    modalities: { input: ['text'], output: ['text'] },
    capabilities: ['Tool use', 'JSON mode', 'Streaming', 'Reasoning budget'],
    categories: ['reasoning', 'fast'],
    benchmarks: [
      { name: 'Reasoning', score: 81.9 },
      { name: 'Coding', score: 78.6 },
      { name: 'Math', score: 77.4 },
      { name: 'Long context', score: 73.1 },
    ],
    latencyP50: 900,
    throughput: 120,
    popularity: 70,
    status: 'stable',
    license: 'Proprietary',
  },
  {
    id: 'aperture-a3-omni',
    slug: 'aperture-a3-omni',
    name: 'Aperture A3 Omni',
    creator: 'Aperture',
    creatorSlug: 'aperture',
    tagline: 'Speech and audio understanding.',
    description:
      'Transcribes, diarizes and reasons over audio up to four hours long. Accepts text alongside audio for meeting-summary workflows.',
    context: 64_000,
    maxOutput: 4_096,
    inputPrice: 0.9,
    outputPrice: 3.6,
    released: '2025-08-20',
    modalities: { input: ['text', 'audio'], output: ['text'] },
    capabilities: ['Diarization', 'Streaming', 'Timestamps'],
    categories: ['vision'],
    benchmarks: [
      { name: 'Reasoning', score: 69.8 },
      { name: 'Coding', score: 52.1 },
      { name: 'Math', score: 55.3 },
      { name: 'Long context', score: 66.4 },
    ],
    latencyP50: 380,
    throughput: 180,
    popularity: 58,
    status: 'stable',
    license: 'Proprietary',
  },
  {
    id: 'northwind-n1-mini',
    slug: 'northwind-n1-mini',
    name: 'Northwind N1 Mini',
    creator: 'Northwind Labs',
    creatorSlug: 'northwind-labs',
    tagline: 'Tiny open model for edge and batch.',
    description:
      'A 3B-parameter open model that runs cheaply at enormous volume. Ideal for tagging, routing and pre-filtering before a larger model.',
    context: 32_768,
    maxOutput: 4_096,
    inputPrice: 0.04,
    outputPrice: 0.12,
    released: '2025-10-02',
    modalities: { input: ['text'], output: ['text'] },
    capabilities: ['Streaming', 'Open weights', 'Fine-tuning'],
    categories: ['open', 'fast'],
    benchmarks: [
      { name: 'Reasoning', score: 58.2 },
      { name: 'Coding', score: 51.4 },
      { name: 'Math', score: 44.9 },
      { name: 'Long context', score: 49.6 },
    ],
    latencyP50: 120,
    throughput: 640,
    popularity: 61,
    status: 'stable',
    license: 'Apache 2.0',
  },
  {
    id: 'meridian-m2-lite',
    slug: 'meridian-m2-lite',
    name: 'Meridian M2 Lite',
    creator: 'Meridian',
    creatorSlug: 'meridian',
    tagline: 'Fast writing assistant for product copy.',
    description:
      'The lighter Meridian model keeps the editorial voice of M2 at a lower price, with a 64K window and lower latency.',
    context: 64_000,
    maxOutput: 8_192,
    inputPrice: 0.5,
    outputPrice: 2,
    released: '2026-01-22',
    modalities: { input: ['text'], output: ['text'] },
    capabilities: ['Streaming', 'Batch'],
    categories: ['fast'],
    benchmarks: [
      { name: 'Reasoning', score: 68.1 },
      { name: 'Coding', score: 55.7 },
      { name: 'Math', score: 52.2 },
      { name: 'Long context', score: 71.5 },
    ],
    latencyP50: 240,
    throughput: 280,
    popularity: 55,
    status: 'stable',
    license: 'Proprietary',
  },
  {
    id: 'kinetic-k1-vision',
    slug: 'kinetic-k1-vision',
    name: 'Kinetic K1 Vision',
    creator: 'Kinetic',
    creatorSlug: 'kinetic',
    tagline: 'Spatial understanding for images and video frames.',
    description:
      'Accepts image sequences and reasons about motion, layout and object relationships. Useful for quality inspection and media tagging.',
    context: 96_000,
    maxOutput: 8_192,
    inputPrice: 1.1,
    outputPrice: 4.4,
    released: '2026-02-03',
    modalities: { input: ['text', 'image', 'video'], output: ['text'] },
    capabilities: ['JSON mode', 'Streaming', 'Frame sequences'],
    categories: ['vision', 'flagship'],
    benchmarks: [
      { name: 'Reasoning', score: 74.9 },
      { name: 'Coding', score: 58.3 },
      { name: 'Math', score: 61.7 },
      { name: 'Long context', score: 68.2 },
    ],
    latencyP50: 700,
    throughput: 88,
    popularity: 49,
    status: 'beta',
    license: 'Proprietary',
  },
]

export const creators = [
  { slug: 'vela', name: 'Vela', count: models.filter((m) => m.creatorSlug === 'vela').length, firstParty: true },
  { slug: 'northwind-labs', name: 'Northwind Labs', count: models.filter((m) => m.creatorSlug === 'northwind-labs').length, firstParty: false },
  { slug: 'meridian', name: 'Meridian', count: models.filter((m) => m.creatorSlug === 'meridian').length, firstParty: false },
  { slug: 'kinetic', name: 'Kinetic', count: models.filter((m) => m.creatorSlug === 'kinetic').length, firstParty: false },
  { slug: 'aperture', name: 'Aperture', count: models.filter((m) => m.creatorSlug === 'aperture').length, firstParty: false },
]

export function getModel(slug: string): Model | undefined {
  return models.find((m) => m.slug === slug)
}

export function relatedModels(model: Model, limit = 3): Model[] {
  return models
    .filter((m) => m.id !== model.id)
    .sort((a, b) => {
      const overlap = (m: Model) => m.categories.filter((c) => model.categories.includes(c)).length
      return overlap(b) - overlap(a) || b.popularity - a.popularity
    })
    .slice(0, limit)
}
