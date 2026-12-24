# database（第12章）

「メモ」を PostgreSQL に保存し、SQL の時間とコネクションプールを見ます。Docker が必要です。パスワードはデモ用で、本番では使わないでください。macOS、Node.js 26、Hono 5.0.5、pg 8.23.1、PostgreSQL 19.0 で確認しています。コマンドはこのフォルダで実行します。

5432番が使用中の場合は、`compose.yaml` の `127.0.0.1:5432:5432` の真ん中の番号（`127.0.0.1:` の直後）を変え、`DATABASE_URL` も合わせてください。3000番が使用中の場合は `server.ts` の `PORT` を変えてください。

## 1. DB を起動する

```bash
npm install
docker compose up -d --wait
nc -vz localhost 5432
lsof -nP -iTCP:5432 -sTCP:LISTEN
```

## 2. アプリを起動して打つ

```bash
node server.ts
```

別のターミナルで打ちます。

```bash
curl -sS -i -X POST -H 'Content-Type: application/json' -d '{"title":"掃除する"}' http://localhost:3000/api/notes
curl -sS http://localhost:3000/api/notes
```

サーバを Ctrl+C で止めて起動し直し、もう一度一覧を打つと、追加したメモが残っています。

## 3. プールと時間

1つ目は、残っている接続を DB の側から見ます。`pg` は使っていない接続を既定で10秒後に閉じるので、アプリに何か打ってから10秒以内に打ちます。

```bash
docker compose exec -T db psql -U postgres -d memo -c "SELECT pid, state, query FROM pg_stat_activity WHERE datname = 'memo' AND pid <> pg_backend_pid()"
curl -sZ --parallel-immediate -o /dev/null -w "%{time_total}\n" "http://localhost:3000/slow?[1-10]"
curl -s -o /dev/null -w "ttfb=%{time_starttransfer}\n" http://localhost:3000/slow
curl -sS http://localhost:3000/n-plus-1
```

見る所：10本のうち5本が約0.5秒、残りが約1秒です。サーバのログの `db=` と `sql=` も見ます。

## 4. 片付け

```bash
docker compose down -v
```
