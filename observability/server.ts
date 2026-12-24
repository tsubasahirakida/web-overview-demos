import { serve } from '@hono/node-server'
import { Hono } from 'hono'

type Note = { id: number; title: string }

const notes: Note[] = [{ id: 1, title: '牛乳を買う' }]
const durations: number[] = []
let errors = 0
let dbCalls = 0

// DB の代わり。20回に1回だけ遅くする
async function queryNotes() {
  dbCalls += 1
  const wait = dbCalls % 20 === 0 ? 500 : 5 + ((dbCalls * 7) % 30)
  await new Promise((resolve) => setTimeout(resolve, wait))
  return notes
}

const app = new Hono<{ Variables: { dbMs: number } }>()

app.use(async (c, next) => {
  if (c.req.path === '/metrics') return next()

  const received = c.req.header('x-request-id')
  const id = received && /^[\w-]{1,64}$/.test(received) ? received : crypto.randomUUID()
  const start = performance.now()
  await next()
  const ms = performance.now() - start
  const dbMs = c.get('dbMs') ?? 0

  c.header('X-Request-Id', id)
  c.header('Server-Timing', `db;dur=${dbMs.toFixed(1)}, app;dur=${(ms - dbMs).toFixed(1)}`)

  durations.push(ms)
  if (c.res.status >= 500) errors += 1
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      id,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      ms: round(ms),
      dbMs: round(dbMs),
    }),
  )
})

app.get('/api/notes', async (c) => {
  const start = performance.now()
  const result = await queryNotes()
  c.set('dbMs', performance.now() - start)
  return c.json(result)
})

app.get('/metrics', (c) => {
  const sorted = [...durations].sort((a, b) => a - b)
  const percentile = (p: number) => round(sorted[Math.ceil((p / 100) * sorted.length) - 1] ?? 0)
  const total = sorted.reduce((sum, ms) => sum + ms, 0)
  return c.json({
    requests: sorted.length,
    errors,
    avgMs: round(sorted.length ? total / sorted.length : 0),
    p50Ms: percentile(50),
    p95Ms: percentile(95),
    p99Ms: percentile(99),
    maxMs: round(sorted.at(-1) ?? 0),
  })
})

function round(ms: number) {
  return Math.round(ms * 10) / 10
}

serve({ fetch: app.fetch, port: 3000, hostname: '127.0.0.1' }, () => {
  console.log('http://localhost:3000/ で待っています')
})
