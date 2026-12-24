import { connect, createServer } from 'node:net'

const PORT = 48124
const names = ['A', 'B']

const server = createServer((socket) => {
  console.log(`server sees ${socket.remotePort} -> ${socket.localPort}`)
  socket.end()
})

server.listen(PORT, '127.0.0.1', () => {
  let closed = 0

  for (const name of names) {
    const client = connect(PORT, '127.0.0.1', () => {
      console.log(`client ${name} uses ${client.localPort} -> ${client.remotePort}`)
    })
    client.on('close', () => {
      closed += 1
      if (closed === names.length) server.close()
    })
    client.resume()
  }
})
