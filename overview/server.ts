import { createServer } from 'node:http'

const server = createServer((req, res) => {
  console.log(req.method, req.url)
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end('<!doctype html><meta charset="utf-8"><title>メモ</title><h1>メモ</h1>')
})

server.listen(3000, () => {
  console.log('http://localhost:3000/ で待っています')
})
