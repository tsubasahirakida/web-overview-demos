import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'

type Note = { id: number; title: string }

const PORT = 3000
const notes: Note[] = [
  { id: 1, title: '牛乳を買う' },
  { id: 2, title: '本を返す' },
]

function send(res: ServerResponse, status: number, type: string, body: string) {
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  send(res, status, 'application/json', JSON.stringify(data))
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk)
  return Buffer.concat(chunks).toString()
}

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function renderPage() {
  const items = notes.map((note) => `<li>${escapeHtml(note.title)}</li>`).join('')
  return `<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1><ul>${items}</ul>`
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

const server = createServer(async (req, res) => {
  const start = performance.now()
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1)
    console.log(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`)
  })

  try {
    const { pathname } = new URL(req.url ?? '/', 'http://localhost')
    const one = pathname.match(/^\/api\/notes\/([^/]+)$/)

    if (req.method === 'GET' && pathname === '/') {
      send(res, 200, 'text/html; charset=utf-8', renderPage())
    } else if (req.method === 'GET' && pathname === '/api/notes') {
      sendJson(res, 200, notes)
    } else if (req.method === 'GET' && one) {
      const note = notes.find((item) => item.id === Number(one[1]))
      if (note) sendJson(res, 200, note)
      else sendJson(res, 404, { error: 'not found' })
    } else if (req.method === 'POST' && pathname === '/api/notes') {
      const input: unknown = JSON.parse(await readBody(req))
      if (!hasTitle(input)) {
        sendJson(res, 400, { error: 'title が必要です' })
        return
      }
      const note = { id: notes.length + 1, title: input.title }
      notes.push(note)
      sendJson(res, 201, note)
    } else {
      sendJson(res, 404, { error: 'not found' })
    }
  } catch (error) {
    console.error(error)
    if (error instanceof SyntaxError) sendJson(res, 400, { error: 'JSON が壊れています' })
    else sendJson(res, 500, { error: 'server error' })
  }
})

server.listen(PORT, () => {
  console.log(`http://localhost:${PORT}/ で待っています`)
})
