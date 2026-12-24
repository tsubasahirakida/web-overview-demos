import { createServer, type ServerResponse } from 'node:http'

const send = (res: ServerResponse, status: number, type: string, body: string | Buffer) => {
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

const server = createServer((req, res) => {
  console.log(`${req.method} ${req.url} HTTP/${req.httpVersion}`)
  console.log(req.headers)

  if (req.method === 'GET' && req.url === '/') {
    const html = '<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1>\n'
    send(res, 200, 'text/html; charset=utf-8', html)
    return
  }

  if (req.method === 'POST' && req.url === '/echo') {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      const type = req.headers['content-type'] ?? 'application/octet-stream'
      send(res, 200, type, Buffer.concat(chunks))
    })
    return
  }

  send(res, 404, 'text/plain; charset=utf-8', 'Not Found\n')
})

server.listen(3000, () => {
  console.log('http://localhost:3000/ で待っています')
})
