# cloud-basics（第15章）

メモのアプリ（Hono、メモリに保存）をコンテナで動かします。macOS、Docker、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

## 1. イメージを作って動かす

```bash
docker build -t web-overview-notes:1 .
docker run -d --rm --name notes-a -p 127.0.0.1:3000:3000 web-overview-notes:1
curl -i http://localhost:3000/api/notes
```

起動した直後は `curl: (52)` になることがあります。少し待って打ち直してください。

## 2. コンテナの中で動いているプロセス

```bash
docker top notes-a
```

見る所：`node server.ts` の1つだけです。

## 3. 127.0.0.1 で待つと、外からつながらない

```bash
docker run -d --rm --name notes-local -p 127.0.0.1:3001:3000 -e HOST=127.0.0.1 web-overview-notes:1
curl -sS http://localhost:3001/api/notes
docker logs notes-local
```

見る所：`curl: (52)` になり、ログは `listening on 127.0.0.1:3000` です。

## 4. 同じイメージから2つ目を起動する

```bash
docker run -d --rm --name notes-b -p 127.0.0.1:3002:3000 web-overview-notes:1
curl -X POST -H 'Content-Type: application/json' -d '{"title":"パンを買う"}' http://localhost:3000/api/notes
curl http://localhost:3000/api/notes
curl http://localhost:3002/api/notes
```

見る所：追加したメモは 3000 番の側にだけあります。

## 5. 片付ける

自分が起動した3つを止め、作ったイメージを消します。`node:26.15.1-slim` は残ります。

```bash
docker stop notes-a notes-local notes-b
docker rmi web-overview-notes:1
```
