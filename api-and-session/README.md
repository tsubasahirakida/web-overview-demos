# api-and-session（第11章）

第10章の Hono 版に、ログインとセッション Cookie を足したものです。パスワードの比べ方などはデモ用で、本番では使わないでください。macOS、curl 8.7.1、Node.js 26、Hono 5.0.5 で確認しています。コマンドはこのフォルダで実行します。

3000番が使用中の場合は、`server.ts` の `PORT` を変え、以下のコマンドの番号も読み替えてください。

```bash
npm install
node server.ts
```

## 1. HTML と JSON

```bash
curl -sS -i http://localhost:3000/
curl -sS -i http://localhost:3000/api/notes
```

## 2. ログインなしの追加は 401

```bash
curl -sS -i -X POST -H 'Content-Type: application/json' -d '{"title":"掃除する"}' http://localhost:3000/api/notes
```

## 3. ログインして Cookie を送る

```bash
curl -sS -i -c cookie.txt -X POST -H 'Content-Type: application/json' -d '{"user":"demo","password":"demo-password"}' http://localhost:3000/login
cat cookie.txt
curl -sS -v -b cookie.txt http://localhost:3000/api/me
curl -sS -i -b cookie.txt -X POST -H 'Content-Type: application/json' -d '{"title":"掃除する"}' http://localhost:3000/api/notes
```

## 4. 再起動すると 401

サーバを Ctrl+C で止め、もう一度起動してから打ちます。

```bash
curl -sS -i -b cookie.txt http://localhost:3000/api/me
```

## 5. ログアウト

再起動すると表は空なので、もう一度ログインしてからログアウトします。ログアウトには `-c` を付けないので、`cookie.txt` は残ります。

```bash
curl -sS -i -c cookie.txt -X POST -H 'Content-Type: application/json' -d '{"user":"demo","password":"demo-password"}' http://localhost:3000/login
curl -sS -i -b cookie.txt -X POST http://localhost:3000/logout
curl -sS -i -b cookie.txt http://localhost:3000/api/me
```

見る所：ログアウトは 204、そのあとの `/api/me` は 401 です。終わったら `cookie.txt` は消してかまいません。
