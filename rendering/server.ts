import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = Number(process.env.PORT ?? 3000)

// ページ自身に、最初に中身が描かれた時刻を測らせてサーバへ送る
const measure = `<script>
const report = (name, ms) =>
  navigator.sendBeacon('/report', location.pathname + ' ' + name + '=' + Math.round(ms) + 'ms')
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.name === 'first-contentful-paint') report('FCP', entry.startTime)
  }
}).observe({ type: 'paint', buffered: true })
addEventListener('DOMContentLoaded', () => report('DOMContentLoaded', performance.now()))
</script>`

const page = (head: string) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>メモ</title>
<link rel="icon" href="data:,">
${measure}
${head}
</head>
<body>
<h1>メモ</h1>
<p>牛乳を買う</p>
<img src="/photo.svg" width="160" height="90" alt="青い四角の画像">
</body>
</html>`

const pages: Record<string, string> = {
  '/': page('<link rel="stylesheet" href="/style.css">\n<script src="/app.js"></script>'),
  '/blocking-css': page('<link rel="stylesheet" href="/style.css?delay=2000">'),
  '/blocking-script': page('<script src="/app.js?delay=2000"></script>'),
  '/defer-script': page('<script src="/app.js?delay=2000" defer></script>'),
}

const assets: Record<string, [string, string]> = {
  '/style.css': ['text/css', 'body { font-family: sans-serif; } h1 { color: navy; }'],
  '/app.js': ['text/javascript', "console.log('app.js が動きました')"],
  '/photo.svg': [
    'image/svg+xml',
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="steelblue"/></svg>',
  ],
}

let startedAt = performance.now()

const log = (message: string) => {
  const elapsed = Math.round(performance.now() - startedAt)
  console.log(`${String(elapsed).padStart(5)}ms ${message}`)
}

const send = (res: ServerResponse, status: number, type: string, body: string) => {
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' })
  res.end(body)
}

const readBody = async (req: IncomingMessage) => {
  let body = ''
  for await (const chunk of req) body += chunk
  return body
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')

  if (req.method === 'POST' && url.pathname === '/report') {
    log(`計測 ${await readBody(req)}`)
    res.writeHead(204).end()
    return
  }

  const html = pages[url.pathname]
  if (html !== undefined) {
    startedAt = performance.now()
    log(`GET ${req.url}`)
    send(res, 200, 'text/html', html)
    return
  }

  log(`GET ${req.url}`)
  const delay = Math.min(Number(url.searchParams.get('delay') ?? 0), 5000)
  if (delay > 0) await sleep(delay)

  const asset = assets[url.pathname]
  if (asset === undefined) {
    send(res, 404, 'text/plain', 'not found')
    return
  }
  send(res, 200, asset[0], asset[1])
})

server.listen(PORT, () => {
  console.log(`http://localhost:${PORT}/ で待っています`)
})
