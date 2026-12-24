import { serve } from '@hono/node-server'
import { Hono } from 'hono'

type Note = { id: number; title: string }

const notes: Note[] = [{ id: 1, title: '牛乳を買う' }]

const app = new Hono()

app.use(async (c, next) => {
  await next()
  console.log(c.req.method, c.req.path, c.res.status)
})

app.get('/', (c) => {
  const items = notes.map((note) => `<li>${escapeHtml(note.title)}</li>`).join('')
  return c.html(`<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1><ul>${items}</ul>`)
})

app.get('/api/notes', (c) => c.json(notes))

app.get('/api/notes/:id', (c) => {
  const note = notes.find((n) => n.id === Number(c.req.param('id')))
  return note ? c.json(note) : c.json({ error: 'not found' }, 404)
})

app.post('/api/notes', async (c) => {
  const body: { title?: unknown } | null = await c.req.json().catch(() => null)
  if (typeof body?.title !== 'string' || body.title === '') {
    return c.json({ error: 'title is required' }, 400)
  }
  const note = { id: notes.length + 1, title: body.title }
  notes.push(note)
  return c.json(note, 201)
})

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const port = Number(process.env.PORT ?? 3000)
const hostname = process.env.HOST ?? '0.0.0.0'

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`listening on ${info.address}:${info.port}`)
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => process.exit(0))
}
