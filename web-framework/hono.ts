import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { html } from 'hono/html'

type Note = { id: number; title: string }

const PORT = 3000
const notes: Note[] = [
  { id: 1, title: '牛乳を買う' },
  { id: 2, title: '本を返す' },
]

function hasTitle(input: unknown): input is { title: string } {
  return (
    typeof input === 'object' &&
    input !== null &&
    'title' in input &&
    typeof input.title === 'string' &&
    input.title !== ''
  )
}

const app = new Hono()

app.use(async (c, next) => {
  const start = performance.now()
  await next()
  const ms = (performance.now() - start).toFixed(1)
  console.log(`${c.req.method} ${c.req.path} ${c.res.status} ${ms}ms`)
})

app.get('/', (c) =>
  c.html(
    html`<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1><ul>${notes.map(
      (note) => html`<li>${note.title}</li>`,
    )}</ul>`,
  ),
)

app.get('/api/notes', (c) => c.json(notes))

app.get('/api/notes/:id', (c) => {
  const note = notes.find((item) => item.id === Number(c.req.param('id')))
  return note ? c.json(note) : c.json({ error: 'not found' }, 404)
})

app.post('/api/notes', async (c) => {
  const input: unknown = await c.req.json()
  if (!hasTitle(input)) return c.json({ error: 'title が必要です' }, 400)
  const note = { id: notes.length + 1, title: input.title }
  notes.push(note)
  return c.json(note, 201)
})

app.notFound((c) => c.json({ error: 'not found' }, 404))

serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`http://localhost:${PORT}/ で待っています`)
})
