import { createServer, request } from 'node:http'

const backends = [
  { port: 3001, healthy: true },
  { port: 3002, healthy: true },
]
let count = 0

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
      res.writeHead(backendRes.statusCode ?? 502, backendRes.headers)
      backendRes.pipe(res)
      // 本文の途中で切れたら、こちらの接続も切る
      backendRes.on('close', () => {
        if (!backendRes.complete) res.destroy()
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
  console.log('lb は http://localhost:3000/ で待っています')
})
