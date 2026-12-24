import { createServer } from 'node:http'

// 「作る」の段の失敗を見るためのサーバ
const server = createServer((req, res) => {
  if (req.url === '/drop') {
    // 何も返さずに接続を切る
    req.socket.destroy()
    return
  }
  res.writeHead(500)
  res.end()
})

server.listen(3000, () => {
  console.log('http://localhost:3000/ で待っています')
})
