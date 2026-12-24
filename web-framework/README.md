# web-framework（第10章）

同じ「メモ」アプリを `node:http` だけ（`plain.ts`）と Hono（`hono.ts`）で書き、同じ返事になるかを確かめます。macOS、curl 8.7.1、Node.js 26、Hono 5.0.5 で確認しています。コマンドはこのフォルダで実行します。

```bash
npm install
```

3000番が使用中の場合は、各ファイルの `PORT` を変え、以下のコマンドの番号も読み替えてください。

## 1. どちらかを起動する

```bash
node plain.ts
```

```bash
node hono.ts
```

## 2. 別のターミナルで打つ

```bash
curl -sS -i http://localhost:3000/api/notes
curl -sS -i -X POST -H 'Content-Type: application/json' -d '{"title":"掃除する"}' http://localhost:3000/api/notes
curl -sS -i http://localhost:3000/api/notes/3
curl -sS -i http://localhost:3000/api/notes/99
curl -sS -i -X POST -H 'Content-Type: application/json' -d '{"title":' http://localhost:3000/api/notes
curl -sS -i http://localhost:3000/
```

見る所：5つ目の壊れた JSON は、`plain.ts` が 400、`hono.ts` が 500 を返します。ほかは同じステータスと本文です。
