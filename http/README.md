# http（第7章）

HTTP のリクエストを手で打ち、レスポンスの形を読みます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

## 1. サーバを起動する

```bash
node server.ts
```

3000 番が使用中の場合は、そのプログラムを止めるか、`server.ts` の番号を変えてください。

## 2. 手で打つ

別のターミナルで打ちます。

```bash
{ printf 'GET / HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n'; sleep 1; } | nc localhost 3000
{ printf 'GET / HTTP/1.1\r\nConnection: close\r\n\r\n'; sleep 1; } | nc localhost 3000
{ printf 'GET /nothing HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n'; sleep 1; } | nc localhost 3000
```

見る所：順に 200、400（`Host` がない。サーバのログには何も出ません）、404 です。

## 3. curl -v で同じ形を見る

```bash
curl -sv http://localhost:3000/
curl -sv -H 'Content-Type: application/json' -d '{"title":"test"}' http://localhost:3000/echo
```

見る所：`>` が送った行、`<` が受け取った行です。

## 4. 版の違い

`example.com` は公開ホストです。手で1回ずつ打ち、ループで叩かないでください。

```bash
curl -sI --http1.1 https://example.com/
curl -sI https://example.com/
```

見る所：1行目が `HTTP/1.1 200 OK` と `HTTP/2 200` に変わります。ヘッダの中身は同じです。
