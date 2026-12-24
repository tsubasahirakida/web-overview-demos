import { createServer } from 'node:net'

const PORT = 3000
const host = process.argv[2]

const server = createServer((socket) => {
  console.log(`accept: ${socket.remoteAddress} ${socket.remotePort}`)
  let received = ''

  socket.on('data', (chunk) => {
    received += chunk.toString()
    if (!received.includes('\r\n\r\n')) return

    console.log(JSON.stringify(received))
    const [method, path] = received.split('\r\n')[0].split(' ')
    const found = method === 'GET' && path === '/'
    const status = found ? '200 OK' : '404 Not Found'
    const body = found
      ? '<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1>'
      : '<!doctype html><meta charset="utf-8"><h1>Not Found</h1>'

    socket.end(
      `HTTP/1.1 ${status}\r\n` +
        'Content-Type: text/html; charset=utf-8\r\n' +
        `Content-Length: ${Buffer.byteLength(body)}\r\n` +
        'Connection: close\r\n' +
        '\r\n' +
        body,
    )
  })

  socket.on('error', (error) => console.log(error.message))
})

server.listen(PORT, host, () => {
  console.log('listening', server.address())
})
