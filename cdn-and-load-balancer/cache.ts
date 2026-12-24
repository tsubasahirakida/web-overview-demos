import { createServer, request, type IncomingHttpHeaders } from 'node:http'

const backends = [
  { port: 3001, healthy: true },
  { port: 3002, healthy: true },
]
let count = 0

type Entry = { headers: IncomingHttpHeaders; body: Buffer; storedAt: number; maxAge: number }
const cache = new Map<string, Entry>()

async function checkHealth() {
  for (const backend of backends) {
    const healthy = await fetch(`http://127.0.0.1:${backend.port}/health`, { signal: AbortSignal.timeout(1000) })
      .then((res) => res.ok)
      .catch(() => false)
    if (healthy !== backend.healthy) console.log(`${backend.port} は ${healthy ? '復帰' : '除外'}`)
    backend.healthy = healthy
  }
}
setInterval(checkHealth, 2000)

createServer((req, res) => {
  const key = `${req.headers.host}${req.url}`
  const hit = req.method === 'GET' ? cache.get(key) : undefined
  if (hit) {
    const age = Math.floor((Date.now() - hit.storedAt) / 1000)
    if (age < hit.maxAge) {
      res.writeHead(200, { ...hit.headers, age: String(age), 'x-cache': 'HIT' })
      res.end(hit.body)
      return
    }
    cache.delete(key)
  }

  const alive = backends.filter((backend) => backend.healthy)
  const target = alive[count++ % alive.length]
  if (!target) {
    res.writeHead(503).end('no healthy backend\n')
    return
  }

  const before = req.headers['x-forwarded-for']
  const client = req.socket.remoteAddress
  const headers = { ...req.headers, 'x-forwarded-for': before ? `${before}, ${client}` : client }

  const upstream = request(
    { host: '127.0.0.1', port: target.port, method: req.method, path: req.url, headers, timeout: 3000 },
    (backendRes) => {
      const chunks: Buffer[] = []
      backendRes.on('data', (chunk: Buffer) => chunks.push(chunk))
      // 本文の途中で切れたら、502 を返す
      backendRes.on('close', () => {
        if (!backendRes.complete && !res.headersSent) res.writeHead(502).end('bad gateway\n')
      })
      backendRes.on('end', () => {
        const body = Buffer.concat(chunks)
        const control = backendRes.headers['cache-control'] ?? ''
        const maxAge = Number(/max-age=(\d+)/.exec(control)?.[1] ?? 0)
        const shareable =
          !/no-store|no-cache|private/.test(control) && !backendRes.headers['set-cookie'] && !req.headers.authorization
        if (req.method === 'GET' && backendRes.statusCode === 200 && maxAge > 0 && shareable) {
          cache.set(key, { headers: backendRes.headers, body, storedAt: Date.now(), maxAge })
        }
        res.writeHead(backendRes.statusCode ?? 502, { ...backendRes.headers, 'x-cache': 'MISS' })
        res.end(body)
      })
    },
  )
  upstream.on('timeout', () => {
    if (res.headersSent) res.destroy()
    else res.writeHead(504).end('gateway timeout\n')
    upstream.destroy()
  })
  upstream.on('error', (error) => {
    console.log(`${target.port} への中継に失敗: ${error.message}`)
    if (!res.headersSent) res.writeHead(502).end('bad gateway\n')
  })
  req.pipe(upstream)
}).listen(3000, () => {
  console.log('cache は http://localhost:3000/ で待っています')
})
