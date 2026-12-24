import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = Number(process.env.PORT ?? 3000)

// 遠いサーバの代わり。すべての返事を遅らせる
const NETWORK_DELAY = 100
// DB などからメモを取り出す時間の代わり
const DATA_DELAY = 300

type Note = { id: number; title: string }

const loadNotes = async (): Promise<Note[]> => {
  await sleep(DATA_DELAY)
  return [
    { id: 1, title: '牛乳を買う' },
    { id: 2, title: '請求書を送る' },
    { id: 3, title: '本を返す' },
  ]
}

const measure = `<script>
const report = (name, ms) =>
  navigator.sendBeacon('/report', location.pathname + ' ' + name + '=' + Math.round(ms) + 'ms')
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.name === 'first-contentful-paint') report('FCP', entry.startTime)
  }
}).observe({ type: 'paint', buffered: true })
</script>`

const page = (body: string) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>メモ</title>
<link rel="icon" href="data:,">
${measure}
</head>
<body>
<h1>メモ</h1>
${body}
</body>
</html>`

// サーバで作る：一覧を入れた HTML を返す
const ssrPage = (notes: Note[]) =>
  page(`<ul id="notes">
${notes.map((note) => `<li>${note.title}</li>`).join('\n')}
</ul>
<script>report('一覧', performance.now())</script>`)

// ブラウザで作る：空の一覧と script だけを返す
const csrPage = page(`<ul id="notes"></ul>
<script type="module" src="/app.js"></script>`)

const appJs = `const response = await fetch('/api/notes')
const notes = await response.json()
const list = document.querySelector('#notes')
for (const note of notes) {
  const item = document.createElement('li')
  item.textContent = note.title
  list.append(item)
}
report('一覧', performance.now())
`

// 長い処理がメインスレッドを止める様子
const busyPage = page(`<button id="busy">3秒かかる処理</button>
<button id="count">数える</button>
<p id="out">0</p>
<script>
let last = performance.now()
let maxGap = 0
setInterval(() => {
  const now = performance.now()
  maxGap = Math.max(maxGap, now - last)
  last = now
}, 100)
document.querySelector('#busy').addEventListener('click', () => {
  maxGap = 0
  const start = performance.now()
  while (performance.now() - start < 3000) {}
  setTimeout(() => report('タイマーの最大の間隔', maxGap), 500)
})
let count = 0
document.querySelector('#count').addEventListener('click', (event) => {
  report('クリックの待ち', performance.now() - event.timeStamp)
  document.querySelector('#out').textContent = ++count
})
</script>`)

let startedAt = performance.now()

const log = (message: string) => {
  const elapsed = Math.round(performance.now() - startedAt)
  console.log(`${String(elapsed).padStart(5)}ms ${message}`)
}

const send = async (res: ServerResponse, status: number, type: string, body: string) => {
  await sleep(NETWORK_DELAY)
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

  if (['/ssr', '/csr', '/busy'].includes(url.pathname)) startedAt = performance.now()
  log(`GET ${req.url}`)

  if (url.pathname === '/ssr') {
    await send(res, 200, 'text/html', ssrPage(await loadNotes()))
  } else if (url.pathname === '/csr') {
    await send(res, 200, 'text/html', csrPage)
  } else if (url.pathname === '/app.js') {
    await send(res, 200, 'text/javascript', appJs)
  } else if (url.pathname === '/api/notes') {
    await send(res, 200, 'application/json', JSON.stringify(await loadNotes()))
  } else if (url.pathname === '/busy') {
    await send(res, 200, 'text/html', busyPage)
  } else {
    await send(res, 404, 'text/plain', 'not found')
  }
})

server.listen(PORT, () => {
  console.log(`http://localhost:${PORT}/ssr と /csr と /busy を開いてください`)
})
