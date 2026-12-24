const inputs = [
  'https://example.com:8443/notes/1?sort=new#top',
  'https://example.com:443/notes/1',
]

for (const input of inputs) {
  const url = new URL(input)
  console.log(input)
  console.log({
    protocol: url.protocol,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    origin: url.origin,
  })
}
