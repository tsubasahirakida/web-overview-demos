# observability（第18章）

ログ、メトリクス、Server-Timing を小さく自作したサーバです。DB の代わりに待ち時間を入れています。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

```bash
npm install
node server.ts | tee server.log
```

## 1. 1回のリクエストの内訳

別のターミナルから打ちます。

```bash
curl -sI http://localhost:3000/api/notes
curl -sS -i -H 'X-Request-Id: demo-1' http://localhost:3000/api/notes
grep demo-1 server.log
```

見る所：`server-timing` と `x-request-id` のヘッダと、同じ ID を持つログの行です。

## 2. 40回打って、数字を見る

サーバを Ctrl+C で止めて起動し直してから打ちます。これは手元のサーバにだけ行ってください。

```bash
for i in $(seq 40); do curl -s -o /dev/null http://localhost:3000/api/notes; done
curl -sS http://localhost:3000/metrics
grep -E '"ms":[0-9]{3}' server.log
```

見る所：平均、p50、p95、p99 の違いと、遅かった2件の行です。
