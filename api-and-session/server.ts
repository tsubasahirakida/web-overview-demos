import { serve } from '@hono/node-server'
import { Hono, type Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { html } from 'hono/html'

type Note = { id: number; title: string }

const PORT = 3000
const notes: Note[] = [
  { id: 1, title: '牛乳を買う' },
  { id: 2, title: '本を返す' },
]

// デモ用の固定ユーザー。本番ではこのように書かない
const DEMO_USER = 'demo'
const DEMO_PASSWORD = 'demo-password'

// セッション ID -> ユーザー名。サーバを止めると消える
const sessions = new Map<string, string>()

function hasTitle(input: unknown): input is { title: string } {
  return (
    typeof input === 'object' &&
    input !== null &&
    'title' in input &&
    typeof input.title === 'string' &&
    input.title !== ''
  )
}

function isDemoLogin(input: unknown) {
  return (
    typeof input === 'object' &&
    input !== null &&
    'user' in input &&
    'password' in input &&
    input.user === DEMO_USER &&
    input.password === DEMO_PASSWORD
  )
}

function currentUser(c: Context) {
  const sid = getCookie(c, 'sid')
  return sid ? sessions.get(sid) : undefined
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

app.post('/login', async (c) => {
  if (!isDemoLogin(await c.req.json())) {
    return c.json({ error: 'ユーザー名かパスワードが違います' }, 401)
  }
  const sid = crypto.randomUUID()
  sessions.set(sid, DEMO_USER)
  setCookie(c, 'sid', sid, { httpOnly: true, sameSite: 'Lax', path: '/' })
  return c.json({ user: DEMO_USER })
})

app.post('/logout', (c) => {
  const sid = getCookie(c, 'sid')
  if (sid) sessions.delete(sid)
  deleteCookie(c, 'sid', { path: '/' })
  return c.body(null, 204)
})

app.get('/api/me', (c) => {
  const user = currentUser(c)
  if (!user) return c.json({ error: 'ログインしてください' }, 401)
  return c.json({ user })
})

app.get('/api/notes', (c) => c.json(notes))

app.get('/api/notes/:id', (c) => {
  const note = notes.find((item) => item.id === Number(c.req.param('id')))
  return note ? c.json(note) : c.json({ error: 'not found' }, 404)
})

app.post('/api/notes', async (c) => {
  if (!currentUser(c)) return c.json({ error: 'ログインしてください' }, 401)
  const input: unknown = await c.req.json()
  if (!hasTitle(input)) return c.json({ error: 'title が必要です' }, 400)
  const note = { id: notes.length + 1, title: input.title }
  notes.push(note)
  return c.json(note, 201)
})

app.notFound((c) => c.json({ error: 'not found' }, 404))

app.onError((error, c) => {
  console.error(error)
  if (error instanceof SyntaxError) return c.json({ error: 'JSON が壊れています' }, 400)
  return c.json({ error: 'server error' }, 500)
})

serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`http://localhost:${PORT}/ で待っています`)
})
