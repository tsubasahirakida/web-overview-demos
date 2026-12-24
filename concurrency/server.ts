import { createServer } from 'node:http'

const PORT = 3000

function log(message: string) {
  console.log(`${(performance.now() / 1000).toFixed(3)}s ${message}`)
}

function spin(ms: number) {
  const end = performance.now() + ms
  while (performance.now() < end) {
    // 何もせずに CPU を使い続ける
  }
}

let count = 0

const server = createServer((req, res) => {
  const id = ++count
  log(`#${id} start ${req.url}`)
  res.on('finish', () => log(`#${id} end   ${req.url}`))

  const reply = (status: number, body: string) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(body)
  }

  if (req.url === '/wait') {
    setTimeout(() => reply(200, 'waited\n'), 2000)
  } else if (req.url === '/cpu') {
    spin(2000)
    reply(200, 'computed\n')
  } else if (req.url === '/fast') {
    reply(200, 'ok\n')
  } else {
    reply(404, 'not found\n')
  }
})

server.listen(PORT, () => {
  log(`http://localhost:${PORT}/ で待っています`)
})
