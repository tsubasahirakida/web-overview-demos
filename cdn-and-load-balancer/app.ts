import { createServer } from 'node:http'

const port = Number(process.argv[2] ?? 3001)
const name = process.argv[3] ?? 'app-1'

createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200).end('ok\n')
    return
  }

  const forwardedFor = req.headers['x-forwarded-for'] ?? '(なし)'
  console.log(`${name} ${req.method} ${req.url} x-forwarded-for=${forwardedFor}`)

  if (req.url === '/time') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'max-age=5' })
    res.end(`${name} ${new Date().toISOString()}\n`)
    return
  }

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end(`${name} x-forwarded-for=${forwardedFor}\n`)
}).listen(port, '127.0.0.1', () => {
  console.log(`${name} は http://localhost:${port}/ で待っています`)
})
