/** Documentation fixtures: quickstart, endpoints and API reference. */

export interface DocSection {
  id: string
  title: string
  items: { id: string; title: string; method?: 'GET' | 'POST' | 'DELETE' | 'PATCH' }[]
}

export const docNav: DocSection[] = [
  {
    id: 'start',
    title: 'Get started',
    items: [
      { id: 'introduction', title: 'Introduction' },
      { id: 'quickstart', title: 'Quickstart' },
      { id: 'models', title: 'Models & pricing' },
      { id: 'errors', title: 'Errors' },
    ],
  },
  {
    id: 'api',
    title: 'API reference',
    items: [
      { id: 'chat-completions', title: 'Chat completions', method: 'POST' },
      { id: 'embeddings', title: 'Embeddings', method: 'POST' },
      { id: 'list-models', title: 'List models', method: 'GET' },
      { id: 'usage', title: 'Usage', method: 'GET' },
      { id: 'keys', title: 'API keys', method: 'POST' },
    ],
  },
  {
    id: 'guides',
    title: 'Guides',
    items: [
      { id: 'streaming', title: 'Streaming' },
      { id: 'tool-calling', title: 'Tool calling' },
      { id: 'structured', title: 'Structured output' },
      { id: 'caching', title: 'Prompt caching' },
    ],
  },
]

export const languageTabs = ['cURL', 'TypeScript', 'Python'] as const
export type Language = (typeof languageTabs)[number]

export const codeSamples: Record<Language, string> = {
  cURL: `curl https://api.vela.ai/v1/chat/completions \\
  -H "Authorization: Bearer $VELA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "vela-lumen-2-flash",
    "messages": [
      { "role": "user", "content": "Summarize this contract." }
    ],
    "temperature": 0.2
  }'`,
  TypeScript: `import { Vela } from "@vela/sdk";

const vela = new Vela({ apiKey: process.env.VELA_API_KEY });

const res = await vela.chat.completions.create({
  model: "vela-lumen-2-flash",
  messages: [{ role: "user", content: "Summarize this contract." }],
  temperature: 0.2,
});

console.log(res.choices[0].message.content);`,
  Python: `from vela import Vela

vela = Vela(api_key=os.environ["VELA_API_KEY"])

res = vela.chat.completions.create(
    model="vela-lumen-2-flash",
    messages=[{"role": "user", "content": "Summarize this contract."}],
    temperature=0.2,
)

print(res.choices[0].message.content)`,
}

export interface Param {
  name: string
  type: string
  required: boolean
  description: string
  default?: string
}

export const chatParams: Param[] = [
  { name: 'model', type: 'string', required: true, description: 'Model identifier, e.g. vela-lumen-2-flash.' },
  { name: 'messages', type: 'Message[]', required: true, description: 'Conversation history, oldest first.' },
  { name: 'temperature', type: 'number', required: false, description: 'Sampling temperature between 0 and 2.', default: '1' },
  { name: 'max_tokens', type: 'integer', required: false, description: 'Upper bound on generated tokens.' },
  { name: 'stream', type: 'boolean', required: false, description: 'Stream tokens as server-sent events.', default: 'false' },
  { name: 'tools', type: 'Tool[]', required: false, description: 'Functions the model may call.' },
  { name: 'response_format', type: 'object', required: false, description: 'Set to { "type": "json_object" } for JSON output.' },
]

export const chatResponse = `{
  "id": "chatcmpl_8f2c1a",
  "object": "chat.completion",
  "created": 1771312800,
  "model": "vela-lumen-2-flash",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "The contract renews annually..." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 812, "completion_tokens": 264, "total_tokens": 1076 }
}`
