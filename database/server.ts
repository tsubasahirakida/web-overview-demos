import { serve } from '@hono/node-server'
import { Hono, type Context } from 'hono'
import { html } from 'hono/html'
import pg, { type QueryResultRow } from 'pg'

type Note = { id: number; title: string }
type Env = { Variables: { dbMs: number; sqlCount: number } }

const PORT = 3000

// デモ用の接続先。本番のパスワードはコードに書かない
const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ??
    'postgres://postgres:demo-password@127.0.0.1:5432/memo',
  max: 5,
  connectionTimeoutMillis: 3000,
})

pool.on('error', (error) => console.error(`pool error: ${error.message}`))

// SQL を1本送り、かかった時間を記録する
async function query<T extends QueryResultRow>(
  c: Context<Env>,
  text: string,
  values: unknown[] = [],
) {
  const start = performance.now()
  const result = await pool.query<T>(text, values)
  const ms = performance.now() - start
  c.set('dbMs', c.get('dbMs') + ms)
  c.set('sqlCount', c.get('sqlCount') + 1)
  console.log(`  db=${ms.toFixed(1)}ms ${text}`)
  return result.rows
}

function hasTitle(input: unknown): input is { title: string } {
  return (
    typeof input === 'object' &&
    input !== null &&
    'title' in input &&
    typeof input.title === 'string' &&
    input.title !== ''
  )
}

const app = new Hono<Env>()

app.use(async (c, next) => {
  const start = performance.now()
  c.set('dbMs', 0)
  c.set('sqlCount', 0)
  await next()
  const ms = (performance.now() - start).toFixed(1)
  console.log(
    `${c.req.method} ${c.req.path} ${c.res.status} ${ms}ms db=${c.get('dbMs').toFixed(1)}ms sql=${c.get('sqlCount')}`,
  )
})

const listSql = 'SELECT id, title FROM notes ORDER BY id'
const oneSql = 'SELECT id, title FROM notes WHERE id = $1'

app.get('/', async (c) => {
  const notes = await query<Note>(c, listSql)
  return c.html(
    html`<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1><ul>${notes.map(
      (note) => html`<li>${note.title}</li>`,
    )}</ul>`,
  )
})

app.get('/api/notes', async (c) => c.json(await query<Note>(c, listSql)))

app.get('/api/notes/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id)) return c.json({ error: 'not found' }, 404)
  const [note] = await query<Note>(c, oneSql, [id])
  return note ? c.json(note) : c.json({ error: 'not found' }, 404)
})

app.post('/api/notes', async (c) => {
  const input: unknown = await c.req.json()
  if (!hasTitle(input)) return c.json({ error: 'title が必要です' }, 400)
  const [note] = await query<Note>(
    c,
    'INSERT INTO notes (title) VALUES ($1) RETURNING id, title',
    [input.title],
  )
  return c.json(note, 201)
})

// DB の返事に 0.5 秒かかる場合を作る
app.get('/slow', async (c) => {
  await query(c, 'SELECT pg_sleep(0.5)')
  return c.text('ok\n')
})

// 一覧を取ってから、1件ずつ SQL を送る（避けたい書き方）
app.get('/n-plus-1', async (c) => {
  const ids = await query<{ id: number }>(c, 'SELECT id FROM notes ORDER BY id')
  const notes: Note[] = []
  for (const { id } of ids) {
    const [note] = await query<Note>(c, oneSql, [id])
    if (note) notes.push(note)
  }
  return c.json(notes)
})

app.notFound((c) => c.json({ error: 'not found' }, 404))

app.onError((error, c) => {
  console.error(error.message)
  if (error instanceof SyntaxError) return c.json({ error: 'JSON が壊れています' }, 400)
  return c.json({ error: 'server error' }, 500)
})

serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`http://localhost:${PORT}/ で待っています`)
})
